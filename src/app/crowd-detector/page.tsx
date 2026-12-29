"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";

const COACHES = [
  { id: "C1", type: "Ladies", pct: 72, density: "~128 pax", seat: "Medium (44%)", trend: "Rising", level: "moderate", rec: "Moderate occupancy expected from Thane onwards. Board early near South FOB." },
  { id: "C2", type: "General", pct: 88, density: "~158 pax", seat: "Low (12%)", trend: "Peak", level: "high", rec: "Very crowded during peak hours. Consider walking two coaches south to C5." },
  { id: "C3", type: "First Class", pct: 54, density: "~72 pax", seat: "Medium (58%)", trend: "Stable", level: "moderate", rec: "Comfortable standing space with steady turnover at Ghatkopar." },
  { id: "C4", type: "General", pct: 82, density: "~146 pax", seat: "Low (18%)", trend: "Rising", level: "high", rec: "High rush expected at Kurla and Dadar. C5 right beside it is much calmer." },
  { id: "C5", type: "General", pct: 38, density: "~68 pax", seat: "High (74%)", trend: "Stable", level: "low", rec: "Coach C5 is significantly less crowded than adjacent C4 (82%) and C7 (84%). Board from Platform 5 near Footbridge North." },
  { id: "C6", type: "General", pct: 61, density: "~110 pax", seat: "Medium (48%)", trend: "Stable", level: "moderate", rec: "Balanced crowd level; decent chance of getting a seat after Ghatkopar." },
  { id: "C7", type: "General", pct: 84, density: "~152 pax", seat: "Low (15%)", trend: "Peak", level: "high", rec: "Heavily packed near the central escalator exit. Try C5 or C8 instead." },
  { id: "C8", type: "Divyang / Sr.", pct: 29, density: "~42 pax", seat: "High (84%)", trend: "Stable", level: "low", rec: "Low occupancy with easy step-free access near the middle platform ramp." },
  { id: "C9", type: "General", pct: 79, density: "~140 pax", seat: "Low (22%)", trend: "Rising", level: "high", rec: "Heavy evening boarding volume expected at Thane PF 5." },
  { id: "C10", type: "First Class", pct: 48, density: "~64 pax", seat: "Medium (62%)", trend: "Stable", level: "moderate", rec: "Good standing room and window availability for First Class pass holders." },
  { id: "C11", type: "General", pct: 35, density: "~62 pax", seat: "High (78%)", trend: "Easing", level: "low", rec: "Quiet rear-middle coach with window seats likely throughout the run." },
  { id: "C12", type: "Ladies", pct: 65, density: "~115 pax", seat: "Medium (46%)", trend: "Stable", level: "moderate", rec: "Steady evening flow; slightly quieter than front Ladies coach C1." },
] as const;

export default function CoachCrowdDetectorPage() {
  const [selectedId, setSelectedId] = useState("C5");
  const selected = COACHES.find((c) => c.id === selectedId) ?? COACHES[4];

  function chipClasses(level: string, isSelected: boolean) {
    const ring = isSelected ? " ring-2 ring-light-primary ring-offset-2" : "";
    if (level === "low")
      return `bg-crowd-low-surface text-crowd-low-text border-crowd-low${ring}`;
    if (level === "moderate")
      return `bg-crowd-moderate-surface text-crowd-moderate-text border-crowd-moderate${ring}`;
    return `bg-crowd-high-surface text-crowd-high-text border-crowd-high${ring}`;
  }

  function badgeClasses(level: string) {
    if (level === "low")
      return "bg-crowd-low-surface text-crowd-low-text";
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
    <AppShell>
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
              7:38 PM CSMT Fast (#90412) · Click any coach (C1–C12) to inspect density and seat probability.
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
              Least Crowded General: Coach C5 (38%)
            </span>
          </div>
        </section>

        {/* Full 12-Coach Visual Train Diagram */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                12-Coach Formation (Towards CSMT →)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-crowd-low" />
                <span data-design-text-token="label-sm" className="font-label text-label-sm">
                  Empty / Very Low
                </span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-crowd-moderate" />
                <span data-design-text-token="label-sm" className="font-label text-label-sm">
                  Less Crowded
                </span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-crowd-high" />
                <span data-design-text-token="label-sm" className="font-label text-label-sm">
                  Highly Crowded
                </span>
              </span>
            </div>
          </header>

          <div
            id="full-coach-strip"
            className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-gutter-sm"
          >
            {COACHES.map((c) => (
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
            Note: Coach crowd percentages and passenger densities are simulated demonstration estimates.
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
                <span
                  data-design-text-token="label-sm"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Est. Density
                </span>
                <span
                  id="cd-density"
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface tabular-nums"
                >
                  {selected.density}
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-sm"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Seat Probability
                </span>
                <span
                  id="cd-seat"
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  {selected.seat}
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-sm"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Crowd Trend
                </span>
                <span
                  id="cd-trend"
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  {selected.trend}
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-sm"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Door Access
                </span>
                <span
                  id="cd-door"
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  4 Double Doors
                </span>
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Commuter Recommendation
              </span>
              <p
                id="cd-rec"
                data-design-text-token="body-md"
                className="font-body text-body-md text-light-on-surface-variant"
              >
                {selected.rec}
              </p>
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
                  Best General Coach: C11 (35%)
                </span>
                <span data-design-text-token="body-sm" className="font-body text-body-sm">
                  Quiet rear-middle coach with window seats likely.
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-crowd-low-surface text-crowd-low-text flex flex-col gap-gutter-xs">
                <span data-design-text-token="label-md" className="font-label text-label-md">
                  Best Divyang / Sr.: C8 (29%)
                </span>
                <span data-design-text-token="body-sm" className="font-body text-body-sm">
                  Low occupancy with easy step-free access.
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
