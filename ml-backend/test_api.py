"""
Verification suite for calibrated crowd levels, Trans-Harbour (Thane -> Nerul),
and 1-transfer routing (Thane -> Kharghar / Uran).
"""

from __future__ import annotations

import json
from app import (
    CrowdReportRequest,
    RecommendRequest,
    get_trains,
    health,
    list_stations,
    recommend_get,
    recommend_post as recommend_train_and_coach,
    submit_crowd_report,
)


def run_tests() -> None:
    h = health()
    print("HEALTH:", json.dumps(h, indent=2))
    assert h["status"] == "ok"
    assert h["stations_count"] >= 45

    st = list_stations()
    assert st["count"] >= 45

    # 1. Thane -> Nerul direct (previously failed!)
    tn = get_trains(origin="Thane", dest="Nerul", time_str="09:00", day_type="weekday", service_pref="all", limit=5)
    assert len(tn["trains"]) > 0, "Expected direct Thane -> Nerul trains!"
    print(f"Thane -> Nerul @ 09:00: {len(tn['trains'])} trains, first={tn['trains'][0]['train_code']} @ {tn['trains'][0]['departure_time']}")

    # 2. Thane -> Kharghar (direct + 1-transfer via Nerul)
    tk = recommend_train_and_coach(RecommendRequest(origin="Thane", dest="Kharghar", time="09:05"))
    print("Thane -> Kharghar @ 09:05:", tk["recommended_journey"]["train_code"], tk["recommended_journey"]["departure_time"])
    has_transfer_alt = any(a["is_transfer"] for a in [tk["recommended_journey"], *tk["alternatives"]])
    print("Thane -> Kharghar includes transfer option:", has_transfer_alt)

    # 3. Thane -> Uran (requires 1-transfer at Nerul/Belapur!)
    tu = recommend_train_and_coach(RecommendRequest(origin="Thane", dest="Uran", time="09:05"))
    assert tu["recommended_journey"]["is_transfer"] is True
    print("Thane -> Uran @ 09:05:", tu["recommended_journey"]["transfer_summary"])

    # 4. Calibrated First Class crowd checks (Panvel -> Vadala Road):
    # Before 7:44 AM -> moderate 50-70%
    fc_early = recommend_train_and_coach(RecommendRequest(
        origin="Panvel", dest="Vadala Road", time="07:00", commuter_category="first_class"
    ))["recommended_journey"]
    print(f"FC Panvel -> Vadala @ 07:00: {fc_early['best_coach']['id']} = {fc_early['best_coach']['pct']}%")
    assert 45 <= fc_early["best_coach"]["pct"] <= 75

    # After 7:44 AM (e.g., 08:15) -> full ~80-95%
    fc_peak = recommend_train_and_coach(RecommendRequest(
        origin="Panvel", dest="Vadala Road", time="08:15", commuter_category="first_class"
    ))["recommended_journey"]
    print(f"FC Panvel -> Vadala @ 08:15: {fc_peak['best_coach']['id']} = {fc_peak['best_coach']['pct']}%")
    assert fc_peak["best_coach"]["pct"] >= 78

    # After 9:00 AM (10:23 Nerul -> Vadala Road) -> General busy (>65%), Mankhurd > Kurla drop!
    nerul_1023 = recommend_train_and_coach(RecommendRequest(
        origin="Nerul", dest="Vadala Road", time="10:23", commuter_category="general"
    ))["recommended_journey"]
    mankhurd_1045 = recommend_train_and_coach(RecommendRequest(
        origin="Mankhurd", dest="Mumbai CSMT", time="10:45", commuter_category="general"
    ))["recommended_journey"]
    kurla_1055 = recommend_train_and_coach(RecommendRequest(
        origin="Kurla", dest="Mumbai CSMT", time="10:55", commuter_category="general"
    ))["recommended_journey"]
    print(
        f"10:23 Nerul avg={nerul_1023['avg_general_crowd_pct']}% | "
        f"10:45 Mankhurd avg={mankhurd_1045['avg_general_crowd_pct']}% | "
        f"10:55 Kurla avg={kurla_1055['avg_general_crowd_pct']}%"
    )
    assert nerul_1023["avg_general_crowd_pct"] >= 65.0
    assert mankhurd_1045["avg_general_crowd_pct"] > kurla_1055["avg_general_crowd_pct"]

    # 5. Live crowd check-in test
    rep = submit_crowd_report(CrowdReportRequest(
        train_no=nerul_1023["train_no"],
        station="Nerul",
        coach_id="C5",
        occupancy_pct=92.0,
    ))
    assert rep["status"] == "recorded"

    print("ALL CALIBRATION + THANE-NERUL + TRANSFER TESTS PASSED!")


if __name__ == "__main__":
    run_tests()
