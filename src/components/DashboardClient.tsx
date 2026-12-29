"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/AppShell";

const COACHES = [
  { id: "C1", type: "Ladies", pct: 72, level: "moderate", seat: "Medium", trend: "Rising" },
  { id: "C2", type: "General", pct: 88, level: "high", seat: "Low", trend: "Peak" },
  { id: "C3", type: "First Class", pct: 54, level: "moderate", seat: "Medium", trend: "Stable" },
  { id: "C4", type: "General", pct: 82, level: "high", seat: "Low", trend: "Rising" },
  { id: "C5", type: "General (Recommended)", pct: 38, level: "low", seat: "High", trend: "Stable" },
  { id: "C6", type: "General", pct: 61, level: "moderate", seat: "Medium", trend: "Stable" },
  { id: "C7", type: "General", pct: 84, level: "high", seat: "Low", trend: "Peak" },
  { id: "C8", type: "Divyang / Sr.", pct: 29, level: "low", seat: "High", trend: "Stable" },
  { id: "C9", type: "General", pct: 79, level: "high", seat: "Low", trend: "Rising" },
  { id: "C10", type: "First Class", pct: 48, level: "moderate", seat: "Medium", trend: "Stable" },
  { id: "C11", type: "General", pct: 35, level: "low", seat: "High", trend: "Easing" },
  { id: "C12", type: "Ladies", pct: 65, level: "moderate", seat: "Medium", trend: "Stable" },
] as const;

function getCoachClasses(level: string, selected: boolean) {
  const ring = selected ? " ring-2 ring-light-primary ring-offset-1" : "";
  if (level === "low")
    return `bg-crowd-low-surface text-crowd-low-text border-crowd-low${ring}`;
  if (level === "moderate")
    return `bg-crowd-moderate-surface text-crowd-moderate-text border-crowd-moderate${ring}`;
  return `bg-crowd-high-surface text-crowd-high-text border-crowd-high${ring}`;
}

export function DashboardClient() {
  const [origin, setOrigin] = useState("Thane");
  const [dest, setDest] = useState("Dadar");
  const [routeLabel, setRouteLabel] = useState("Thane to Dadar");
  const [pref, setPref] = useState<"all" | "fast" | "slow">("all");
  const [selectedCoachId, setSelectedCoachId] = useState("C5");
  const [haltModalOpen, setHaltModalOpen] = useState(false);

  const selectedCoach =
    COACHES.find((c) => c.id === selectedCoachId) ?? COACHES[4];

  function handleSwap() {
    setOrigin(dest);
    setDest(origin);
    setRouteLabel(`${dest} to ${origin}`);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setRouteLabel(`${origin} to ${dest}`);
  }

  return (
    <AppShell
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
              Good afternoon, Aarav
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              Tuesday, Dec 29 · 12:43 PM IST · Central Line Corridor
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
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

        {/* Active Railway Disruption Alert Banner */}
        <section
          aria-label="Active disruption alert"
          className="bg-light-error-container border border-light-error/30 rounded-lg p-gutter-md flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[22px] text-light-error shrink-0 mt-0.5"
              aria-hidden="true"
            >
              warning
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-error-container"
                >
                  Central Line Signal Failure: Ghatkopar – Thane
                </span>
                <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-error text-light-on-error">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm"
                  >
                    Est. +7 min delay
                  </span>
                </span>
              </div>
              <p
                data-design-text-token="body-md"
                className="font-body text-body-md text-light-on-error-container"
              >
                Down &amp; Up Fast tracks experiencing minor bunching near
                Vikhroli. 14 commuter reports submitted.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <Link
              href="/disruptions"
              className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-error border border-light-error/30 hover:bg-light-surface transition-colors duration-state-change"
            >
              <span
                data-design-text-token="label-lg"
                className="font-label text-label-lg"
              >
                Incident Details
              </span>
            </Link>
            <Link
              href="/alternative-transport"
              className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-error text-light-on-error hover:opacity-90 transition-opacity duration-state-change"
            >
              <span
                data-design-text-token="label-lg"
                className="font-label text-label-lg"
              >
                Alt. Transport
              </span>
            </Link>
          </div>
        </section>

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
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="Thane">Thane (TNA)</option>
                <option value="Kalyan">Kalyan (KYN)</option>
                <option value="Ghatkopar">Ghatkopar (GC)</option>
                <option value="Kurla">Kurla (CLA)</option>
                <option value="Dadar">Dadar (DR)</option>
                <option value="CSMT">CSMT (CSMT)</option>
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

            <div className="md:col-span-3 flex flex-col gap-gutter-xs">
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
                onChange={(e) => setDest(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="Dadar">Dadar (DR)</option>
                <option value="CSMT">CSMT (CSMT)</option>
                <option value="Byculla">Byculla (BY)</option>
                <option value="Ghatkopar">Ghatkopar (GC)</option>
                <option value="Thane">Thane (TNA)</option>
                <option value="Kalyan">Kalyan (KYN)</option>
              </select>
            </div>

            <div className="md:col-span-3 flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Service Preference
              </span>
              <div className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low border border-light-outline-variant">
                {(["all", "fast", "slow"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    data-pref={p}
                    onClick={() => setPref(p)}
                    className={`pref-btn px-gutter-sm py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-state-change capitalize ${
                      pref === p
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    {p}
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
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-state-change"
              >
                <span
                  data-design-text-token="label-lg"
                  className="font-label text-label-lg"
                >
                  Find Trains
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
                      #90412 · Central
                    </span>
                  </div>
                  <h2
                    id="rec-route-title"
                    data-design-text-token="headline-lg"
                    className="font-headline text-headline-lg text-light-on-surface"
                  >
                    7:38 PM CSMT Fast Local
                  </h2>
                </div>
                <div className="flex flex-col items-end">
                  <span
                    data-design-text-token="headline-sm"
                    className="font-headline text-headline-sm text-light-primary tabular-nums"
                  >
                    22 min
                  </span>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
                  >
                    Est. Fare ₹15 (II) · ₹85 (I)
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
                    7:38 PM
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Arrival at Dadar
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    8:00 PM
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Platform
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    PF 5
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
                      C5 (38%)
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
                Saves 9 minutes compared to the 7:43 PM Slow local. Although
                general coaches are busy, Coach C5 (middle-front) shows 38%
                estimated occupancy. Stand near Footbridge North on Platform 5.
              </p>
            </div>

            <footer className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Status: +3 min minor delay near Mulund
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
                  href="/live-tracking"
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span
                    data-design-text-token="label-lg"
                    className="font-label text-label-lg"
                  >
                    Track Live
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
                  Live Train Movement
                </span>
                <h2
                  data-design-text-token="headline-sm"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  90412 · Towards CSMT
                </h2>
              </div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text tabular-nums shrink-0">
                <span
                  className="material-symbols-outlined text-[15px]"
                  aria-hidden="true"
                >
                  speed
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md whitespace-nowrap"
                >
                  64 km/h
                </span>
              </span>
            </header>

            {/* Mini Linear Track Progress */}
            <div className="flex flex-col gap-gutter-sm py-gutter-sm">
              <div className="flex items-center justify-between">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Mulund
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-primary"
                >
                  Bhandup (Next · 3 min)
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Thane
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
                    Passing Nahur Cabin · Fast Track
                  </span>
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface tabular-nums"
                >
                  ETA 7:38 PM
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
                    Central Line Live Map
                  </span>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    12 active trains · CSMT to Kalyan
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

        {/* Next Available Trains & Fast vs Slow Comparison */}
        <section
          aria-label="Next available trains and Fast vs Slow comparison"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                Next Available Trains &amp; Fast vs Slow Comparison
              </h2>
              <p
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Comparing travel time, expected delay, and estimated crowd from{" "}
                <span
                  id="comp-route-label"
                  className="font-semibold text-light-on-surface"
                >
                  {routeLabel}
                </span>
              </p>
            </div>
            <Link
              href="/smart-selection"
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
            {/* Train A */}
            <div
              className="train-option-card p-gutter-md rounded-md bg-light-surface-container-low border-2 border-light-primary flex flex-col justify-between gap-gutter-sm"
              data-type="fast"
              hidden={pref !== "all" && pref !== "fast"}
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary">
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm"
                    >
                      Fast · Recommended
                    </span>
                  </span>
                  <span
                    data-design-text-token="mono-md"
                    className="font-mono text-mono-md text-light-on-surface tabular-nums"
                  >
                    PF 5
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span
                    data-design-text-token="headline-lg"
                    className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                  >
                    7:38 PM
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-primary tabular-nums"
                  >
                    22 min
                  </span>
                </div>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Halts: Mulund, Ghatkopar, Kurla, Dadar
                </p>
              </div>
              <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-crowd-high-surface text-crowd-high-text">
                  <span
                    className="w-2 h-2 rounded-full bg-crowd-high"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm"
                  >
                    High Crowd (C5 Low)
                  </span>
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface tabular-nums"
                >
                  ₹15
                </span>
              </div>
            </div>

            {/* Train B */}
            <div
              className="train-option-card p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm"
              data-type="slow"
              hidden={pref !== "all" && pref !== "slow"}
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm"
                    >
                      Slow · More Seats
                    </span>
                  </span>
                  <span
                    data-design-text-token="mono-md"
                    className="font-mono text-mono-md text-light-on-surface tabular-nums"
                  >
                    PF 2
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span
                    data-design-text-token="headline-lg"
                    className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                  >
                    7:43 PM
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    31 min
                  </span>
                </div>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  All stations · On time
                </p>
              </div>
              <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-crowd-moderate-surface text-crowd-moderate-text">
                  <span
                    className="w-2 h-2 rounded-full bg-crowd-moderate"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm"
                  >
                    Moderate Crowd
                  </span>
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface tabular-nums"
                >
                  ₹15
                </span>
              </div>
            </div>

            {/* Train C */}
            <div
              className="train-option-card p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm"
              data-type="fast"
              hidden={pref !== "all" && pref !== "fast"}
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text">
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm"
                    >
                      AC Fast
                    </span>
                  </span>
                  <span
                    data-design-text-token="mono-md"
                    className="font-mono text-mono-md text-light-on-surface tabular-nums"
                  >
                    PF 5
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span
                    data-design-text-token="headline-lg"
                    className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                  >
                    7:51 PM
                  </span>
                  <span
                    data-design-text-token="title-md"
                    className="font-title text-title-md text-light-on-surface tabular-nums"
                  >
                    21 min
                  </span>
                </div>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Halts: Mulund, Ghatkopar, Kurla, Dadar
                </p>
              </div>
              <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text">
                  <span
                    className="w-2 h-2 rounded-full bg-crowd-low"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-sm"
                    className="font-label text-label-sm"
                  >
                    Low Crowd
                  </span>
                </span>
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface tabular-nums"
                >
                  ₹95
                </span>
              </div>
            </div>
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
                  Coach-Wise Crowd Summary (7:38 PM Fast)
                </h2>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Tap any coach (C1–C12) to inspect estimated occupancy and seat
                  probability. Figures are demo estimates.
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
              {COACHES.map((c) => (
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
                </span>
                <span
                  id="coach-detail-desc"
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Estimated crowd: {selectedCoach.pct}% · Seat probability:{" "}
                  {selectedCoach.seat} · Trend: {selectedCoach.trend}
                </span>
              </div>
              <Link
                href="/door-detector"
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
              >
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md"
                >
                  Check Door Position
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
                  My Daily Routes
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
                <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-light-on-surface"
                    >
                      Thane → Dadar
                    </span>
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm text-light-primary"
                    >
                      Usual: C7
                    </span>
                  </div>
                  <p
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant text-balance"
                  >
                    Coach C7 is 84% full. Switch to{" "}
                    <strong className="text-crowd-low-text">C5 (38%)</strong>.
                  </p>
                </div>

                <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-light-on-surface"
                    >
                      Dadar → CSMT
                    </span>
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm text-light-on-surface-variant"
                    >
                      9:05 AM Fast
                    </span>
                  </div>
                  <p
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    Avg duration: 14 min · Usual Coach: C4
                  </p>
                </div>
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
                    Unscheduled Train Halt Detected
                  </h3>
                  <span
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    90412 CSMT Fast · Halted 4 min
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
                Last Known Section: Mulund – Bhandup
              </span>
              <p
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                No official railway cause confirmed yet. Do you know why the
                train has stopped?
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
