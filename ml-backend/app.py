"""
LocalLens FastAPI Backend (Beginner-Friendly Entrypoint)

REST conventions:
- GET  endpoints = read / query data (no state stored):
  /health, /api/stations, /api/trains, /api/recommend
- POST endpoints = save live user feedback:
  /api/crowd-report, /api/delay-report
"""

from __future__ import annotations

import time
from datetime import datetime
from typing import Annotated, Literal, Optional

import numpy as np
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ml_service import (
    CATEGORY_ALLOWED_COACH_TYPES,
    LIVE_CROWD_REPORTS,
    LIVE_TRAIN_DELAYS,
    SCHEMA,
    predict_coaches,
)
from schedule_service import (
    IST,
    find_direct_trains,
    find_transfer_trains,
    get_reference_minutes,
    normalize_station,
    schedule_df,
    stations_df,
)

app = FastAPI(
    title="LocalLens Harbour Line ML API",
    description="Simple FastAPI backend for Harbour, Trans-Harbour & Uran trains + coach crowd prediction.",
    version="1.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecommendRequest(BaseModel):
    origin: str = Field(..., examples=["Thane"])
    dest: str = Field(..., examples=["Nerul"])
    time: Optional[str] = Field(None, examples=["09:10"])
    day_type: Literal["weekday", "sunday"] = "weekday"
    service_pref: Literal["all", "ac", "non_ac"] = "all"
    commuter_category: Literal["general", "ladies", "first_class", "divyang"] = "general"
    delay_min: int = Field(0, ge=0, le=60)
    disruption_active: bool = False


class CrowdReportRequest(BaseModel):
    train_no: str = Field(..., examples=["98042"])
    station: str = Field(..., examples=["Vashi"])
    coach_id: str = Field(..., pattern="^C(1[0-2]|[1-9])$", examples=["C5"])
    occupancy_pct: float = Field(..., ge=0, le=100, examples=[42.0])


class DelayReportRequest(BaseModel):
    train_no: str = Field(..., examples=["98042"])
    delay_min: int = Field(..., ge=0, le=90, examples=[6])


def _compute_recommendation(
    origin: str,
    dest: str,
    time_str: Optional[str],
    day_type: str,
    service_pref: str,
    commuter_category: str,
    delay_min: int,
    disruption_active: bool,
) -> dict:
    o_norm = normalize_station(origin)
    d_norm = normalize_station(dest)
    ref_min, ref_label = get_reference_minutes(time_str)

    direct = find_direct_trains(o_norm, d_norm, ref_min, day_type, service_pref, limit=4)

    # Only search 1-transfer connections when fewer than 2 direct trains exist
    candidates = list(direct)
    if len(direct) < 2:
        transfers = find_transfer_trains(o_norm, d_norm, ref_min, day_type, service_pref, limit=2)
        if not direct:
            candidates.extend(transfers)
        else:
            fastest_direct = min(d["wait_min"] + d["duration_min"] for d in direct)
            for tr in transfers:
                if tr["wait_min"] + tr["duration_min"] < fastest_direct - 15:
                    candidates.append(tr)

    if not candidates:
        raise HTTPException(
            status_code=404,
            detail=f"No direct or 1-change trains found from {o_norm} to {d_norm} in the next 6 hours after {ref_label} IST.",
        )

    allowed_types = CATEGORY_ALLOWED_COACH_TYPES[commuter_category]
    scored = []
    seen_keys = set()

    for t in candidates:
        uniq = (t["train_code"], t["departure_time"], t["arrival_time"])
        if uniq in seen_keys:
            continue
        seen_keys.add(uniq)

        live_delay = LIVE_TRAIN_DELAYS.get(t["train_no"], (0, 0))[0]
        eff_delay = max(delay_min, live_delay)
        coaches = predict_coaches(t["o_row"], day_type, eff_delay, disruption_active)

        eligible = [c for c in coaches if c["type"] in allowed_types] or coaches
        best_coach = min(eligible, key=lambda c: c["pct"])
        avg_general = round(float(np.mean([c["pct"] for c in coaches if c["type"] == "General"])), 1)

        total_time = t["wait_min"] + t["duration_min"] + eff_delay
        transfer_penalty = 20.0 if t["is_transfer"] else 0.0
        score = total_time + 0.35 * best_coach["pct"] + transfer_penalty + (3.0 if t["is_ac"] else 0.0)

        scored.append({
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
            "is_transfer": t["is_transfer"],
            "transfer_summary": t["transfer_summary"],
            "headway_min": t["headway_min"],
            "best_coach": best_coach,
            "avg_general_crowd_pct": avg_general,
            "coaches": coaches,
            "score": round(score, 2),
        })

    scored.sort(key=lambda x: x["score"])
    best = scored[0]
    bc = best["best_coach"]
    why = (
        f"Departs in {best['wait_min']} min ({best['departure_time']}), reaches {d_norm} in {best['duration_min']} min. "
        + (f"{best['transfer_summary']}. " if best["is_transfer"] else "")
        + f"Coach {bc['id']} ({bc['type']}) has {bc['pct']}% predicted occupancy "
        + f"(seat probability {int(bc['seat_probability'] * 100)}%)."
    )

    return {
        "origin": o_norm,
        "dest": d_norm,
        "reference_time_ist": ref_label,
        "commuter_category": commuter_category,
        "recommended_journey": {**best, "why_this_train": why},
        "alternatives": scored[1:5],
    }


@app.get("/health")
def health():
    """Quick check to verify FastAPI, dataset, and ML metrics are loaded."""
    return {
        "status": "ok",
        "stations_count": int(stations_df["canonical_name"].nunique()),
        "trains_count": int(schedule_df["train_no"].nunique()),
        "schedule_stops_count": int(len(schedule_df)),
        "model_metrics": SCHEMA["metrics"],
        "current_ist_time": datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S IST"),
    }


@app.get("/api/stations")
def list_stations():
    """Return all Harbour, Trans-Harbour, and Uran stations."""
    cols = [
        "canonical_name", "station_code", "line", "platforms",
        "tracks", "daily_passengers_est", "is_interchange", "interchange_lines",
    ]
    records = stations_df[cols].drop_duplicates(subset=["canonical_name"]).to_dict(orient="records")
    return {"count": len(records), "stations": records}


@app.get("/api/trains")
def get_trains(
    origin: Annotated[str, Query(examples=["Thane"])],
    dest: Annotated[str, Query(examples=["Nerul"])],
    time_str: Annotated[Optional[str], Query(alias="time", examples=["09:10"])] = None,
    day_type: Literal["weekday", "sunday"] = "weekday",
    service_pref: Literal["all", "ac", "non_ac"] = "all",
    limit: Annotated[int, Query(ge=1, le=15)] = 5,
):
    """Find upcoming direct trains (and 1-change options when direct trains are scarce)."""
    o_norm = normalize_station(origin)
    d_norm = normalize_station(dest)
    ref_min, ref_label = get_reference_minutes(time_str)

    direct = find_direct_trains(o_norm, d_norm, ref_min, day_type, service_pref, limit=limit)
    transfers = find_transfer_trains(o_norm, d_norm, ref_min, day_type, service_pref, limit=2) if len(direct) < 2 else []
    combined = (direct + transfers)[:limit]

    clean_list = []
    for t in combined:
        delay = LIVE_TRAIN_DELAYS.get(t["train_no"], (0, 0))[0]
        clean_list.append({
            "train_no": t["train_no"],
            "train_code": t["train_code"],
            "corridor": t["corridor"],
            "direction": t["direction"],
            "route": f"{t['origin_station']} -> {t['dest_station']}",
            "departure_time": t["departure_time"],
            "arrival_time": t["arrival_time"],
            "wait_min": t["wait_min"],
            "duration_min": t["duration_min"] + delay,
            "delay_min": delay,
            "stops_count": t["stops_count"],
            "is_ac": t["is_ac"],
            "is_transfer": t["is_transfer"],
            "transfer_summary": t["transfer_summary"],
            "headway_min": t["headway_min"],
        })

    return {
        "origin": o_norm,
        "dest": d_norm,
        "reference_time_ist": ref_label,
        "trains": clean_list,
    }


@app.get("/api/recommend")
def recommend_get(
    origin: Annotated[str, Query(examples=["Vashi"])],
    dest: Annotated[str, Query(examples=["Mumbai CSMT"])],
    time_str: Annotated[Optional[str], Query(alias="time", examples=["09:10"])] = None,
    day_type: Literal["weekday", "sunday"] = "weekday",
    service_pref: Literal["all", "ac", "non_ac"] = "all",
    commuter_category: Literal["general", "ladies", "first_class", "divyang"] = "general",
    delay_min: Annotated[int, Query(ge=0, le=60)] = 0,
    disruption_active: bool = False,
):
    """GET endpoint to fetch recommended trains & ML coach crowd predictions (no server state stored)."""
    return _compute_recommendation(
        origin, dest, time_str, day_type, service_pref, commuter_category, delay_min, disruption_active
    )


@app.post("/api/recommend")
def recommend_post(req: RecommendRequest):
    """POST alias kept for compatibility."""
    return _compute_recommendation(
        req.origin,
        req.dest,
        req.time,
        req.day_type,
        req.service_pref,
        req.commuter_category,
        req.delay_min,
        req.disruption_active,
    )


@app.post("/api/crowd-report")
def submit_crowd_report(rep: CrowdReportRequest):
    """POST endpoint: stores a live commuter crowd check-in for 15 minutes."""
    st_norm = normalize_station(rep.station)
    LIVE_CROWD_REPORTS[(rep.train_no, st_norm, rep.coach_id)] = (rep.occupancy_pct, time.time())
    return {"status": "recorded", "train_no": rep.train_no, "station": st_norm, "coach_id": rep.coach_id}


@app.post("/api/delay-report")
def submit_delay_report(rep: DelayReportRequest):
    """POST endpoint: stores a live train delay update."""
    LIVE_TRAIN_DELAYS[rep.train_no] = (rep.delay_min, time.time())
    return {"status": "recorded", "train_no": rep.train_no, "delay_min": rep.delay_min}
