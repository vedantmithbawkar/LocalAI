"""
Timetable lookup & routing helper for Harbour, Trans-Harbour & Uran lines.
Uses pre-built Python dictionary indexes at startup so every search runs in <5 ms
(instead of slicing Pandas DataFrames on every request).
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import pandas as pd
from fastapi import HTTPException

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
IST = timezone(timedelta(hours=5, minutes=30))

TRANSFER_HUBS = [
    "Nerul",
    "Belapur CBD",
    "Vashi",
    "Juinagar",
    "Sanpada",
    "Vadala Road",
    "Kurla",
]

stations_df = pd.read_csv(DATA_DIR / "stations_harbour.csv")
schedule_df = pd.read_csv(DATA_DIR / "harbour_schedule.csv", dtype={"train_no": str})

# Fast O(1) lookup structures built once when the server starts:
# 1. TRAIN_STOPS[(train_no, direction)][station] -> stop row dict
# 2. STATION_TRAINS[station] -> list of (train_no, direction, stop_row_dict)
TRAIN_STOPS: Dict[Tuple[str, str], Dict[str, dict]] = {}
STATION_TRAINS: Dict[str, List[Tuple[str, str, dict]]] = {}

for row in schedule_df.to_dict(orient="records"):
    key = (str(row["train_no"]), str(row["direction"]))
    st = str(row["station"])
    TRAIN_STOPS.setdefault(key, {})[st] = row
    STATION_TRAINS.setdefault(st, []).append((key[0], key[1], row))

STATION_ALIASES: Dict[str, str] = {
    name.lower(): name for name in stations_df["canonical_name"].unique()
}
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
    "tna": "Thane",
    "kopar khairane": "Koparkhairane",
})


def normalize_station(name: str) -> str:
    key = " ".join(name.strip().lower().split())
    if key in STATION_ALIASES:
        return STATION_ALIASES[key]
    raise HTTPException(
        status_code=404,
        detail=f"Station '{name}' not found on Harbour / Trans-Harbour / Uran lines.",
    )


def get_reference_minutes(time_str: Optional[str]) -> Tuple[int, str]:
    """Convert 'HH:MM' to minutes since midnight, or use current live IST clock."""
    if time_str:
        try:
            hh, mm = map(int, time_str.strip().split(":"))
            if not (0 <= hh <= 23 and 0 <= mm <= 59):
                raise ValueError
            return hh * 60 + mm, f"{hh:02d}:{mm:02d}"
        except ValueError:
            raise HTTPException(status_code=400, detail="Use 24-hour HH:MM format, e.g. '10:23'.")
    now = datetime.now(IST)
    return now.hour * 60 + now.minute, now.strftime("%H:%M")


def find_direct_trains(
    origin: str,
    dest: str,
    ref_min: int,
    day_type: str = "weekday",
    service_pref: str = "all",
    limit: int = 5,
    max_wait_min: int = 360,
) -> List[dict]:
    """Find upcoming direct trains from origin to dest using O(1) dict lookups."""
    if origin == dest:
        raise HTTPException(status_code=400, detail="Origin and destination cannot be the same.")

    matches: List[dict] = []
    for train_no, direction, o_row in STATION_TRAINS.get(origin, ()):
        d_row = TRAIN_STOPS[(train_no, direction)].get(dest)
        if d_row is None:
            continue
        if int(o_row["stop_seq"]) >= int(d_row["stop_seq"]):
            continue

        if day_type == "sunday" and int(o_row["runs_sunday"]) == 0:
            continue
        if service_pref == "ac" and int(o_row["is_ac"]) == 0:
            continue
        if service_pref == "non_ac" and int(o_row["is_ac"]) == 1:
            continue

        dep_min = int(o_row["departure_min"])
        wait_min = (dep_min - ref_min) % 1440
        if wait_min > max_wait_min:
            continue

        duration_min = int(d_row["elapsed_min"]) - int(o_row["elapsed_min"])
        if duration_min <= 0:
            continue

        matches.append({
            "train_no": train_no,
            "train_code": str(o_row["train_code"]),
            "corridor": str(o_row["corridor"]),
            "direction": direction,
            "origin_station": str(o_row["origin_station"]),
            "dest_station": str(o_row["dest_station"]),
            "departure_time": str(o_row["departure_time"]),
            "arrival_time": str(d_row["departure_time"]),
            "departure_min": dep_min,
            "arrival_min": (dep_min + duration_min) % 1440,
            "wait_min": wait_min,
            "duration_min": duration_min,
            "stops_count": int(d_row["stop_seq"]) - int(o_row["stop_seq"]),
            "is_ac": bool(o_row["is_ac"]),
            "is_ladies_special": bool(o_row["is_ladies_special"]),
            "headway_min": float(o_row["headway_min"]),
            "is_transfer": False,
            "transfer_summary": None,
            "o_row": o_row,
        })

    matches.sort(key=lambda c: (c["wait_min"], c["duration_min"]))
    return matches[:limit]


def find_transfer_trains(
    origin: str,
    dest: str,
    ref_min: int,
    day_type: str = "weekday",
    service_pref: str = "all",
    limit: int = 3,
) -> List[dict]:
    """
    Find 1-change connecting journeys (e.g., Thane -> Nerul -> Uran,
    or Panvel -> Vadala Road -> Andheri).
    """
    options: List[dict] = []
    for hub in TRANSFER_HUBS:
        if hub == origin or hub == dest:
            continue

        leg1_list = find_direct_trains(
            origin, hub, ref_min, day_type=day_type, service_pref=service_pref, limit=3, max_wait_min=180
        )
        for leg1 in leg1_list:
            # Skip if Leg 1 itself already goes directly to dest
            if dest in TRAIN_STOPS[(leg1["train_no"], leg1["direction"])]:
                leg1_dest = TRAIN_STOPS[(leg1["train_no"], leg1["direction"])][dest]
                if int(leg1["o_row"]["stop_seq"]) < int(leg1_dest["stop_seq"]):
                    continue

            leg2_search_start = (leg1["arrival_min"] + 4) % 1440
            leg2_list = find_direct_trains(
                hub, dest, leg2_search_start, day_type=day_type, service_pref="all", limit=1, max_wait_min=25
            )
            if not leg2_list:
                continue

            leg2 = leg2_list[0]
            transfer_wait = 4 + leg2["wait_min"]
            total_duration = leg1["duration_min"] + transfer_wait + leg2["duration_min"]

            options.append({
                "train_no": leg1["train_no"],
                "train_code": f"{leg1['train_code']} -> {leg2['train_code']}",
                "corridor": f"{leg1['corridor']} + {leg2['corridor']}",
                "direction": leg1["direction"],
                "origin_station": origin,
                "dest_station": dest,
                "departure_time": leg1["departure_time"],
                "arrival_time": leg2["arrival_time"],
                "departure_min": leg1["departure_min"],
                "arrival_min": leg2["arrival_min"],
                "wait_min": leg1["wait_min"],
                "duration_min": total_duration,
                "stops_count": leg1["stops_count"] + leg2["stops_count"],
                "is_ac": leg1["is_ac"] and leg2["is_ac"],
                "is_ladies_special": leg1["is_ladies_special"],
                "headway_min": leg1["headway_min"],
                "is_transfer": True,
                "transfer_summary": (
                    f"Change at {hub} ({transfer_wait} min transfer): "
                    f"#{leg1['train_no']} ({leg1['departure_time']}->{leg1['arrival_time']}) "
                    f"then #{leg2['train_no']} ({leg2['departure_time']}->{leg2['arrival_time']})"
                ),
                "o_row": leg1["o_row"],
            })

    seen = set()
    unique: List[dict] = []
    for opt in sorted(options, key=lambda x: (x["wait_min"] + x["duration_min"], x["duration_min"])):
        key = (opt["train_code"], opt["departure_time"], opt["arrival_time"])
        if key not in seen:
            seen.add(key)
            unique.append(opt)
    return unique[:limit]
