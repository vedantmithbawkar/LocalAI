"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import type {
  RecommendResponse,
  RecommendedTrainOption,
  StationItem,
} from "@/lib/mlApi";

const DEFAULT_STATIONS = [
  "Panvel",
  "Kharghar",
  "Belapur CBD",
  "Seawood Darave",
  "Nerul",
  "Juinagar",
  "Sanpada",
  "Vashi",
  "Mankhurd",
  "Chembur",
  "Kurla",
  "Vadala Road",
  "Bandra",
  "Andheri",
  "Goregaon",
  "Mumbai CSMT",
  "Bamandongri",
  "Kharkopar",
  "Uran",
];

export default function SmartTrainSelectionPage() {
  const [lineChoice, setLineChoice] = useState<"harbour" | "central" | "western">("harbour");
  const [stations, setStations] = useState<string[]>(DEFAULT_STATIONS);
  const [source, setSource] = useState("Vashi");
  const [dest, setDest] = useState("Mumbai CSMT");
  const [time, setTime] = useState("");
  const [pref, setPref] = useState<"all" | "non_ac" | "ac">("all");
  const [category, setCategory] = useState<"general" | "ladies" | "first_class" | "divyang">("general");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendResponse | null>(null);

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

  const runRecommend = useCallback(
    async (
      o: string,
      d: string,
      t: string,
      p: "all" | "non_ac" | "ac",
      cat: "general" | "ladies" | "first_class" | "divyang"
    ) => {
      setLoading(true);
      setError(null);
      try {
        const payload: Record<string, unknown> = {
          origin: o,
          dest: d,
          service_pref: p,
          commuter_category: cat,
          day_type: "weekday",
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
          setResult(null);
        } else {
          setResult(body as RecommendResponse);
        }
      } catch {
        setError("Unable to reach /api/recommend. Check that FastAPI is running on port 8000.");
        setResult(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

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
          service_pref: "all",
          commuter_category: "general",
          day_type: "weekday",
        };
        if (t.trim()) payload.time = t.trim();
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const body = await res.json();
        if (!active) return;
        setSource(o);
        setDest(d);
        setTime(t);
        if (!res.ok) {
          setError(body?.detail ?? `Error ${res.status}`);
          setResult(null);
        } else {
          setResult(body as RecommendResponse);
        }
      } catch {
        if (active) {
          setError("Unable to reach /api/recommend. Check that FastAPI is running on port 8000.");
          setResult(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runRecommend(source, dest, time, pref, category);
  }

  const options: RecommendedTrainOption[] = result
    ? [result.recommended_journey, ...result.alternatives]
    : [];

  return (
    <AppShell feedLabel={result ? "Harbour ML Live" : "ML Offline"}>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              Smart Train Selection
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              Compare upcoming Harbour &amp; Uran trains by travel time, headway, and LightGBM coach-wise crowd predictions.
            </p>
          </div>
          <div className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant self-start">
            {(["harbour", "central", "western"] as const).map((ln) => (
              <button
                key={ln}
                type="button"
                onClick={() => setLineChoice(ln)}
                className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm capitalize transition-colors ${
                  lineChoice === ln
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                {ln}
              </button>
            ))}
          </div>
        </section>

        {lineChoice !== "harbour" && (
          <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-secondary-container">
            <strong className="capitalize">{lineChoice} Line</strong> timetable data is pending; showing active <strong>Harbour &amp; Uran ML</strong> recommendations.
          </section>
        )}

        {/* Journey Planner Filter Form */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm">
          <form
            id="smart-filter-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-end"
          >
            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-source"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Source Station
              </label>
              <select
                id="ss-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                {stations.map((s) => (
                  <option key={`ss-o-${s}`} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-dest"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Destination
              </label>
              <select
                id="ss-dest"
                value={dest}
                onChange={(e) => setDest(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                {stations.map((s) => (
                  <option key={`ss-d-${s}`} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-time"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Departure (blank = Now)
              </label>
              <input
                id="ss-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md"
              />
            </div>
            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-cat"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Coach Class
              </label>
              <select
                id="ss-cat"
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as "general" | "ladies" | "first_class" | "divyang"
                  )
                }
                className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                <option value="general">General</option>
                <option value="ladies">Ladies</option>
                <option value="first_class">First Class</option>
                <option value="divyang">Divyang / Sr.</option>
              </select>
            </div>
            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-pref"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Service
              </label>
              <div className="flex gap-gutter-xs">
                <select
                  id="ss-pref"
                  value={pref}
                  onChange={(e) =>
                    setPref(e.target.value as "all" | "non_ac" | "ac")
                  }
                  className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                >
                  <option value="all">All</option>
                  <option value="non_ac">Non-AC</option>
                  <option value="ac">AC</option>
                </select>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors shrink-0 disabled:opacity-60"
                >
                  {loading ? "..." : "Go"}
                </button>
              </div>
            </div>
          </form>
        </section>

        {error && (
          <section
            role="alert"
            className="bg-light-error-container border border-light-error/30 rounded-lg p-gutter-md text-light-on-error-container font-body text-body-sm"
          >
            {error}
          </section>
        )}

        {/* AI Recommendation Explanation */}
        {result && (
          <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[22px] text-light-primary"
                aria-hidden="true"
              >
                auto_awesome
              </span>
              <h2
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm text-light-on-secondary-container"
              >
                AI Recommendation: {result.recommended_journey.departure_time}{" "}
                #{result.recommended_journey.train_no} (Coach{" "}
                {result.recommended_journey.best_coach.id})
              </h2>
            </div>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-secondary-container"
            >
              {result.recommended_journey.why_this_train}
            </p>
          </section>
        )}

        {/* Train Options List */}
        <section id="smart-train-list" className="flex flex-col gap-gutter-md">
          {options.map((opt, idx) => {
            const isBest = idx === 0;
            const crowdTone =
              opt.avg_general_crowd_pct < 48
                ? "bg-crowd-low-surface text-crowd-low-text"
                : opt.avg_general_crowd_pct < 75
                ? "bg-crowd-moderate-surface text-crowd-moderate-text"
                : "bg-crowd-high-surface text-crowd-high-text";

            return (
              <article
                key={`${opt.train_no}-${opt.departure_time}`}
                className={`smart-row bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md ${
                  isBest
                    ? "border-2 border-light-primary"
                    : "border border-light-outline-variant"
                }`}
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                        isBest
                          ? "bg-light-primary/10 text-light-primary"
                          : crowdTone
                      }`}
                    >
                      {isBest
                        ? `Recommended · ${opt.is_ac ? "AC" : "Harbour"}`
                        : opt.is_ac
                        ? "AC Local"
                        : `Option #${idx + 1}`}
                    </span>
                    <span
                      data-design-text-token="mono-md"
                      className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                    >
                      #{opt.train_code}
                    </span>
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm tabular-nums">
                      {opt.delay_min === 0 ? "On time" : `+${opt.delay_min} min delay`}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-gutter-md">
                    <span
                      data-design-text-token="headline-lg"
                      className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                    >
                      {opt.departure_time} → {opt.arrival_time}
                    </span>
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-light-primary tabular-nums"
                    >
                      {opt.duration_min} min
                    </span>
                  </div>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    Avg General crowd: {Math.round(opt.avg_general_crowd_pct)}% · Best Coach:{" "}
                    <strong className="text-crowd-low-text">
                      {opt.best_coach.id} ({opt.best_coach.pct}%)
                    </strong>{" "}
                    · Headway {Math.round(opt.headway_min)} min · Fare {opt.is_ac ? "₹95" : "₹15"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <Link
                    href={`/crowd-detector?origin=${encodeURIComponent(source)}&dest=${encodeURIComponent(dest)}${time ? `&time=${encodeURIComponent(time)}` : ""}`}
                    className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
                  >
                    View Coaches
                  </Link>
                  <Link
                    href="/live-tracking"
                    className={`px-gutter-md py-gutter-sm rounded-md font-label text-label-md ${
                      isBest
                        ? "bg-light-primary text-light-on-primary hover:bg-light-primary-container"
                        : "bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container"
                    }`}
                  >
                    Track Train
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </AppShell>
  );
}
