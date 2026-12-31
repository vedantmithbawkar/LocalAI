"""
ETL & Domain-Calibrated Feature Pipeline for Mumbai Harbour, Trans-Harbour & Uran Lines.

Combines:
1. Scraped trainhelp.in timetables:
   - ../dataScrap/data/tablepress-1144.csv & 1145.csv (Harbour UP + Trans-Harbour TPL UP)
   - raw_data/harbour_down_sample.csv (Harbour DOWN + Trans-Harbour TPL DOWN, 08:37-16:12)
   - ../dataScrap/data/tablepress-1092.csv & 1093.csv (Uran / Port Line)
2. Kaggle/M-Indicator station metadata:
   - raw_data/kaggle_stations_clean.csv

Fixes TPL (Thane-Panvel) rows where trainhelp.in placed "TNA" at row 0 and Thane's departure
time at row 1, and expands the Trans-Harbour segment (Thane <-> Airoli <-> Rabale <-> Ghansoli
<-> Koparkhairane <-> Turbhe <-> Juinagar <-> Nerul) using exact Kaggle segment durations.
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

# Trans-Harbour segment from Thane -> Nerul (29 min total from Kaggle M-Indicator data)
TRANS_HARBOUR_DOWN_LEG = [
    ("Thane", 0),
    ("Airoli", 8),
    ("Rabale", 11),
    ("Ghansoli", 14),
    ("Koparkhairane", 17),
    ("Turbhe", 21),
    ("Juinagar", 26),
    ("Nerul", 29),
]

TRANS_HARBOUR_UP_LEG = [
    ("Nerul", 0),
    ("Juinagar", 3),
    ("Turbhe", 8),
    ("Koparkhairane", 12),
    ("Ghansoli", 15),
    ("Rabale", 18),
    ("Airoli", 21),
    ("Thane", 29),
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


def minutes_to_hhmm(mins: int) -> str:
    mins = mins % 1440
    return f"{mins // 60:02d}:{mins % 60:02d}"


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


def _build_tpl_stops(
    block_rows: List[List[str]],
    col_idx: int,
    direction: str,
    canon_stations: List[str],
) -> List[Tuple[str, str, int]]:
    """Handle Trans-Harbour (TPL) columns inside Harbour tables."""
    if direction == "DOWN_FROM_CSMT":
        # Row 0 has "TNA", Row 1 has Thane departure time, then Nerul..Panvel rows have times.
        thane_val = block_rows[1][col_idx + 1].strip() if col_idx + 1 < len(block_rows[1]) else ""
        if not TIME_RE.match(thane_val):
            return []
        thane_min = time_to_minutes(thane_val)

        # Collect Nerul..Panvel stops from the block
        tail_stops: List[Tuple[str, str, int]] = []
        prev_min = thane_min
        for row_idx, r in enumerate(block_rows):
            if row_idx <= 1:
                continue
            val = r[col_idx + 1].strip() if col_idx + 1 < len(r) else ""
            if TIME_RE.match(val):
                mins = time_to_minutes(val)
                if mins < prev_min - 720:
                    mins += 1440
                prev_min = mins
                tail_stops.append((canon_stations[row_idx], val, mins))

        if not tail_stops:
            return []
        nerul_min = tail_stops[0][2] if tail_stops[0][0] == "Nerul" else thane_min + 29
        span = max(20, nerul_min - thane_min)

        stops: List[Tuple[str, str, int]] = []
        for st_name, offset in TRANS_HARBOUR_DOWN_LEG[:-1]:  # Thane..Juinagar
            m = thane_min + round(offset * span / 29.0)
            stops.append((st_name, minutes_to_hhmm(m), m))
        stops.extend(tail_stops)
        return stops

    # UP_TO_CSMT: Panvel..Nerul stops exist in the table; extend Nerul -> Thane (+29 min)
    head_stops: List[Tuple[str, str, int]] = []
    prev_min: Optional[int] = None
    for row_idx, r in enumerate(block_rows):
        val = r[col_idx + 1].strip() if col_idx + 1 < len(r) else ""
        if TIME_RE.match(val):
            mins = time_to_minutes(val)
            if prev_min is not None and mins < prev_min - 720:
                mins += 1440
            prev_min = mins
            head_stops.append((canon_stations[row_idx], val, mins))

    if not head_stops:
        return []
    nerul_min = head_stops[-1][2]
    for st_name, offset in TRANS_HARBOUR_UP_LEG[1:]:  # Juinagar..Thane
        m = nerul_min + offset
        head_stops.append((st_name, minutes_to_hhmm(m), m))
    return head_stops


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
                    if meta["route_code"] == "TPL":
                        stops = _build_tpl_stops(block_rows, col_idx, direction, canon_stations)
                        train_dir = "TRANS_HARBOUR_DOWN" if direction == "DOWN_FROM_CSMT" else "TRANS_HARBOUR_UP"
                    else:
                        train_dir = direction
                        stops = []
                        prev_min: Optional[int] = None
                        for row_idx, r in enumerate(block_rows):
                            if col_idx + 1 >= len(r):
                                continue
                            val = r[col_idx + 1].strip()
                            if TIME_RE.match(val):
                                mins = time_to_minutes(val)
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
                                "direction": train_dir,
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
    df = df.drop_duplicates(subset=["train_no", "direction", "station", "departure_time"]).reset_index(drop=True)

    df = df.sort_values(["station", "direction", "departure_min", "train_no"]).reset_index(drop=True)
    df["headway_min"] = (
        df.groupby(["station", "direction"])["departure_min"]
        .diff()
        .fillna(10.0)
        .clip(lower=2.0, upper=45.0)
    )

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

    df = df.sort_values(["train_no", "direction", "stop_seq"]).reset_index(drop=True)
    df["cumulative_km"] = df.groupby(["train_no", "direction"])["dist_from_prev_km"].cumsum().round(2)
    df["stops_remaining"] = df["total_stops"] - df["stop_seq"]
    df["route_progress"] = ((df["stop_seq"] - 1) / (df["total_stops"] - 1).clip(lower=1)).round(4)

    df["hour"] = (df["departure_min"] // 60).astype(int)
    df["is_morning_peak"] = ((df["departure_min"] >= 460) & (df["departure_min"] <= 690)).astype(int)   # 07:40-11:30
    df["is_evening_peak"] = ((df["departure_min"] >= 1020) & (df["departure_min"] <= 1300)).astype(int) # 17:00-21:40

    df.to_csv(OUT_DIR / "harbour_schedule.csv", index=False)
    return df


def _origin_load_multiplier(origin_station: str) -> float:
    """Trains starting further out (Panvel) gather more riders before Nerul/Vashi than Belapur/Vashi starts."""
    if origin_station == "Panvel":
        return 1.06
    if origin_station == "Belapur CBD":
        return 0.94
    if origin_station == "Vashi":
        return 0.88
    if origin_station in ("Mumbai CSMT", "Thane"):
        return 1.02
    return 0.90


def _segment_zone_multiplier(station: str, direction: str, dep_min: int) -> float:
    """
    Calibrated Mumbai Harbour Line station-by-station load profile:
    - UP_TO_CSMT morning (7:45-11:30): builds Panvel -> Vashi -> Mankhurd/Govandi (~90%),
      then drops ~18-25% at/after Kurla as Central/BKC commuters alight.
    - DOWN_FROM_CSMT evening (17:00-21:30): starts heavy at CSMT/Kurla, peaks Kurla->Mankhurd,
      then drops noticeably at/after Vashi and Nerul.
    """
    if direction == "UP_TO_CSMT":
        # Before Kurla: Panvel..Chembur (heavy buildup, peak at Govandi/Mankhurd)
        if station in ("Mankhurd", "Govandi"):
            return 1.15
        if station in ("Vashi", "Sanpada", "Juinagar", "Nerul", "Seawood Darave", "Belapur CBD", "Chembur", "Tilaknagar"):
            return 1.06
        if station in ("Panvel", "Khandeshwar", "Mansarovar", "Kharghar"):
            return 0.98
        if station == "Kurla":
            # Kurla interchange offload drops onboard load (~20-25% drop)
            return 0.80 if dep_min < 540 else 0.78
        if station in ("Chunabhatti", "GTB Nagar", "Vadala Road"):
            return 0.76
        if station in ("Sewri", "Cotton Green", "Reay Road", "Dockyard Road", "Sandhurst Road", "Masjid", "Mumbai CSMT"):
            return 0.68
        return 0.84

    if direction == "DOWN_FROM_CSMT":
        if station in ("Kurla", "Tilaknagar", "Chembur", "Govandi", "Mankhurd"):
            return 1.12
        if station in ("Mumbai CSMT", "Masjid", "Sandhurst Road", "Vadala Road"):
            return 0.98
        if station in ("Vashi", "Sanpada", "Juinagar", "Nerul"):
            return 0.86
        if station in ("Belapur CBD", "Kharghar", "Mansarovar", "Khandeshwar", "Panvel"):
            return 0.70
        return 0.82

    return 0.92


def generate_coach_ml_dataset(schedule_df: pd.DataFrame, seed: int = 42) -> pd.DataFrame:
    """
    Domain-calibrated coach occupancy generator anchored to real Harbour Line observations:
    - Before 7:44 AM UP (First Class): 50-70% moderate; General: 60-80%
    - 7:44-9:00 AM UP (First Class): 85-95% standing till Kurla, drops at Kurla (~65-72%)
    - After 9:00 AM - 11:30 AM UP: 80-88% Panvel->Vashi, ~90% at Mankhurd/Govandi, ~62-70% at Kurla
    - 5:30-9:00 PM DOWN: heavy CSMT->Kurla->Mankhurd (~85-94%), drops past Vashi
    """
    rng = np.random.default_rng(seed)

    scenarios = [
        ("weekday", 0, 0),
        ("weekday", 6, 1),
        ("sunday", 0, 0),
    ]

    rows: List[Dict[str, object]] = []
    # Include every stop along every train so short-turn services (PLVD/BRVD) are never skipped
    sampled_stops = schedule_df.copy()

    for _, st in sampled_stops.iterrows():
        fob_set = set(str(st["fob_heavy_coaches"]).split(","))
        dep_min = int(st["departure_min"])
        direction = str(st["direction"])
        station = str(st["station"])
        origin_mult = _origin_load_multiplier(str(st["origin_station"]))
        zone_mult = _segment_zone_multiplier(station, direction, dep_min)

        for day_type, base_delay, disruption in scenarios:
            if day_type == "sunday" and st["runs_sunday"] == 0:
                continue

            delay_min = max(0, int(base_delay + rng.integers(-1, 3))) if base_delay > 0 else 0

            # Real Mumbai Harbour time-of-day load curves (0..1 scale mapped to ~85% base at peak)
            if direction == "UP_TO_CSMT":
                if dep_min < 464:  # Before 07:44 AM -> moderate morning build (50-70% FC, 60-80% Gen)
                    early_ramp = np.clip((dep_min - 330) / 134.0, 0.25, 1.0)
                    time_load = 0.56 + 0.24 * early_ramp
                elif dep_min <= 540:  # 07:44 - 09:00 AM -> intense rush (85-96%)
                    time_load = 0.96
                elif dep_min <= 675:  # 09:00 - 11:15 AM -> still >80% packed till Kurla!
                    fade = (dep_min - 540) / 135.0
                    time_load = 0.92 - 0.10 * fade
                elif dep_min <= 1000:  # 11:15 AM - 04:40 PM -> midday moderate
                    time_load = 0.44 + 0.08 * np.sin((dep_min - 675) / 100.0)
                elif dep_min <= 1290:  # 04:40 - 09:30 PM -> evening UP return crowd
                    pm = np.exp(-0.5 * ((dep_min - 1140) / 95.0) ** 2)
                    time_load = 0.50 + 0.24 * pm
                else:
                    time_load = 0.30
            elif direction == "DOWN_FROM_CSMT":
                am = np.exp(-0.5 * ((dep_min - 560) / 90.0) ** 2)
                pm = np.exp(-0.5 * ((dep_min - 1155) / 95.0) ** 2)
                time_load = 0.36 + 0.26 * am + 0.56 * pm
            elif direction in ("TRANS_HARBOUR_DOWN", "TRANS_HARBOUR_UP"):
                am = np.exp(-0.5 * ((dep_min - 570) / 85.0) ** 2)
                pm = np.exp(-0.5 * ((dep_min - 1140) / 90.0) ** 2)
                time_load = 0.38 + 0.44 * am + 0.46 * pm
            else:  # Uran / Port shuttle
                am = np.exp(-0.5 * ((dep_min - 555) / 85.0) ** 2)
                pm = np.exp(-0.5 * ((dep_min - 1140) / 95.0) ** 2)
                time_load = 0.26 + 0.30 * am + 0.32 * pm

            if day_type == "sunday":
                time_load *= 0.56

            headway_factor = min(1.22, 0.90 + 0.016 * float(st["headway_min"]))
            delay_factor = 1.0 + 0.018 * delay_min + 0.07 * disruption

            base_train_load = 88.0 * time_load * origin_mult * zone_mult * headway_factor * delay_factor

            if st["is_ac"] == 1:
                base_train_load *= 0.72

            for coach_id, coach_type, coach_idx in COACH_LAYOUT:
                is_fob = int(coach_id in fob_set)
                coach_mult = 1.0
                if coach_type == "General":
                    coach_mult = 1.09 if is_fob else 0.95
                    if coach_id in ("C5", "C11") and not is_fob:
                        coach_mult *= 0.88
                elif coach_type == "First Class":
                    # Calibrated to user feedback: 50-70% before 7:44, 85-95% 7:44-9:00 till Kurla, ~75-85% after 9:00
                    coach_mult = 0.93 if (464 <= dep_min <= 540) else (0.86 if (540 < dep_min <= 675) else 0.84)
                elif coach_type == "Ladies":
                    coach_mult = 0.92 if (460 <= dep_min <= 675 or 1040 <= dep_min <= 1260) else 0.68
                    if st["is_ladies_special"] == 1:
                        coach_mult *= 1.12
                elif coach_type == "Divyang / Sr.":
                    coach_mult = 0.45

                pos_wave = 1.0 + 0.03 * np.sin(coach_idx * 0.9)
                occ = base_train_load * coach_mult * pos_wave + rng.normal(0.0, 2.8)
                occ_pct = float(np.clip(round(occ, 1), 10.0, 99.0))
                seat_prob = float(np.clip(round(1.0 / (1.0 + np.exp((occ_pct - 62.0) / 10.0)), 3), 0.02, 0.98))

                rows.append({
                    "train_no": st["train_no"],
                    "corridor": st["corridor"],
                    "direction": direction,
                    "station": station,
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
