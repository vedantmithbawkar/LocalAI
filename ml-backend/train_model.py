"""
Train LightGBM models for Mumbai Harbour Line Coach Occupancy (%) and Seat Probability.

Trains on data/harbour_ml_coach_dataset.csv and exports:
1. models/coach_models.joblib        (scikit-learn/LightGBM bundle)
2. models/occupancy_trees.json       (pure JSON LightGBM trees for zero-dep FastAPI inference)
3. models/seat_trees.json            (pure JSON LightGBM trees for zero-dep FastAPI inference)
4. models/feature_schema.json        (exact feature order, categorical maps, and evaluation metrics)
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "harbour_ml_coach_dataset.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

CORRIDOR_MAP = {"harbour": 0, "trans_harbour": 1, "uran": 2}
DIRECTION_MAP = {
    "UP_TO_CSMT": 0,
    "DOWN_FROM_CSMT": 1,
    "URAN_DOWN": 2,
    "URAN_UP": 3,
    "TRANS_HARBOUR_DOWN": 4,
    "TRANS_HARBOUR_UP": 5,
}
COACH_TYPE_MAP = {"General": 0, "Ladies": 1, "First Class": 2, "Divyang / Sr.": 3}

FEATURE_COLS = [
    "corridor_id",
    "direction_id",
    "departure_min",
    "time_sin",
    "time_cos",
    "is_weekend",
    "is_morning_peak",
    "is_evening_peak",
    "is_ac",
    "is_ladies_special",
    "headway_min",
    "stop_seq",
    "stops_remaining",
    "route_progress",
    "cumulative_km",
    "station_daily_pax_log",
    "is_interchange",
    "platforms",
    "delay_min",
    "disruption_active",
    "coach_idx",
    "coach_type_id",
    "is_fob_aligned",
]


def prepare_features(df: pd.DataFrame) -> pd.DataFrame:
    out = pd.DataFrame(index=df.index)
    out["corridor_id"] = df["corridor"].map(CORRIDOR_MAP).fillna(0).astype(int)
    out["direction_id"] = df["direction"].map(DIRECTION_MAP).fillna(0).astype(int)
    out["departure_min"] = df["departure_min"].astype(float)
    angle = 2.0 * np.pi * (df["departure_min"].astype(float) / 1440.0)
    out["time_sin"] = np.sin(angle)
    out["time_cos"] = np.cos(angle)
    out["is_weekend"] = df["is_weekend"].astype(int)
    out["is_morning_peak"] = df["is_morning_peak"].astype(int)
    out["is_evening_peak"] = df["is_evening_peak"].astype(int)
    out["is_ac"] = df["is_ac"].astype(int)
    out["is_ladies_special"] = df["is_ladies_special"].astype(int)
    out["headway_min"] = df["headway_min"].astype(float)
    out["stop_seq"] = df["stop_seq"].astype(int)
    out["stops_remaining"] = df["stops_remaining"].astype(int)
    out["route_progress"] = df["route_progress"].astype(float)
    out["cumulative_km"] = df["cumulative_km"].astype(float)
    out["station_daily_pax_log"] = np.log1p(df["station_daily_pax"].astype(float))
    out["is_interchange"] = df["is_interchange"].astype(int)
    out["platforms"] = df["platforms"].astype(int)
    out["delay_min"] = df["delay_min"].astype(float)
    out["disruption_active"] = df["disruption_active"].astype(int)
    out["coach_idx"] = df["coach_idx"].astype(int)
    out["coach_type_id"] = df["coach_type"].map(COACH_TYPE_MAP).fillna(0).astype(int)
    out["is_fob_aligned"] = df["is_fob_aligned"].astype(int)
    return out[FEATURE_COLS]


def main() -> None:
    df = pd.read_csv(DATA_PATH)
    X = prepare_features(df)
    y_occ = df["occupancy_pct"].astype(float)
    y_seat = df["seat_probability"].astype(float)

    X_train, X_test, y_occ_train, y_occ_test, y_seat_train, y_seat_test = train_test_split(
        X, y_occ, y_seat, test_size=0.2, random_state=42
    )

    occ_model = LGBMRegressor(
        n_estimators=180,
        learning_rate=0.07,
        num_leaves=45,
        max_depth=8,
        subsample_for_bin=50000,
        random_state=42,
        n_jobs=-1,
        verbose=-1,
    )
    occ_model.fit(X_train, y_occ_train)

    seat_model = LGBMRegressor(
        n_estimators=120,
        learning_rate=0.07,
        num_leaves=31,
        max_depth=6,
        random_state=42,
        n_jobs=-1,
        verbose=-1,
    )
    seat_model.fit(X_train, y_seat_train)

    occ_pred = np.clip(occ_model.predict(X_test), 0.0, 100.0)
    seat_pred = np.clip(seat_model.predict(X_test), 0.0, 1.0)

    metrics = {
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "occupancy_mae": round(float(mean_absolute_error(y_occ_test, occ_pred)), 3),
        "occupancy_rmse": round(float(root_mean_squared_error(y_occ_test, occ_pred)), 3),
        "occupancy_r2": round(float(r2_score(y_occ_test, occ_pred)), 4),
        "seat_mae": round(float(mean_absolute_error(y_seat_test, seat_pred)), 4),
        "seat_r2": round(float(r2_score(y_seat_test, seat_pred)), 4),
    }
    print("Model Evaluation:", json.dumps(metrics, indent=2))

    joblib.dump({"occ_model": occ_model, "seat_model": seat_model}, MODEL_DIR / "coach_models.joblib")

    with (MODEL_DIR / "occupancy_trees.json").open("w", encoding="utf-8") as f:
        json.dump(occ_model.booster_.dump_model(), f)

    with (MODEL_DIR / "seat_trees.json").open("w", encoding="utf-8") as f:
        json.dump(seat_model.booster_.dump_model(), f)

    schema = {
        "feature_cols": FEATURE_COLS,
        "corridor_map": CORRIDOR_MAP,
        "direction_map": DIRECTION_MAP,
        "coach_type_map": COACH_TYPE_MAP,
        "metrics": metrics,
    }
    with (MODEL_DIR / "feature_schema.json").open("w", encoding="utf-8") as f:
        json.dump(schema, f, indent=2)

    print("Saved models and feature_schema.json to", MODEL_DIR)


if __name__ == "__main__":
    main()
