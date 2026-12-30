"""
FastAPI Backend for LocalLens — Mumbai Harbour & Uran (Port) Line.

Provides:
- Real-time (IST clock) or time-filtered Harbour + Uran train departures
- ML-predicted coach-wise crowd occupancy (C1-C12) & seat probability
- Best train + best coach recommendation
- Live crowdsourced coach occupancy & delay feedback blending

Run:
    uvicorn app:app --reload --port 8000
"""

from __future__ import annotations

import json
import math
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Literal, Optional, Tuple

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from lgbm_infer import predict_lgbm_json

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
MODEL_DIR = BASE_DIR / "models"

IST = timezone(timedelta(hours=5, minutes=30))

COACH_LAYOUT = [
    ("C1", "Ladies", 0),
    ("C2", "General", 1),
    ("C3", "First Class", 2),
    ("C4", "General", 3),
    ("C5", "General", 4),
    ("C6", "General", 5),
    ("C7", "General", 6),
    ("C8", "Divyang / Sr.", 7),
    ("C9", "General", 8),
    ("C10", "First Class", 9),
    ("C11", "General", 10),
    ("C12", "Ladies", 11),
]

CATEGORY_ALLOWED_COACH_TYPES = {
    "general": {"General"},
    "ladies": {"Ladies", "General"},
    "first_class": {"First Class"},
    "divyang": {"Divyang / Sr.", "General"},
}


# ---------------------------------------------------------------------------
# Load data & trained artifacts on startup
# ---------------------------------------------------------------------------
stations_df = pd.read_csv(DATA_DIR / "stations_harbour.csv")
schedule_df = pd.read_csv(DATA_DIR / "harbour_schedule.csv", dtype={"train_no": str})

with (MODEL_DIR / "feature_schema.json").open("r", encoding="utf-8") as f:
    SCHEMA = json.load(f)
with (MODEL_DIR / "occupancy_trees.json").open("r", encoding="utf-8") as f:
    OCC_TREES = json.load(f)
with (MODEL_DIR / "seat_trees.json").open("r", encoding="utf-8") as f:
    SEAT_TREES = json.load(f)

# Pre-index schedule by (train_no, direction) for fast origin -> dest pairing
TRAIN_GROUPS: Dict[Tuple[str, str], pd.DataFrame] = {
    key: grp.sort_values("stop_seq").reset_index(drop=True)
    for key, grp in schedule_df.groupby(["train_no", "direction"])
}

# Station lookup (case-insensitive)
STATION_ALIASES: Dict[str, str] = {}
for name in stations_df["canonical_name"].unique():
    STATION_ALIASES[name.lower()] = name
STATION_ALIASES.update({
    "csmt": "Mumbai CSMT",
    "cst": "Mumbai CSMT",
    "mumbai cst": "Mumbai CSMT",
    "wadala": "Vadala Road",
    "vadala": "Vadala Road",
    "belapur": "Belapur CBD",
    "seawoods": "Seawood Darave",
    "seawoods darave": "Seawood Darave",
    "tilak nagar": "Tilaknagar",
    "vile parle": "Vileparle",
    "ram mandir": "Ramnagar",
    "gtb": "GTB Nagar",
})

# In-memory real-time crowdsourced overrides (expires after 15 mins)
LIVE_CROWD_REPORTS: Dict[Tuple[str, str, str], Tuple[float, float]] = {}
LIVE_TRAIN_DELAYS: Dict[str, Tuple[int, float]] = {}  # train_no -> (delay_min, timestamp)


def normalize_station(name: str) -> str:
    key = " ".join(name.strip().lower().split())
    if key in STATION_ALIASES:
        return STATION_ALIASES[key]
    raise HTTPException(
        status_code=404,
        detail=f"Station '{name}' not found on Harbour / Uran lines. Call GET /api/stations for valid names.",
    )


def current_ist_minutes(time_str: Optional[str]) -> Tuple[int, str]:
    if time_str:
        try:
            hh, mm = map(int, time_str.strip().split(":"))
            if not (0 <= hh <= 23 and 0 <= mm <= 59):
                raise ValueError
            return hh * 60 + mm, f"{hh:02d}:{mm:02d}"
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid time format. Use HH:MM (24-hour), e.g. '19:35'.")
    now = datetime.now(IST)
    return now.hour * 60 + now.minute, now.strftime("%H:%M")


def find_direct_trains(
    origin: str,
    dest: str,
    ref_min: int,
    day_type: str,
    service_pref: str,
    limit: int = 5,
) -> List[dict]:
    if origin == dest:
        raise HTTPException(status_code=400, detail="Origin and destination stations cannot be the same.")

    candidates: List[dict] = []
    for (train_no, direction), grp in TRAIN_GROUPS.items():
        orig_rows = grp[grp["station"] == origin]
        dest_rows = grp[grp["station"] == dest]
        if orig_rows.empty or dest_rows.empty:
            continue

        o_row = orig_rows.iloc[0]
        d_row = dest_rows.iloc[0]
        if int(o_row["stop_seq"]) >= int(d_row["stop_seq"]):
            continue

        if day_type == "sunday" and int(o_row["runs_sunday"]) == 0:
            continue
        if service_pref == "ac" and int(o_row["is_ac"]) == 0:
            continue
        if service_pref == "non_ac" and int(o_row["is_ac"]) == 1:
            continue

        dep_min = int(o_row["departure_min"])
        # Wrap-around wait time so late-night searches also find early morning trains
        wait_min = (dep_min - ref_min) % 1440
        if wait_min > 360:  # ignore trains > 6 hours away unless nothing closer
            continue

        duration_min = int(d_row["elapsed_min"]) - int(o_row["elapsed_min"])
        if duration_min <= 0:
            continue

        halts = grp[(grp["stop_seq"] >= o_row["stop_seq"]) & (grp["stop_seq"] <= d_row["stop_seq"])]["station"].tolist()
        candidates.append({
            "train_no": str(train_no),
            "train_code": str(o_row["train_code"]),
            "corridor": str(o_row["corridor"]),
            "direction": str(direction),
            "origin_station": str(o_row["origin_station"]),
            "dest_station": str(o_row["dest_station"]),
            "departure_time": str(o_row["departure_time"]),
            "arrival_time": str(d_row["departure_time"]),
            "departure_min": dep_min,
            "wait_min": wait_min,
            "duration_min": duration_min,
            "stops_count": len(halts) - 1,
            "halts": halts,
            "is_ac": bool(o_row["is_ac"]),
            "is_ladies_special": bool(o_row["is_ladies_special"]),
            "headway_min": float(o_row["headway_min"]),
            "o_row": o_row,
        })

    candidates.sort(key=lambda c: (c["wait_min"], c["duration_min"]))
    return candidates[:limit]


def score_coaches_for_train(
    o_row: pd.Series,
    day_type: str,
    delay_min: int,
    disruption_active: int,
) -> List[dict]:
    corridor_id = SCHEMA["corridor_map"].get(str(o_row["corridor"]), 0)
    direction_id = SCHEMA["direction_map"].get(str(o_row["direction"]), 0)
    dep_min = float(o_row["departure_min"])
    angle = 2.0 * math.pi * (dep_min / 1440.0)
    time_sin = math.sin(angle)
    time_cos = math.cos(angle)
    is_weekend = int(day_type == "sunday")
    is_morning_peak = int(o_row["is_morning_peak"])
    is_evening_peak = int(o_row["is_evening_peak"])
    is_ac = int(o_row["is_ac"])
    is_ladies_special = int(o_row["is_ladies_special"])
    headway_min = float(o_row["headway_min"])
    stop_seq = int(o_row["stop_seq"])
    stops_remaining = int(o_row["stops_remaining"])
    route_progress = float(o_row["route_progress"])
    cumulative_km = float(o_row["cumulative_km"])
    pax_log = math.log1p(float(o_row["daily_passengers_est"]))
    is_interchange = int(o_row["is_interchange"])
    platforms = int(o_row["platforms"])
    fob_set = set(str(o_row["fob_heavy_coaches"]).split(","))

    feature_rows: List[List[float]] = []
    for coach_id, coach_type, coach_idx in COACH_LAYOUT:
        coach_type_id = SCHEMA["coach_type_map"][coach_type]
        is_fob = int(coach_id in fob_set)
        # Exact order matching FEATURE_COLS in train_model.py
        feature_rows.append([
            corridor_id,
            direction_id,
            dep_min,
            time_sin,
            time_cos,
            is_weekend,
            is_morning_peak,
            is_evening_peak,
            is_ac,
            is_ladies_special,
            headway_min,
            stop_seq,
            stops_remaining,
            route_progress,
            cumulative_km,
            pax_log,
            is_interchange,
            platforms,
            float(delay_min),
            int(disruption_active),
            coach_idx,
            coach_type_id,
            is_fob,
        ])

    occ_preds = predict_lgbm_json(OCC_TREES, feature_rows)
    seat_preds = predict_lgbm_json(SEAT_TREES, feature_rows)

    now_ts = time.time()
    coaches_out: List[dict] = []
    train_no = str(o_row["train_no"])
    station = str(o_row["station"])

    for idx, (coach_id, coach_type, _) in enumerate(COACH_LAYOUT):
        occ = max(5.0, min(99.0, float(occ_preds[idx])))
        seat_p = max(0.02, min(0.98, float(seat_preds[idx])))

        # Blend live crowdsourced report if submitted within last 15 minutes
        report_key = (train_no, station, coach_id)
        source = "ml_predicted"
        if report_key in LIVE_CROWD_REPORTS:
            rep_occ, rep_ts = LIVE_CROWD_REPORTS[report_key]
            if now_ts - rep_ts <= 900:
                occ = 0.65 * rep_occ + 0.35 * occ
                seat_p = max(0.02, min(0.98, 1.0 / (1.0 + math.exp((occ - 54.0) / 11.0))))
                source = "ml_plus_crowdsourced"

        occ_rounded = round(occ, 1)
        level = "low" if occ_rounded < 48 else ("moderate" if occ_rounded < 75 else "high")
        seat_label = "High" if seat_p >= 0.60 else ("Medium" if seat_p >= 0.30 else "Low")
        trend = "Peak" if occ_rounded >= 80 else ("Rising" if is_morning_peak or is_evening_peak else "Stable")

        coaches_out.append({
            "id": coach_id,
            "type": coach_type,
            "pct": round(occ_rounded),
            "level": level,
            "seat": seat_label,
            "seat_probability": round(seat_p, 3),
            "trend": trend,
            "is_fob_aligned": coach_id in fob_set,
            "source": source,
        })

    return coaches_out


# ---------------------------------------------------------------------------
# FastAPI App & Request/Response Models
# ---------------------------------------------------------------------------
app = FastAPI(
    title="LocalLens Harbour Line ML API",
    description="Real-time Harbour & Uran (Port) Line timetable + LightGBM coach crowd prediction API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecommendRequest(BaseModel):
    origin: str = Field(..., example="Vashi")
    dest: str = Field(..., example="Mumbai CSMT")
    time: Optional[str] = Field(None, description="24h HH:MM IST; omit for current live IST time", example="09:15")
    day_type: Literal["weekday", "sunday"] = "weekday"
    service_pref: Literal["all", "ac", "non_ac"] = "all"
    commuter_category: Literal["general", "ladies", "first_class", "divyang"] = "general"
    delay_min: int = Field(0, ge=0, le=60)
    disruption_active: bool = False


class CrowdReportRequest(BaseModel):
    train_no: str = Field(..., example="98042")
    station: str = Field(..., example="Vashi")
    coach_id: str = Field(..., pattern="^C(1[0-2]|[1-9])$", example="C5")
    occupancy_pct: float = Field(..., ge=0, le=100, example=42.0)


class DelayReportRequest(BaseModel):
    train_no: str = Field(..., example="98042")
    delay_min: int = Field(..., ge=0, le=90, example=6)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "active_corridor": "harbour_and_uran",
        "note": "Central and Western lines remain UI placeholders; Harbour & Uran run on live scraped timetables + LightGBM.",
        "stations_count": int(stations_df["canonical_name"].nunique()),
        "trains_count": int(schedule_df["train_no"].nunique()),
        "schedule_stops_count": int(len(schedule_df)),
        "model_metrics": SCHEMA["metrics"],
        "current_ist_time": datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S IST"),
    }


@app.get("/api/stations")
def list_stations():
    cols = [
        "canonical_name", "station_code", "line", "platforms",
        "tracks", "daily_passengers_est", "is_interchange", "interchange_lines"
    ]
    records = stations_df[cols].drop_duplicates(subset=["canonical_name"]).to_dict(orient="records")
    return {"count": len(records), "stations": records}


@app.get("/api/trains")
def get_trains(
    origin: str = Query(..., description="Origin station, e.g. Vashi or Vadala Road"),
    dest: str = Query(..., description="Destination station, e.g. Mumbai CSMT or Panvel"),
    time_str: Optional[str] = Query(None, alias="time", description="24h HH:MM; defaults to current IST time"),
    day_type: Literal["weekday", "sunday"] = "weekday",
    service_pref: Literal["all", "ac", "non_ac"] = "all",
    limit: int = Query(5, ge=1, le=15),
):
    o_norm = normalize_station(origin)
    d_norm = normalize_station(dest)
    ref_min, ref_label = current_ist_minutes(time_str)
    trains = find_direct_trains(o_norm, d_norm, ref_min, day_type, service_pref, limit=limit)

    formatted = []
    for t in trains:
        active_delay = LIVE_TRAIN_DELAYS.get(t["train_no"], (0, 0))[0]
        formatted.append({
            "train_no": t["train_no"],
            "train_code": t["train_code"],
            "corridor": t["corridor"],
            "direction": t["direction"],
            "route": f"{t['origin_station']} -> {t['dest_station']}",
            "departure_time": t["departure_time"],
            "arrival_time": t["arrival_time"],
            "wait_min": t["wait_min"],
            "duration_min": t["duration_min"] + active_delay,
            "delay_min": active_delay,
            "stops_count": t["stops_count"],
            "is_ac": t["is_ac"],
            "is_ladies_special": t["is_ladies_special"],
            "headway_min": t["headway_min"],
        })

    return {
        "origin": o_norm,
        "dest": d_norm,
        "reference_time_ist": ref_label,
        "day_type": day_type,
        "trains": formatted,
    }


@app.post("/api/recommend")
def recommend_train_and_coach(req: RecommendRequest):
    o_norm = normalize_station(req.origin)
    d_norm = normalize_station(req.dest)
    ref_min, ref_label = current_ist_minutes(req.time)

    trains = find_direct_trains(o_norm, d_norm, ref_min, req.day_type, req.service_pref, limit=5)
    if not trains:
        raise HTTPException(
            status_code=404,
            detail=(
                f"No direct trains found from {o_norm} to {d_norm} in the next 6 hours after {ref_label} IST. "
                "Note: Down timetable currently covers 08:37-16:12 sample; Up & Uran cover full day."
            ),
        )

    allowed_types = CATEGORY_ALLOWED_COACH_TYPES[req.commuter_category]
    scored_options = []

    for t in trains:
        live_delay = LIVE_TRAIN_DELAYS.get(t["train_no"], (0, 0))[0]
        eff_delay = max(req.delay_min, live_delay)
        coaches = score_coaches_for_train(
            t["o_row"],
            day_type=req.day_type,
            delay_min=eff_delay,
            disruption_active=int(req.disruption_active),
        )
        eligible = [c for c in coaches if c["type"] in allowed_types] or coaches
        best_coach = min(eligible, key=lambda c: c["pct"])
        avg_general_pct = round(
            float(np.mean([c["pct"] for c in coaches if c["type"] == "General"])), 1
        )

        # Composite score (lower is better): total time + crowd penalty + AC fare offset
        total_time = t["wait_min"] + t["duration_min"] + eff_delay
        score = total_time + 0.35 * best_coach["pct"] + (3.0 if t["is_ac"] else 0.0)

        scored_options.append({
            "train_no": t["train_no"],
            "train_code": t["train_code"],
            "corridor": t["corridor"],
            "direction": t["direction"],
            "departure_time": t["departure_time"],
            "arrival_time": t["arrival_time"],
            "wait_min": t["wait_min"],
            "duration_min": t["duration_min"] + eff_delay,
            "delay_min": eff_delay,
            "stops_count": t["stops_count"],
            "is_ac": t["is_ac"],
            "headway_min": t["headway_min"],
            "best_coach": best_coach,
            "avg_general_crowd_pct": avg_general_pct,
            "coaches": coaches,
            "score": round(score, 2),
        })

    scored_options.sort(key=lambda x: x["score"])
    best = scored_options[0]
    bc = best["best_coach"]
    why = (
        f"Departs in {best['wait_min']} min ({best['departure_time']}), reaches {d_norm} in {best['duration_min']} min. "
        f"Coach {bc['id']} ({bc['type']}) has the lowest predicted occupancy at {bc['pct']}% "
        f"({'away from heavy FOB exit' if not bc['is_fob_aligned'] else 'near main FOB'}, "
        f"seat probability {int(bc['seat_probability'] * 100)}%)."
    )

    return {
        "origin": o_norm,
        "dest": d_norm,
        "reference_time_ist": ref_label,
        "commuter_category": req.commuter_category,
        "recommended_journey": {
            **best,
            "why_this_train": why,
        },
        "alternatives": scored_options[1:],
    }


@app.post("/api/crowd-report")
def submit_crowd_report(rep: CrowdReportRequest):
    st_norm = normalize_station(rep.station)
    LIVE_CROWD_REPORTS[(rep.train_no, st_norm, rep.coach_id)] = (rep.occupancy_pct, time.time())
    return {
        "status": "recorded",
        "train_no": rep.train_no,
        "station": st_norm,
        "coach_id": rep.coach_id,
        "occupancy_pct": rep.occupancy_pct,
        "ttl_seconds": 900,
    }


@app.post("/api/delay-report")
def submit_delay_report(rep: DelayReportRequest):
    LIVE_TRAIN_DELAYS[rep.train_no] = (rep.delay_min, time.time())
    return {"status": "recorded", "train_no": rep.train_no, "delay_min": rep.delay_min}
