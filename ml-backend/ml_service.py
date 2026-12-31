"""
ML prediction helper for coach-wise occupancy (C1-C12) & live report blending.
"""

from __future__ import annotations

import json
import math
import time
from pathlib import Path
from typing import Dict, List, Mapping, Tuple

from lgbm_infer import predict_lgbm_json

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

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

with (MODEL_DIR / "feature_schema.json").open("r", encoding="utf-8") as f:
    SCHEMA = json.load(f)
with (MODEL_DIR / "occupancy_trees.json").open("r", encoding="utf-8") as f:
    OCC_TREES = json.load(f)
with (MODEL_DIR / "seat_trees.json").open("r", encoding="utf-8") as f:
    SEAT_TREES = json.load(f)

# Temporary in-memory live user reports (expire after 15 min)
LIVE_CROWD_REPORTS: Dict[Tuple[str, str, str], Tuple[float, float]] = {}
LIVE_TRAIN_DELAYS: Dict[str, Tuple[int, float]] = {}


def predict_coaches(
    o_row: Mapping[str, object],
    day_type: str = "weekday",
    delay_min: int = 0,
    disruption_active: bool = False,
) -> List[dict]:
    """Build features for all 12 coaches at the boarding station and run LightGBM."""
    dep_min = float(o_row["departure_min"])
    angle = 2.0 * math.pi * (dep_min / 1440.0)
    fob_set = set(str(o_row["fob_heavy_coaches"]).split(","))

    base_features = [
        SCHEMA["corridor_map"].get(str(o_row["corridor"]), 0),
        SCHEMA["direction_map"].get(str(o_row["direction"]), 0),
        dep_min,
        math.sin(angle),
        math.cos(angle),
        int(day_type == "sunday"),
        int(o_row["is_morning_peak"]),
        int(o_row["is_evening_peak"]),
        int(o_row["is_ac"]),
        int(o_row["is_ladies_special"]),
        float(o_row["headway_min"]),
        int(o_row["stop_seq"]),
        int(o_row["stops_remaining"]),
        float(o_row["route_progress"]),
        float(o_row["cumulative_km"]),
        math.log1p(float(o_row["daily_passengers_est"])),
        int(o_row["is_interchange"]),
        int(o_row["platforms"]),
        float(delay_min),
        int(disruption_active),
    ]

    feature_rows = [
        base_features + [coach_idx, SCHEMA["coach_type_map"][coach_type], int(coach_id in fob_set)]
        for coach_id, coach_type, coach_idx in COACH_LAYOUT
    ]

    occ_preds = predict_lgbm_json(OCC_TREES, feature_rows)
    seat_preds = predict_lgbm_json(SEAT_TREES, feature_rows)

    now_ts = time.time()
    train_no = str(o_row["train_no"])
    station = str(o_row["station"])
    coaches_out: List[dict] = []

    for idx, (coach_id, coach_type, _) in enumerate(COACH_LAYOUT):
        occ = max(5.0, min(99.0, float(occ_preds[idx])))
        seat_p = max(0.02, min(0.98, float(seat_preds[idx])))
        source = "ml_predicted"

        # Blend live user report (65% user report, 35% ML) if recent
        report_key = (train_no, station, coach_id)
        if report_key in LIVE_CROWD_REPORTS:
            rep_occ, rep_ts = LIVE_CROWD_REPORTS[report_key]
            if now_ts - rep_ts <= 900:
                occ = 0.65 * rep_occ + 0.35 * occ
                seat_p = max(0.02, min(0.98, 1.0 / (1.0 + math.exp((occ - 62.0) / 10.0))))
                source = "ml_plus_crowdsourced"

        pct_int = round(occ)
        level = "low" if pct_int < 48 else ("moderate" if pct_int < 75 else "high")
        seat_label = "High" if seat_p >= 0.60 else ("Medium" if seat_p >= 0.30 else "Low")
        trend = "Peak" if pct_int >= 80 else ("Rising" if int(o_row["is_morning_peak"]) or int(o_row["is_evening_peak"]) else "Stable")

        coaches_out.append({
            "id": coach_id,
            "type": coach_type,
            "pct": pct_int,
            "level": level,
            "seat": seat_label,
            "seat_probability": round(seat_p, 3),
            "trend": trend,
            "is_fob_aligned": coach_id in fob_set,
            "source": source,
        })

    return coaches_out
