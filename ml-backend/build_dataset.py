"""
ETL & Feature Engineering Pipeline for Mumbai Harbour + Uran (Port) Lines.

Combines:
1. Scraped trainhelp.in timetables:
   - ../dataScrap/data/tablepress-1144.csv (Harbour UP: Panvel/Goregaon/Bandra -> CSMT)
   - ../dataScrap/data/tablepress-1145.csv (Harbour UP continuation)
   - raw_data/harbour_down_sample.csv (Harbour DOWN: CSMT -> Goregaon/Panvel, 08:37-16:12)
   - ../dataScrap/data/tablepress-1092.csv (Uran DOWN: Nerul/Belapur -> Uran)
   - ../dataScrap/data/tablepress-1093.csv (Uran UP: Uran -> Belapur/Nerul)
2. Kaggle/M-Indicator station metadata:
   - raw_data/kaggle_stations_clean.csv

Outputs in ./data/:
- stations_harbour.csv          (cleaned station master)
- harbour_schedule.csv          (normalized train stop timetable with headway & distance)
- harbour_ml_coach_dataset.csv  (ML-ready coach occupancy training dataset)
"""

from __future__ import annotations

import csv
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "raw_data"
SCRAP_DIR = BASE_DIR.parent / "dataScrap" / "data"
OUT_DIR = BASE_DIR / "data"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Canonical 35-row station templates for Harbour UP & DOWN tables.
# Needed because some scraped blocks in tablepress-1144/1145 and the down sample
# contain corrupted/shifted station label columns (e.g. repeated Chunabhatti/Andheri).
CANON_UP_STATIONS = [
    "Panvel", "Khandeshwar", "Mansarovar", "Kharghar", "Belapur CBD",
    "Seawood Darave", "Nerul", "Juinagar", "Sanpada", "Vashi",
    "Mankhurd", "Govandi", "Chembur", "Tilaknagar", "Kurla",
    "Chunabhatti", "GTB Nagar", "Goregaon", "Ramnagar", "Jogeshwari",
    "Andheri", "Vileparle", "Santacruz", "Khar Road", "Bandra",
    "Mahim Jn", "King's Circle", "Vadala Road", "Sewri", "Cotton Green",
    "Reay Road", "Dockyard Road", "Sandhurst Road", "Masjid", "Mumbai CSMT",
]

CANON_DOWN_STATIONS = [
    "Mumbai CSMT", "Masjid", "Sandhurst Road", "Dockyard Road", "Reay Road",
    "Cotton Green", "Sewri", "Vadala Road", "King's Circle", "Mahim Jn",
    "Bandra", "Khar Road", "Santacruz", "Vileparle", "Andheri",
    "Jogeshwari", "Ramnagar", "Goregaon", "GTB Nagar", "Chunabhatti",
    "Kurla", "Tilaknagar", "Chembur", "Govandi", "Mankhurd",
    "Vashi", "Sanpada", "Juinagar", "Nerul", "Seawood Darave",
    "Belapur CBD", "Kharghar", "Mansarovar", "Khandeshwar", "Panvel",
]

URAN_NAME_MAP = {
    "NERUL": "Nerul",
    "SEAWOODS DARAVE": "Seawood Darave",
    "BELAPUR": "Belapur CBD",
    "BAMANDONGRI": "Bamandongri",
    "KHARKOPAR": "Kharkopar",
    "SHEMATIKHAR": "Shematikhar",
    "NHAVE-SHEVA": "Nhave-Sheva",
    "DRONAGIRI": "Dronagiri",
    "URAN": "Uran",
}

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

TIME_RE = re.compile(r"^\d{2}:\d{2}$")


def time_to_minutes(hhmm: str) -> int:
    h, m = map(int, hhmm.split(":"))
    return h * 60 + m


def parse_train_header(header: str) -> Dict[str, object]:
    raw = " ".join(header.strip().split())
    tokens = raw.split()
    train_no = tokens[0] if tokens else raw
    route_code = tokens[1] if len(tokens) > 1 else "UNK"
    is_ac = int("AC" in tokens)
    is_ladies_special = int(("L/SPL" in tokens) or ("$" in tokens))
    runs_sunday = int("X" not in tokens)
    if route_code == "TPL":
        corridor = "trans_harbour"
    elif route_code in ("UNU", "UBR"):
        corridor = "uran"
    else:
        corridor = "harbour"
    return {
        "train_no": train_no,
        "train_code": raw,
        "route_code": route_code,
        "corridor": corridor,
        "is_ac": is_ac,
        "is_ladies_special": is_ladies_special,
        "runs_sunday": runs_sunday,
    }


def parse_harbour_stacked_csv(
    path: Path, direction: str, canon_stations: List[str]
) -> List[Dict[str, object]]:
    rows_out: List[Dict[str, object]] = []
    if not path.exists():
        return rows_out

    with path.open("r", encoding="utf-8") as f:
        raw_rows = list(csv.reader(f))

    i = 0
    n = len(raw_rows)
    while i < n:
        row = raw_rows[i]
        if row and row[0].strip() == "Stations":
            train_headers = [c.strip() for c in row[1:]]
            # Skip empty separator row if present
            data_start = i + 1
            if data_start < n and all(c.strip() == "" for c in raw_rows[data_start]):
                data_start += 1

            block_rows: List[List[str]] = []
            j = data_start
            while j < n and len(block_rows) < len(canon_stations):
                first_cell = raw_rows[j][0].strip() if raw_rows[j] else ""
                if first_cell.startswith("HARBOUR") or first_cell.startswith("X -") or first_cell == "Stations":
                    break
                if first_cell != "":
                    block_rows.append(raw_rows[j])
                j += 1

            if len(block_rows) == len(canon_stations):
                for col_idx, header in enumerate(train_headers):
                    if not header:
                        continue
                    meta = parse_train_header(header)
                    stops: List[Tuple[str, str, int]] = []
                    prev_min: Optional[int] = None
                    for row_idx, r in enumerate(block_rows):
                        if col_idx + 1 >= len(r):
                            continue
                        val = r[col_idx + 1].strip()
                        if TIME_RE.match(val):
                            mins = time_to_minutes(val)
                            # Handle past-midnight continuation (e.g., 23:55 -> 00:05)
                            if prev_min is not None and mins < prev_min - 720:
                                mins += 1440
                            prev_min = mins
                            stops.append((canon_stations[row_idx], val, mins))

                    if len(stops) >= 2:
                        origin_st = stops[0][0]
                        dest_st = stops[-1][0]
                        origin_min = stops[0][2]
                        for seq, (st_name, hhmm, mins) in enumerate(stops):
                            rows_out.append({
                                **meta,
                                "direction": direction,
                                "origin_station": origin_st,
                                "dest_station": dest_st,
                                "station": st_name,
                                "stop_seq": seq + 1,
                                "total_stops": len(stops),
                                "departure_time": hhmm,
                                "departure_min": mins % 1440,
                                "elapsed_min": mins - origin_min,
                            })
            i = j
        else:
            i += 1
    return rows_out


def parse_uran_csv(path: Path, direction: str) -> List[Dict[str, object]]:
    rows_out: List[Dict[str, object]] = []
    if not path.exists():
        return rows_out
    with path.open("r", encoding="utf-8") as f:
        raw_rows = list(csv.reader(f))
    if not raw_rows:
        return rows_out

    headers = [c.strip() for c in raw_rows[0][1:]]
    data_rows = [r for r in raw_rows[1:] if r and r[0].strip() in URAN_NAME_MAP]

    for col_idx, header in enumerate(headers):
        if not header:
            continue
        meta = parse_train_header(header)
        stops: List[Tuple[str, str, int]] = []
        for r in data_rows:
            st = URAN_NAME_MAP[r[0].strip()]
            val = r[col_idx + 1].strip() if col_idx + 1 < len(r) else ""
            if TIME_RE.match(val):
                stops.append((st, val, time_to_minutes(val)))
        if len(stops) >= 2:
            origin_st = stops[0][0]
            dest_st = stops[-1][0]
            origin_min = stops[0][2]
            for seq, (st_name, hhmm, mins) in enumerate(stops):
                rows_out.append({
                    **meta,
                    "direction": direction,
                    "origin_station": origin_st,
                    "dest_station": dest_st,
                    "station": st_name,
                    "stop_seq": seq + 1,
                    "total_stops": len(stops),
                    "departure_time": hhmm,
                    "departure_min": mins % 1440,
                    "elapsed_min": mins - origin_min,
                })
    return rows_out


def build_combined_schedule() -> pd.DataFrame:
    records: List[Dict[str, object]] = []
    records.extend(parse_harbour_stacked_csv(SCRAP_DIR / "tablepress-1144.csv", "UP_TO_CSMT", CANON_UP_STATIONS))
    records.extend(parse_harbour_stacked_csv(SCRAP_DIR / "tablepress-1145.csv", "UP_TO_CSMT", CANON_UP_STATIONS))
    records.extend(parse_harbour_stacked_csv(RAW_DIR / "harbour_down_sample.csv", "DOWN_FROM_CSMT", CANON_DOWN_STATIONS))
    records.extend(parse_uran_csv(SCRAP_DIR / "tablepress-1092.csv", "URAN_DOWN"))
    records.extend(parse_uran_csv(SCRAP_DIR / "tablepress-1093.csv", "URAN_UP"))

    df = pd.DataFrame(records)
    # Deduplicate overlapping blocks (e.g. tablepress-1144 & 1145 overlap at 98348 / 98744)
    df = df.drop_duplicates(subset=["train_no", "direction", "station", "departure_time"]).reset_index(drop=True)

    # Compute headway (minutes since previous train at same station + direction)
    df = df.sort_values(["station", "direction", "departure_min", "train_no"]).reset_index(drop=True)
    df["headway_min"] = (
        df.groupby(["station", "direction"])["departure_min"]
        .diff()
        .fillna(12.0)
        .clip(lower=2.0, upper=45.0)
    )

    # Join Kaggle station metadata
    stations_df = pd.read_csv(RAW_DIR / "kaggle_stations_clean.csv")
    stations_df.to_csv(OUT_DIR / "stations_harbour.csv", index=False)

    st_meta = stations_df[[
        "canonical_name", "station_code", "dist_from_prev_km",
        "time_from_prev_min", "platforms", "tracks",
        "daily_passengers_est", "is_interchange", "fob_heavy_coaches"
    ]].rename(columns={"canonical_name": "station"})

    df = df.merge(st_meta, on="station", how="left")
    df["dist_from_prev_km"] = df["dist_from_prev_km"].fillna(2.0)
    df["time_from_prev_min"] = df["time_from_prev_min"].fillna(3.0)
    df["platforms"] = df["platforms"].fillna(2).astype(int)
    df["tracks"] = df["tracks"].fillna(2).astype(int)
    df["daily_passengers_est"] = df["daily_passengers_est"].fillna(50000).astype(int)
    df["is_interchange"] = df["is_interchange"].fillna(0).astype(int)
    df["fob_heavy_coaches"] = df["fob_heavy_coaches"].fillna("C4,C7")

    # Cumulative distance per train run
    df = df.sort_values(["train_no", "direction", "stop_seq"]).reset_index(drop=True)
    df["cumulative_km"] = df.groupby(["train_no", "direction"])["dist_from_prev_km"].cumsum().round(2)
    df["stops_remaining"] = df["total_stops"] - df["stop_seq"]
    df["route_progress"] = ((df["stop_seq"] - 1) / (df["total_stops"] - 1).clip(lower=1)).round(4)

    # Time features
    df["hour"] = (df["departure_min"] // 60).astype(int)
    df["is_morning_peak"] = ((df["departure_min"] >= 450) & (df["departure_min"] <= 660)).astype(int)   # 07:30-11:00
    df["is_evening_peak"] = ((df["departure_min"] >= 1020) & (df["departure_min"] <= 1290)).astype(int) # 17:00-21:30

    df.to_csv(OUT_DIR / "harbour_schedule.csv", index=False)
    return df


def generate_coach_ml_dataset(schedule_df: pd.DataFrame, seed: int = 42) -> pd.DataFrame:
    """
    Create a domain-calibrated coach-level training dataset over the REAL Harbour/Uran schedule.
    Each row = (train_no, station, stop, day_type, delay_min, coach_id).
    """
    rng = np.random.default_rng(seed)

    # Sample representative scenarios across weekday (normal + minor delay) and Sunday
    scenarios = [
        ("weekday", 0, 0),
        ("weekday", 4, 0),
        ("weekday", 9, 1),
        ("sunday", 0, 0),
    ]

    rows: List[Dict[str, object]] = []
    # Use every 2nd stop along each train to keep training dataset crisp (~80k rows) while covering all stations
    sampled_stops = schedule_df.iloc[::2].copy()

    for _, st in sampled_stops.iterrows():
        fob_set = set(str(st["fob_heavy_coaches"]).split(","))
        pax_norm = np.log1p(st["daily_passengers_est"] / 10000.0) / 3.8  # ~0.3 to 1.0

        for day_type, base_delay, disruption in scenarios:
            if day_type == "sunday" and st["runs_sunday"] == 0:
                continue

            delay_min = max(0, int(base_delay + rng.integers(-1, 3))) if base_delay > 0 else 0
            dep_min = int(st["departure_min"])

            # Directional commuter flow curve (Mumbai pattern: AM into CSMT, PM out of CSMT)
            am_curve = np.exp(-0.5 * ((dep_min - 555) / 85.0) ** 2)   # peaks ~9:15 AM
            pm_curve = np.exp(-0.5 * ((dep_min - 1140) / 95.0) ** 2)  # peaks ~7:00 PM

            if st["direction"] == "UP_TO_CSMT":
                time_load = 0.28 + 0.56 * am_curve + 0.30 * pm_curve
            elif st["direction"] == "DOWN_FROM_CSMT":
                time_load = 0.25 + 0.28 * am_curve + 0.58 * pm_curve
            else:  # Uran / Port shuttle
                time_load = 0.18 + 0.32 * am_curve + 0.34 * pm_curve

            if day_type == "sunday":
                time_load *= 0.55

            # Headway & delay buildup on platform
            headway_factor = min(1.35, 0.85 + 0.025 * float(st["headway_min"]))
            delay_factor = 1.0 + 0.028 * delay_min + 0.10 * disruption

            # Load bell curve along route (builds through middle stations, drops near terminus)
            prog = float(st["route_progress"])
            corridor_bell = 0.65 + 0.45 * np.sin(np.pi * np.clip(prog, 0.08, 0.95))

            base_train_load = (
                42.0 * time_load * headway_factor * delay_factor * (0.72 + 0.38 * pax_norm) * corridor_bell
            )

            if st["is_interchange"] == 1:
                base_train_load *= 1.12
            if st["is_ac"] == 1:
                base_train_load *= 0.68
            if st["corridor"] == "uran":
                base_train_load *= 0.62

            for coach_id, coach_type, coach_idx in COACH_LAYOUT:
                is_fob = int(coach_id in fob_set)
                coach_mult = 1.0
                if coach_type == "General":
                    coach_mult = 1.18 if is_fob else 0.90
                    # Middle-front C5 & rear-middle C11 slightly calmer unless FOB-aligned
                    if coach_id in ("C5", "C11") and not is_fob:
                        coach_mult *= 0.82
                elif coach_type == "Ladies":
                    coach_mult = 0.95 if (am_curve > 0.45 or pm_curve > 0.45) else 0.68
                    if st["is_ladies_special"] == 1:
                        coach_mult *= 1.15
                elif coach_type == "First Class":
                    coach_mult = 0.66
                elif coach_type == "Divyang / Sr.":
                    coach_mult = 0.42

                # Gentle positional wave along rake
                pos_wave = 1.0 + 0.04 * np.sin(coach_idx * 0.9)
                occ = base_train_load * coach_mult * pos_wave + rng.normal(0.0, 3.8)
                occ_pct = float(np.clip(round(occ, 1), 8.0, 99.0))

                # Seat probability decays smoothly as occupancy passes ~45%
                seat_prob = float(np.clip(round(1.0 / (1.0 + np.exp((occ_pct - 54.0) / 11.0)), 3), 0.02, 0.98))

                rows.append({
                    "train_no": st["train_no"],
                    "corridor": st["corridor"],
                    "direction": st["direction"],
                    "station": st["station"],
                    "departure_min": dep_min,
                    "hour": int(st["hour"]),
                    "is_weekend": int(day_type == "sunday"),
                    "is_morning_peak": int(st["is_morning_peak"]),
                    "is_evening_peak": int(st["is_evening_peak"]),
                    "is_ac": int(st["is_ac"]),
                    "is_ladies_special": int(st["is_ladies_special"]),
                    "headway_min": float(st["headway_min"]),
                    "stop_seq": int(st["stop_seq"]),
                    "stops_remaining": int(st["stops_remaining"]),
                    "route_progress": float(st["route_progress"]),
                    "cumulative_km": float(st["cumulative_km"]),
                    "station_daily_pax": int(st["daily_passengers_est"]),
                    "is_interchange": int(st["is_interchange"]),
                    "platforms": int(st["platforms"]),
                    "delay_min": delay_min,
                    "disruption_active": disruption,
                    "coach_id": coach_id,
                    "coach_idx": coach_idx,
                    "coach_type": coach_type,
                    "is_fob_aligned": is_fob,
                    "occupancy_pct": occ_pct,
                    "seat_probability": seat_prob,
                })

    ml_df = pd.DataFrame(rows)
    ml_df.to_csv(OUT_DIR / "harbour_ml_coach_dataset.csv", index=False)
    return ml_df


if __name__ == "__main__":
    sched = build_combined_schedule()
    print(f"Saved stations_harbour.csv and harbour_schedule.csv ({len(sched)} stops, {sched['train_no'].nunique()} unique trains)")
    ml_df = generate_coach_ml_dataset(sched)
    print(f"Saved harbour_ml_coach_dataset.csv ({len(ml_df)} coach-level rows, {ml_df.shape[1]} columns)")
