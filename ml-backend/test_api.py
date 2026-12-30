"""
Verification suite for the LocalLens Harbour Line FastAPI + ML pipeline.
Tests FastAPI route handlers directly and validates ML predictions.
"""

from __future__ import annotations

import json
from app import (
    CrowdReportRequest,
    RecommendRequest,
    get_trains,
    health,
    list_stations,
    recommend_train_and_coach,
    submit_crowd_report,
)


def run_tests() -> None:
    h = health()
    print("HEALTH:", json.dumps(h, indent=2))
    assert h["status"] == "ok"
    assert h["stations_count"] >= 40
    assert h["trains_count"] >= 400

    st = list_stations()
    assert st["count"] >= 40

    # Test UP (Panvel -> CSMT) during morning peak
    up = get_trains(origin="Vashi", dest="CSMT", time_str="09:00", day_type="weekday", service_pref="all", limit=5)
    trains = up["trains"]
    assert len(trains) > 0
    print(f"Vashi -> CSMT @ 09:00 found {len(trains)} trains; first: {trains[0]['train_code']} @ {trains[0]['departure_time']}")

    # Test DOWN (CSMT -> Panvel) from attached down sample
    rec_res = recommend_train_and_coach(RecommendRequest(
        origin="CSMT",
        dest="Panvel",
        time="09:00",
        commuter_category="general",
    ))
    rec = rec_res["recommended_journey"]
    assert len(rec["coaches"]) == 12
    print(f"RECOMMENDED CSMT -> Panvel @ 09:00: {rec['train_code']} ({rec['departure_time']}->{rec['arrival_time']}), Best Coach: {rec['best_coach']['id']} ({rec['best_coach']['pct']}%)")

    # Test Uran (Port) line
    uran_res = recommend_train_and_coach(RecommendRequest(
        origin="Nerul",
        dest="Uran",
        time="08:45",
        commuter_category="general",
    ))
    uran_rec = uran_res["recommended_journey"]
    print(f"RECOMMENDED Nerul -> Uran @ 08:45: {uran_rec['train_code']} ({uran_rec['departure_time']}->{uran_rec['arrival_time']}), Best Coach: {uran_rec['best_coach']['id']} ({uran_rec['best_coach']['pct']}%)")

    # Test crowdsourced report blending
    rep = submit_crowd_report(CrowdReportRequest(
        train_no=rec["train_no"],
        station="Mumbai CSMT",
        coach_id="C5",
        occupancy_pct=88.0,
    ))
    assert rep["status"] == "recorded"

    rec2 = recommend_train_and_coach(RecommendRequest(
        origin="CSMT",
        dest="Panvel",
        time="09:00",
        commuter_category="general",
    ))["recommended_journey"]
    if rec2["train_no"] == rec["train_no"]:
        c5 = next(c for c in rec2["coaches"] if c["id"] == "C5")
        print("C5 after live crowd report (88%):", c5)
        assert c5["source"] == "ml_plus_crowdsourced"

    print("ALL FASTAPI HANDLER + ML TESTS PASSED!")


if __name__ == "__main__":
    run_tests()
