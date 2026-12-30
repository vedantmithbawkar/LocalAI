"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import type { CoachPrediction, RecommendResponse, StationItem } from "@/lib/mlApi";

const FALLBACK_COACHES: CoachPrediction[] = [
  { id: "C1", type: "Ladies", pct: 72, level: "moderate", seat: "Medium", seat_probability: 0.44, trend: "Rising", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C2", type: "General", pct: 88, level: "high", seat: "Low", seat_probability: 0.12, trend: "Peak", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C3", type: "First Class", pct: 54, level: "moderate", seat: "Medium", seat_probability: 0.58, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
  { id: "C4", type: "General", pct: 82, level: "high", seat: "Low", seat_probability: 0.18, trend: "Rising", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C5", type: "General", pct: 38, level: "low", seat: "High", seat_probability: 0.74, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
  { id: "C6", type: "General", pct: 61, level: "moderate", seat: "Medium", seat_probability: 0.48, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
  { id: "C7", type: "General", pct: 84, level: "high", seat: "Low", seat_probability: 0.15, trend: "Peak", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C8", type: "Divyang / Sr.", pct: 29, level: "low", seat: "High", seat_probability: 0.84, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
  { id: "C9", type: "General", pct: 79, level: "high", seat: "Low", seat_probability: 0.22, trend: "Rising", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C10", type: "First Class", pct: 48, level: "moderate", seat: "Medium", seat_probability: 0.62, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
  { id: "C11", type: "General", pct: 35, level: "low", seat: "High", seat_probability: 0.78, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
  { id: "C12", type: "Ladies", pct: 65, level: "moderate", seat: "Medium", seat_probability: 0.46, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
];

export default function CoachCrowdDetectorPage() {
  const [stations, setStations] = useState<string[]>([
    "Vashi",
    "Nerul",
    "Belapur CBD",
    "Panvel",
    "Kurla",
    "Vadala Road",
    "Mumbai CSMT",
    "Uran",
  ]);
  const [origin, setOrigin] = useState("Vashi");
  const [dest, setDest] = useState("Mumbai CSMT");
  const [time, setTime] = useState("");
  const [recData, setRecData] = useState<RecommendResponse | null>(null);
  const [selectedId, setSelectedId] = useState("C5");
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/stations")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { stations?: StationItem[] } | null) => {
        if (d?.stations?.length) {
          setStations(d.stations.map((s) => s.canonical_name));
        }
      })
      .catch(() => {});
  }, []);

  const loadCoaches = useCallback(async (o: string, d: string, t: string) => {
    setError(null);
    try {
      const payload: Record<string, unknown> = {
        origin: o,
        dest: d,
        day_type: "weekday",
        service_pref: "all",
        commuter_category: "general",
      };
      if (t.trim()) payload.time = t.trim();
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body?.detail ?? `Error ${res.status}`);
      } else {
        const parsed = body as RecommendResponse;
        setRecData(parsed);
        setSelectedId(parsed.recommended_journey.best_coach.id);
      }
    } catch {
      setError("Could not reach /api/recommend.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const o = params.get("origin") || "Vashi";
    const d = params.get("dest") || "Mumbai CSMT";
    const t = params.get("time") || "";

    (async () => {
      try {
        const payload: Record<string, unknown> = {
          origin: o,
          dest: d,
          day_type: "weekday",
          service_pref: "all",
          commuter_category: "general",
        };
        if (t.trim()) payload.time = t.trim();
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const body = await res.json();
        if (!active) return;
        setOrigin(o);
        setDest(d);
        setTime(t);
        if (!res.ok) {
          setError(body?.detail ?? `Error ${res.status}`);
        } else {
          const parsed = body as RecommendResponse;
          setRecData(parsed);
          setSelectedId(parsed.recommended_journey.best_coach.id);
        }
      } catch {
        if (active) setError("Could not reach /api/recommend.");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function sendCrowdReport(occupancyPct: number) {
    if (!recData) return;
    setReportFeedback(null);
    const trainNo = recData.recommended_journey.train_no;
    try {
      const res = await fetch("/api/crowd-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          train_no: trainNo,
          station: recData.origin,
          coach_id: selectedId,
          occupancy_pct: occupancyPct,
        }),
      });
      if (res.ok) {
        setReportFeedback(`Reported ${selectedId} at ${occupancyPct}% — blending with ML...`);
        await loadCoaches(origin, dest, time);
      }
    } catch {
      setReportFeedback("Failed to submit live crowd report.");
    }
  }

  const coaches = recData?.recommended_journey.coaches ?? FALLBACK_COACHES;
  const selected = coaches.find((c) => c.id === selectedId) ?? coaches[4];
  const bestGeneral =
    coaches
      .filter((c) => c.type === "General")
      .sort((a, b) => a.pct - b.pct)[0] ?? selected;
  const bestDivyang = coaches.find((c) => c.type.startsWith("Divyang")) ?? coaches[7];

  function chipClasses(level: string, isSelected: boolean) {
    const ring = isSelected ? " ring-2 ring-light-primary ring-offset-2" : "";
    if (level === "low")
      return `bg-crowd-low-surface text-crowd-low-text border-crowd-low${ring}`;
    if (level === "moderate")
      return `bg-crowd-moderate-surface text-crowd-moderate-text border-crowd-moderate${ring}`;
    return `bg-crowd-high-surface text-crowd-high-text border-crowd-high${ring}`;
  }

  function badgeClasses(level: string) {
    if (level === "low") return "bg-crowd-low-surface text-crowd-low-text";
    if (level === "moderate")
      return "bg-crowd-moderate-surface text-crowd-moderate-text";
    return "bg-crowd-high-surface text-crowd-high-text";
  }

  function pctTextClass(level: string) {
    if (level === "low") return "text-crowd-low-text";
    if (level === "moderate") return "text-crowd-moderate-text";
    return "text-crowd-high-text";
  }

  return (
    <AppShell feedLabel={recData ? "Harbour ML Live" : "ML Offline"}>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              Coach-Wise Crowd Detector
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              {recData
                ? `${recData.recommended_journey.departure_time} #${recData.recommended_journey.train_code} (${recData.origin} → ${recData.dest}) · Click any coach (C1–C12)`
                : "Select a Harbour or Uran route to inspect ML coach occupancy (C1–C12)."}
            </p>
          </div>
          <div className="px-gutter-md py-gutter-sm rounded-md bg-crowd-low-surface text-crowd-low-text border border-crowd-low flex items-center gap-gutter-sm shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md"
            >
              Least Crowded General: Coach {bestGeneral.id} ({bestGeneral.pct}%)
            </span>
          </div>
        </section>

        {/* Quick Route Selector */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="cd-origin" className="font-label text-label-sm">
              Boarding Station
            </label>
            <select
              id="cd-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            >
              {stations.map((s) => (
                <option key={`cd-o-${s}`} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="cd-dest" className="font-label text-label-sm">
              Destination
            </label>
            <select
              id="cd-dest"
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              className="px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            >
              {stations.map((s) => (
                <option key={`cd-d-${s}`} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="cd-time" className="font-label text-label-sm">
              Time (blank = Live IST)
            </label>
            <input
              id="cd-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
            />
          </div>
          <button
            type="button"
            onClick={() => loadCoaches(origin, dest, time)}
            className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            Update Coach Predictions
          </button>
        </section>

        {error && (
          <section className="bg-light-error-container border border-light-error/30 rounded-lg p-gutter-md font-body text-body-sm text-light-on-error-container">
            {error}
          </section>
        )}

        {/* Full 12-Coach Visual Train Diagram */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                12-Coach Formation (Towards {dest} →)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-crowd-low" />
                <span data-design-text-token="label-sm" className="font-label text-label-sm">
                  Low (&lt;48%)
                </span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-crowd-moderate" />
                <span data-design-text-token="label-sm" className="font-label text-label-sm">
                  Moderate (48–74%)
                </span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-crowd-high" />
                <span data-design-text-token="label-sm" className="font-label text-label-sm">
                  High (75%+)
                </span>
              </span>
            </div>
          </header>

          <div
            id="full-coach-strip"
            className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-gutter-sm"
          >
            {coaches.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`p-gutter-sm rounded-md border flex flex-col items-center justify-center gap-gutter-xs transition-transform duration-state-change hover:-translate-y-0.5 ${chipClasses(
                  c.level,
                  c.id === selectedId
                )}`}
              >
                <span className="font-mono text-mono-md">{c.id}</span>
                <span className="font-label text-label-sm tabular-nums">
                  {c.pct}%
                </span>
              </button>
            ))}
          </div>

          <p
            data-design-text-token="body-sm"
            className="font-body text-body-sm text-light-on-surface-variant"
          >
            Predictions come from LightGBM trained on Harbour/Uran timetables, headway gaps, station passenger load, and FOB alignment—blended with live commuter check-ins.
          </p>
        </section>

        {/* Selected Coach Detailed Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <article className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  id="cd-badge"
                  className={`inline-flex items-center self-start px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${badgeClasses(
                    selected.level
                  )}`}
                >
                  {selected.level === "low"
                    ? "Low Crowd · Recommended"
                    : selected.level === "moderate"
                    ? "Moderate Crowd"
                    : "High Crowd"}
                </span>
                <h2
                  id="cd-title"
                  data-design-text-token="headline-lg"
                  className="font-headline text-headline-lg text-light-on-surface"
                >
                  Coach {selected.id} · {selected.type}
                </h2>
              </div>
              <span
                id="cd-pct"
                data-design-text-token="display-lg"
                className={`font-display text-display-lg tabular-nums ${pctTextClass(
                  selected.level
                )}`}
              >
                {selected.pct}%
              </span>
            </header>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Est. Passengers
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  ~{Math.round((selected.pct / 100) * 180)} pax
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Seat Probability
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {selected.seat} ({Math.round(selected.seat_probability * 100)}%)
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Crowd Trend
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {selected.trend}
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Data Source
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {selected.source === "ml_plus_crowdsourced" ? "ML + Live" : "LightGBM"}
                </span>
              </div>
            </div>

            {/* Live Crowdsourced Report Buttons */}
            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  Are you on {selected.id} right now? Submit a 1-tap live crowd check-in:
                </span>
                {reportFeedback && (
                  <span className="font-label text-label-sm text-crowd-low-text">
                    {reportFeedback}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                <button
                  type="button"
                  disabled={!recData}
                  onClick={() => sendCrowdReport(25)}
                  className="px-gutter-md py-gutter-xs rounded-md bg-crowd-low-surface text-crowd-low-text border border-crowd-low font-label text-label-sm hover:opacity-90 disabled:opacity-50"
                >
                  Empty / Seats Available (25%)
                </button>
                <button
                  type="button"
                  disabled={!recData}
                  onClick={() => sendCrowdReport(58)}
                  className="px-gutter-md py-gutter-xs rounded-md bg-crowd-moderate-surface text-crowd-moderate-text border border-crowd-moderate font-label text-label-sm hover:opacity-90 disabled:opacity-50"
                >
                  Moderate Standing (58%)
                </button>
                <button
                  type="button"
                  disabled={!recData}
                  onClick={() => sendCrowdReport(88)}
                  className="px-gutter-md py-gutter-xs rounded-md bg-crowd-high-surface text-crowd-high-text border border-crowd-high font-label text-label-sm hover:opacity-90 disabled:opacity-50"
                >
                  Packed / Rush (88%)
                </button>
              </div>
            </div>
          </article>

          <article className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <h2
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Quick Coach Picks
              </h2>
              <div className="p-gutter-md rounded-md bg-crowd-low-surface text-crowd-low-text flex flex-col gap-gutter-xs">
                <span data-design-text-token="label-md" className="font-label text-label-md">
                  Best General Coach: {bestGeneral.id} ({bestGeneral.pct}%)
                </span>
                <span data-design-text-token="body-sm" className="font-body text-body-sm">
                  {bestGeneral.is_fob_aligned
                    ? "Near FOB exit; still lowest general occupancy right now."
                    : "Offset from heavy FOB staircases for calmer boarding."}
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-crowd-low-surface text-crowd-low-text flex flex-col gap-gutter-xs">
                <span data-design-text-token="label-md" className="font-label text-label-md">
                  Best Divyang / Sr.: {bestDivyang.id} ({bestDivyang.pct}%)
                </span>
                <span data-design-text-token="body-sm" className="font-body text-body-sm">
                  Low occupancy with step-free platform access.
                </span>
              </div>
            </div>
            <Link
              href="/door-detector"
              className="w-full inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              Find Platform Door Spot
            </Link>
          </article>
        </section>
      </main>
    </AppShell>
  );
}
