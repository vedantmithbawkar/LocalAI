"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  buildRecommendUrl,
  type CoachPrediction,
  type RecommendResponse,
  type RecommendedTrainOption,
  type StationItem,
} from "@/lib/mlApi";

const FALLBACK_STATIONS = [
  "Panvel",
  "Khandeshwar",
  "Mansarovar",
  "Kharghar",
  "Belapur CBD",
  "Seawood Darave",
  "Nerul",
  "Juinagar",
  "Sanpada",
  "Vashi",
  "Mankhurd",
  "Govandi",
  "Chembur",
  "Tilaknagar",
  "Kurla",
  "Chunabhatti",
  "GTB Nagar",
  "Vadala Road",
  "King's Circle",
  "Mahim Jn",
  "Bandra",
  "Andheri",
  "Goregaon",
  "Sewri",
  "Cotton Green",
  "Reay Road",
  "Dockyard Road",
  "Sandhurst Road",
  "Masjid",
  "Mumbai CSMT",
  "Bamandongri",
  "Kharkopar",
  "Uran",
];

const FALLBACK_COACHES: CoachPrediction[] = [
  { id: "C1", type: "Ladies", pct: 72, level: "moderate", seat: "Medium", seat_probability: 0.45, trend: "Rising", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C2", type: "General", pct: 88, level: "high", seat: "Low", seat_probability: 0.14, trend: "Peak", is_fob_aligned: true, source: "ml_predicted" },
  { id: "C3", type: "First Class", pct: 54, level: "moderate", seat: "Medium", seat_probability: 0.52, trend: "Stable", is_fob_aligned: false, source: "ml_predicted" },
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

function getCoachClasses(level: string, selected: boolean) {
  const ring = selected ? " ring-2 ring-light-primary ring-offset-1" : "";
  if (level === "low")
    return `bg-crowd-low-surface text-crowd-low-text border-crowd-low${ring}`;
  if (level === "moderate")
    return `bg-crowd-moderate-surface text-crowd-moderate-text border-crowd-moderate${ring}`;
  return `bg-crowd-high-surface text-crowd-high-text border-crowd-high${ring}`;
}

function formatIstNow() {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(now);
  const timePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
  return `${datePart} · ${timePart} IST`;
}

function formatCardFare(isAc: boolean) {
  return isAc ? "₹95 (AC)" : "₹15 (II) · ₹85 (I)";
}

function getCrowdSummaryText(pct: number) {
  if (pct < 48) return { label: "Low Crowd", dot: "bg-crowd-low", pill: "bg-crowd-low-surface text-crowd-low-text" };
  if (pct < 75) return { label: "Moderate Crowd", dot: "bg-crowd-moderate", pill: "bg-crowd-moderate-surface text-crowd-moderate-text" };
  return { label: "High Crowd", dot: "bg-crowd-high", pill: "bg-crowd-high-surface text-crowd-high-text" };
}

export function DashboardClient() {
  const [lineChoice, setLineChoice] = useState<"harbour" | "central" | "western">("harbour");
  const [stations, setStations] = useState<string[]>(FALLBACK_STATIONS);
  const [origin, setOrigin] = useState("Vashi");
  const [dest, setDest] = useState("Mumbai CSMT");
  const [routeLabel, setRouteLabel] = useState("Vashi to Mumbai CSMT");
  const [pref, setPref] = useState<"all" | "non_ac" | "ac">("all");
  const [customTime, setCustomTime] = useState("");
  const [istLabel, setIstLabel] = useState("Live IST Schedule");

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [recData, setRecData] = useState<RecommendResponse | null>(null);
  const [selectedCoachId, setSelectedCoachId] = useState("C5");
  const [haltModalOpen, setHaltModalOpen] = useState(false);

  // Live IST clock
  useEffect(() => {
    const tick = () => setIstLabel(formatIstNow());
    const initTimer = setTimeout(tick, 0);
    const id = setInterval(tick, 30000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(id);
    };
  }, []);

  // Load Harbour + Uran stations from FastAPI via Next.js /api/stations
  useEffect(() => {
    let active = true;
    fetch("/api/stations")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stations?: StationItem[] } | null) => {
        if (!active || !data?.stations?.length) return;
        setStations(data.stations.map((s) => s.canonical_name));
      })
      .catch(() => {
        // Keep fallback station list if ML server is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchRecommendation = useCallback(
    async (o: string, d: string, servicePref: "all" | "non_ac" | "ac", timeStr: string) => {
      setLoading(true);
      setApiError(null);
      try {
        const url = buildRecommendUrl({
          origin: o,
          dest: d,
          service_pref: servicePref,
          time: timeStr,
        });
        const res = await fetch(url);
        const body = await res.json();
        if (!res.ok) {
          setApiError(body?.detail ?? `Backend error (${res.status})`);
          setRecData(null);
        } else {
          const parsed = body as RecommendResponse;
          setRecData(parsed);
          setSelectedCoachId(parsed.recommended_journey.best_coach.id);
          setRouteLabel(`${parsed.origin} to ${parsed.dest}`);
        }
      } catch {
        setApiError(
          "Could not reach /api/recommend. Ensure Next.js and FastAPI (port 8000) are running."
        );
        setRecData(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Initial fetch on load (async continuation avoids synchronous setState in effect)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(
          buildRecommendUrl({ origin: "Vashi", dest: "Mumbai CSMT" })
        );
        const body = await res.json();
        if (!active) return;
        if (!res.ok) {
          setApiError(body?.detail ?? `Backend error (${res.status})`);
          setRecData(null);
        } else {
          const parsed = body as RecommendResponse;
          setRecData(parsed);
          setSelectedCoachId(parsed.recommended_journey.best_coach.id);
          setRouteLabel(`${parsed.origin} to ${parsed.dest}`);
        }
      } catch {
        if (active) {
          setApiError(
            "Could not reach /api/recommend. Ensure Next.js and FastAPI (port 8000) are running."
          );
          setRecData(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleSwap() {
    const nextOrigin = dest;
    const nextDest = origin;
    setOrigin(nextOrigin);
    setDest(nextDest);
    setRouteLabel(`${nextOrigin} to ${nextDest}`);
    fetchRecommendation(nextOrigin, nextDest, pref, customTime);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setRouteLabel(`${origin} to ${dest}`);
    fetchRecommendation(origin, dest, pref, customTime);
  }

  const rec = recData?.recommended_journey;
  const coaches = rec?.coaches ?? FALLBACK_COACHES;
  const selectedCoach = coaches.find((c) => c.id === selectedCoachId) ?? coaches[4];
  const allTrainCards: RecommendedTrainOption[] = rec
    ? [rec, ...(recData?.alternatives ?? [])].slice(0, 3)
    : [];

  return (
    <AppShell
      feedLabel={rec ? "Harbour ML Live" : "ML Offline (Fallback UI)"}
      headerRight={
        <button
          id="halt-alert-trigger"
          type="button"
          aria-label="View train halt alert"
          onClick={() => setHaltModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-warning-surface text-warning-text hover:opacity-90 transition-opacity duration-state-change"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            notifications_active
          </span>
          <span
            data-design-text-token="label-sm"
            className="font-label text-label-sm"
          >
            Halt Alert (1)
          </span>
        </button>
      }
    >
      {/* Dashboard Main Workspace */}
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Greeting & Date/Time Row */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              Welcome back, Aarav
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              {istLabel} ·{" "}
              {lineChoice === "harbour"
                ? "Harbour & Port (Uran) Corridor"
                : `${lineChoice === "central" ? "Central" : "Western"} Line (Preview → Live Harbour ML)`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
              {(["harbour", "central", "western"] as const).map((ln) => (
                <button
                  key={ln}
                  type="button"
                  onClick={() => setLineChoice(ln)}
                  className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm capitalize transition-colors duration-state-change ${
                    lineChoice === ln
                      ? "bg-light-primary text-light-on-primary"
                      : "text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {ln}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">
              <span
                className="material-symbols-outlined text-[16px] text-light-primary"
                aria-hidden="true"
              >
                location_on
              </span>
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md"
              >
                {origin} → {dest}
              </span>
            </span>
          </div>
        </section>

        {/* Line scope notice when Central or Western is selected */}
        {lineChoice !== "harbour" && (
          <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-secondary-container">
              <strong className="font-semibold capitalize">{lineChoice} Line</strong>{" "}
              timetable integration is upcoming. All live recommendations below are powered by the{" "}
              <strong>Harbour &amp; Uran ML engine</strong>.
            </span>
            <button
              type="button"
              onClick={() => setLineChoice("harbour")}
              className="px-gutter-sm py-gutter-xs rounded-md bg-light-primary text-light-on-primary font-label text-label-sm shrink-0"
            >
              Switch to Harbour
            </button>
          </section>
        )}

        {/* API Status / Error Banner */}
        {apiError && (
          <section
            role="alert"
            className="bg-light-error-container border border-light-error/30 rounded-lg p-gutter-md flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
          >
            <div className="flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[22px] text-light-error shrink-0 mt-0.5"
                aria-hidden="true"
              >
                error
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-error-container">
                  Live ML API Notice
                </span>
                <p className="font-body text-body-sm text-light-on-error-container">
                  {apiError}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCustomTime("09:00");
                  fetchRecommendation(origin, dest, pref, "09:00");
                }}
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-error border border-light-error/30 font-label text-label-md"
              >
                Try 09:00 AM
              </button>
              <button
                type="button"
                onClick={() => fetchRecommendation(origin, dest, pref, customTime)}
                className="px-gutter-md py-gutter-sm rounded-md bg-light-error text-light-on-error font-label text-label-md"
              >
                Retry
              </button>
            </div>
          </section>
        )}

        {/* Quick Journey Search Card */}
        <section
          aria-label="Quick journey search"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm"
        >
          <form
            id="journey-search-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"
          >
            <div className="md:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="origin-station"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Current Station
              </label>
              <select
                id="origin-station"
                value={origin}
                onChange={(e) => {
                  const nextOrigin = e.target.value;
                  setOrigin(nextOrigin);
                  if (nextOrigin !== dest) {
                    setRouteLabel(`${nextOrigin} to ${dest}`);
                    fetchRecommendation(nextOrigin, dest, pref, customTime);
                  }
                }}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                {stations.map((st) => (
                  <option key={`o-${st}`} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 flex items-center justify-center">
              <button
                id="swap-stations-btn"
                data-component-id="button-icon"
                data-component-type="button"
                data-component-variant="icon"
                type="button"
                aria-label="Swap stations"
                onClick={handleSwap}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  swap_vert
                </span>
              </button>
            </div>

            <div className="md:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="dest-station"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Destination
              </label>
              <select
                id="dest-station"
                value={dest}
                onChange={(e) => {
                  const nextDest = e.target.value;
                  setDest(nextDest);
                  if (origin !== nextDest) {
                    setRouteLabel(`${origin} to ${nextDest}`);
                    fetchRecommendation(origin, nextDest, pref, customTime);
                  }
                }}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                {stations.map((st) => (
                  <option key={`d-${st}`} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="search-time"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Time (blank = Now)
              </label>
              <input
                id="search-time"
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Service Filter
              </span>
              <div className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low border border-light-outline-variant">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "non_ac", label: "Std" },
                    { key: "ac", label: "AC" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    data-pref={p.key}
                    onClick={() => setPref(p.key)}
                    className={`pref-btn px-gutter-xs py-gutter-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                      pref === p.key
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <button
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-state-change disabled:opacity-60"
              >
                <span
                  data-design-text-token="label-lg"
                  className="font-label text-label-lg"
                >
                  {loading ? "Scoring..." : "Find Trains"}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* Primary Grid: Recommended Journey + Live Movement Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Recommended Journey Card (7 cols) */}
          <article
            data-component-id="card-action"
            data-component-type="card"
            data-component-variant="action"
            className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                      <span
                        className="material-symbols-outlined text-[14px]"
                        aria-hidden="true"
                      >
                        auto_awesome
                      </span>
                      <span
                        data-design-text-token="label-sm"
                        className="font-label text-label-sm"
                      >
                        AI Recommended Journey
                      </span>
                    </span>
                    <span
                      data-design-text-token="mono-md"
                      className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                    >
                      #{rec ? rec.train_code : "98042"} ·{" "}
                      {rec ? rec.corridor.replace("_", " ").toUpperCase() : "HARBOUR"}
                    </span>
                  </div>
                  <h2
                    id="rec-route-title"
                    data-design-text-token="headline-lg"
                    className="font-headline text-headline-lg text-light-on-surface"
                  >
                    {rec
                      ? `${rec.departure_time} ${rec.is_ac ? "AC " : ""}Local (${origin} → ${dest})`
                      : "Waiting for Harbour ML Prediction..."}
                  </h2>
                </div>
                <div className="flex flex-col items-end">
                  <span
                    data-design-text-token="headline-sm"
                    className="font-headline text-headline-sm text-light-primary tabular-nums"
                  >
                    {rec ? `${rec.duration_min} min` : "-- min"}
                  </span>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
                  >
                    Est. Fare {rec ? formatCardFare(rec.is_ac) : "₹15 (II) · ₹85 (I)"}
                  </span>
                </div>
              </header>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Departure
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    {rec ? rec.departure_time : "--:--"}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Arrival at {dest}
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    {rec ? rec.arrival_time : "--:--"}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Wait / Headway
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    {rec ? `${rec.wait_min}m · ${Math.round(rec.headway_min)}m` : "--"}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Best Coach
                  </span>
                  <span className="inline-flex items-center gap-gutter-xs">
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-crowd-low"
                      aria-hidden="true"
                    />
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-crowd-low-text tabular-nums"
                    >
                      {rec
                        ? `${rec.best_coach.id} (${rec.best_coach.pct}%)`
                        : "C5 (38%)"}
                    </span>
                  </span>
                </div>
              </div>

              <p
                data-design-text-token="body-md"
                className="font-body text-body-md text-light-on-surface-variant text-pretty"
              >
                <strong className="font-semibold text-light-on-surface">
                  Why this train:
                </strong>{" "}
                {rec
                  ? rec.why_this_train
                  : "Start the FastAPI server (port 8000) to get real LightGBM coach predictions."}
              </p>
            </div>

            <footer className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                {rec
                  ? `Ref IST: ${recData?.reference_time_ist} · Stops: ${rec.stops_count} · Delay: ${rec.delay_min === 0 ? "On time" : `+${rec.delay_min} min`}`
                  : "Status: Offline fallback preview"}
              </span>
              <div className="flex items-center gap-gutter-sm">
                <Link
                  href="/door-detector"
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  <span
                    data-design-text-token="label-lg"
                    className="font-label text-label-lg"
                  >
                    Platform Door Spot
                  </span>
                </Link>
                <Link
                  href={`/crowd-detector?origin=${encodeURIComponent(origin)}&dest=${encodeURIComponent(dest)}${customTime ? `&time=${encodeURIComponent(customTime)}` : ""}`}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span
                    data-design-text-token="label-lg"
                    className="font-label text-label-lg"
                  >
                    Inspect Coaches
                  </span>
                </Link>
              </div>
            </footer>
          </article>

          {/* Live Train Movement Overview (5 cols) */}
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-sm"
                  className="font-label text-label-sm text-light-primary"
                >
                  Harbour Corridor Status
                </span>
                <h2
                  data-design-text-token="headline-sm"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  {rec ? `${rec.train_no} · Towards ${dest}` : "Harbour Line Active"}
                </h2>
              </div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text tabular-nums shrink-0">
                <span
                  className="material-symbols-outlined text-[15px]"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md whitespace-nowrap"
                >
                  {rec ? `In ${rec.wait_min} min` : "Live"}
                </span>
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm py-gutter-sm">
              <div className="flex items-center justify-between">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  {origin}
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-primary"
                >
                  {rec ? `${rec.stops_count} stops · ${rec.duration_min} min` : "Harbour / Uran"}
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  {dest}
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-light-surface-container-high overflow-hidden">
                <div className="h-full w-3/5 bg-light-primary rounded-full" />
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-light-primary live-blink"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm"
                  >
                    Avg General Load: {rec ? `${rec.avg_general_crowd_pct}%` : "--"}
                  </span>
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface tabular-nums"
                >
                  {rec ? `ETA ${rec.arrival_time}` : "--:--"}
                </span>
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary"
                  aria-hidden="true"
                >
                  map
                </span>
                <div className="flex flex-col">
                  <span
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Harbour &amp; Uran Schedule
                  </span>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    503 trains · CSMT–Panvel–Goregaon &amp; Uran
                  </span>
                </div>
              </div>
              <Link
                href="/railway-map"
                className="inline-flex items-center justify-center shrink-0 px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface transition-colors duration-state-change"
              >
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md whitespace-nowrap"
                >
                  Map
                </span>
              </Link>
            </div>
          </article>
        </section>

        {/* Next Available Trains Comparison */}
        <section
          aria-label="Next available trains comparison"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                Next Available Harbour Trains
              </h2>
              <p
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Comparing departure, travel time, and ML-predicted crowd from{" "}
                <span
                  id="comp-route-label"
                  className="font-semibold text-light-on-surface"
                >
                  {routeLabel}
                </span>
              </p>
            </div>
            <Link
              href={`/smart-selection?origin=${encodeURIComponent(origin)}&dest=${encodeURIComponent(dest)}${customTime ? `&time=${encodeURIComponent(customTime)}` : ""}`}
              className="inline-flex items-center gap-gutter-xs text-light-primary hover:underline shrink-0"
            >
              <span
                data-design-text-token="label-lg"
                className="font-label text-label-lg"
              >
                Full Smart Comparison
              </span>
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {allTrainCards.length === 0 ? (
              <div className="md:col-span-3 p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                {loading
                  ? "Loading live Harbour timetable from FastAPI..."
                  : "No direct trains returned for this query."}
              </div>
            ) : (
              allTrainCards.map((opt, idx) => {
                const crowdMeta = getCrowdSummaryText(opt.avg_general_crowd_pct);
                const isBest = idx === 0;
                return (
                  <div
                    key={`${opt.train_code}-${opt.departure_time}-${opt.arrival_time}-${idx}`}
                    className={`train-option-card p-gutter-md rounded-md flex flex-col justify-between gap-gutter-sm ${
                      isBest
                        ? "bg-light-surface-container-low border-2 border-light-primary"
                        : "bg-light-surface-container-lowest border border-light-outline-variant"
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full ${
                            isBest
                              ? "bg-light-primary/10 text-light-primary"
                              : opt.is_ac
                              ? "bg-crowd-low-surface text-crowd-low-text"
                              : "bg-light-secondary-container text-light-on-secondary-container"
                          }`}
                        >
                          <span
                            data-design-text-token="label-sm"
                            className="font-label text-label-sm"
                          >
                            {isBest
                              ? opt.is_ac
                                ? "AC · Recommended"
                                : "Best Overall"
                              : opt.is_ac
                              ? "AC Local"
                              : `Option #${idx + 1}`}
                          </span>
                        </span>
                        <span
                          data-design-text-token="mono-md"
                          className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                        >
                          #{opt.train_no}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span
                          data-design-text-token="headline-lg"
                          className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                        >
                          {opt.departure_time}
                        </span>
                        <span
                          data-design-text-token="title-md"
                          className="font-title text-title-md text-light-primary tabular-nums"
                        >
                          {opt.duration_min} min
                        </span>
                      </div>
                      <p
                        data-design-text-token="body-sm"
                        className="font-body text-body-sm text-light-on-surface-variant"
                      >
                        {opt.is_transfer && opt.transfer_summary
                          ? opt.transfer_summary
                          : `Arrives ${opt.arrival_time} · ${opt.stops_count} stops · Best coach `}
                        {!opt.is_transfer && (
                          <strong className="text-crowd-low-text">
                            {opt.best_coach.id} ({opt.best_coach.pct}%)
                          </strong>
                        )}
                      </p>
                    </div>
                    <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${crowdMeta.pill}`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${crowdMeta.dot}`}
                          aria-hidden="true"
                        />
                        <span
                          data-design-text-token="label-sm"
                          className="font-label text-label-sm"
                        >
                          {crowdMeta.label} ({Math.round(opt.avg_general_crowd_pct)}%)
                        </span>
                      </span>
                      <span
                        data-design-text-token="label-md"
                        className="font-label text-label-md text-light-on-surface tabular-nums"
                      >
                        {opt.is_ac ? "₹95" : "₹15"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Bottom Grid: Coach-Wise Crowd Summary + Saved Daily Routes */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Coach-Wise Crowd Summary (8 cols) */}
          <article className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2
                  data-design-text-token="headline-sm"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  Coach-Wise Crowd Summary ({rec ? `${rec.departure_time} #${rec.train_no}` : "Preview"})
                </h2>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Tap any coach (C1–C12) to inspect LightGBM-predicted occupancy and seat probability at {origin}.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-gutter-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-crowd-low"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Low
                  </span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-crowd-moderate"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Moderate
                  </span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-crowd-high"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    High
                  </span>
                </span>
              </div>
            </header>

            {/* 12 Coach Grid */}
            <div
              id="coach-grid"
              className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-gutter-xs"
            >
              {coaches.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCoachId(c.id)}
                  className={`p-gutter-sm rounded-md border flex flex-col items-center justify-center gap-gutter-xs transition-transform duration-state-change hover:-translate-y-0.5 ${getCoachClasses(
                    c.level,
                    c.id === selectedCoachId
                  )}`}
                >
                  <span className="font-mono text-mono-md">{c.id}</span>
                  <span className="font-label text-label-sm tabular-nums">
                    {c.pct}%
                  </span>
                </button>
              ))}
            </div>

            {/* Selected Coach Detail Strip */}
            <div
              id="coach-detail-panel"
              className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-gutter-xs">
                <span
                  id="coach-detail-title"
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  Coach {selectedCoach.id} · {selectedCoach.type}
                  {selectedCoach.source === "ml_plus_crowdsourced" ? " (Live Crowdsourced)" : ""}
                </span>
                <span
                  id="coach-detail-desc"
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Estimated crowd: {selectedCoach.pct}% · Seat probability:{" "}
                  {selectedCoach.seat} ({Math.round(selectedCoach.seat_probability * 100)}%) · Trend:{" "}
                  {selectedCoach.trend}
                </span>
              </div>
              <Link
                href={`/crowd-detector?origin=${encodeURIComponent(origin)}&dest=${encodeURIComponent(dest)}${customTime ? `&time=${encodeURIComponent(customTime)}` : ""}`}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
              >
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md"
                >
                  Live Coach Report
                </span>
              </Link>
            </div>
          </article>

          {/* Saved Daily Routes (4 cols) */}
          <article className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2
                  data-design-text-token="headline-sm"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  Quick Harbour Routes
                </h2>
                <Link
                  href="/daily-routes"
                  className="text-light-primary hover:underline"
                >
                  <span
                    data-design-text-token="label-md"
                    className="font-label text-label-md"
                  >
                    Manage
                  </span>
                </Link>
              </header>

              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setOrigin("Vashi");
                    setDest("Mumbai CSMT");
                    fetchRecommendation("Vashi", "Mumbai CSMT", pref, customTime);
                  }}
                  className="text-left p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary flex flex-col gap-gutter-xs transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-light-on-surface"
                    >
                      Vashi → Mumbai CSMT
                    </span>
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm text-light-primary"
                    >
                      Harbour UP
                    </span>
                  </div>
                  <p
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    Click to load live Harbour UP recommendations
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOrigin("Nerul");
                    setDest("Uran");
                    fetchRecommendation("Nerul", "Uran", pref, customTime);
                  }}
                  className="text-left p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary flex flex-col gap-gutter-xs transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-light-on-surface"
                    >
                      Nerul → Uran
                    </span>
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm text-light-on-surface-variant"
                    >
                      Port Line
                    </span>
                  </div>
                  <p
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    Click to load Port / Uran line predictions
                  </p>
                </button>
              </div>
            </div>

            <Link
              href="/daily-routes"
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                add
              </span>
              <span
                data-design-text-token="label-lg"
                className="font-label text-label-lg"
              >
                Save Current Route
              </span>
            </Link>
          </article>
        </section>
      </main>

      {/* Automatic Train Halt Alert Pop-up Modal */}
      {haltModalOpen && (
        <div
          id="halt-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="halt-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-9 h-9 rounded-full bg-warning-surface text-warning-text flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    pause_circle
                  </span>
                </span>
                <div className="flex flex-col">
                  <h3
                    id="halt-modal-title"
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface"
                  >
                    Unscheduled Train Halt Alert
                  </h3>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    Harbour Corridor · {rec ? `#${rec.train_no}` : "Live Feed"}
                  </span>
                </div>
              </div>
              <button
                id="halt-modal-close"
                type="button"
                aria-label="Close alert"
                onClick={() => setHaltModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </header>

            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Active Route: {origin} → {dest}
              </span>
              <p
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Submit a delay or coach crowd report to instantly re-score upcoming Harbour trains.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <Link
                href="/disruptions"
                onClick={() => setHaltModalOpen(false)}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
              >
                Open Live Train Chat
              </Link>
              <Link
                href="/disruptions"
                onClick={() => setHaltModalOpen(false)}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                Report What&apos;s Happening
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
