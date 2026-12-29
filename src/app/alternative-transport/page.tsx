"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";

export default function AlternativeTransportPage() {
  const [mode, setMode] = useState<"all" | "bus" | "auto" | "bike">("all");

  const filterBtn = (id: "all" | "bus" | "auto" | "bike") =>
    mode === id
      ? "alt-filter px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
      : "alt-filter px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low";

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col gap-gutter-xs">
          <h1
            data-design-text-token="headline-lg"
            className="font-headline text-headline-lg text-light-on-surface"
          >
            Alternative Transport
          </h1>
          <p
            data-design-text-token="body-md"
            className="font-body text-body-md text-light-on-surface-variant"
          >
            Road and bus bypasses during the Central Line signal failure between Ghatkopar and Thane.
          </p>
        </section>

        {/* Disruption Context & Train vs Road Comparison */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
                Continuing by Train
              </span>
              <span
                data-design-text-token="mono-md"
                className="font-mono text-mono-md text-light-error tabular-nums"
              >
                ~36 min
              </span>
            </div>
            <h2
              data-design-text-token="title-md"
              className="font-title text-title-md text-light-on-surface"
            >
              Central Line (Ghatkopar → Thane)
            </h2>
            <p
              data-design-text-token="body-sm"
              className="font-body text-body-sm text-light-on-surface-variant"
            >
              Includes +16 min signal delay and possible outer-signal halt near Mulund. Standard fare ₹10.
            </p>
          </div>

          <div className="bg-light-secondary-container border-2 border-light-primary rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                Recommended Switch
              </span>
              <span
                data-design-text-token="mono-md"
                className="font-mono text-mono-md text-light-primary tabular-nums"
              >
                21–32 min
              </span>
            </div>
            <h2
              data-design-text-token="title-md"
              className="font-title text-title-md text-light-on-secondary-container"
            >
              Eastern Express Highway Bypass
            </h2>
            <p
              data-design-text-token="body-sm"
              className="font-body text-body-sm text-light-on-secondary-container"
            >
              Board BEST A-492 or Rapido from Ghatkopar East to bypass the Kanjurmarg–Mulund rail bottleneck.
            </p>
          </div>
        </section>

        {/* Mode Filter */}
        <section className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button type="button" onClick={() => setMode("all")} className={filterBtn("all")}>
              All Modes (5)
            </button>
            <button type="button" onClick={() => setMode("bus")} className={filterBtn("bus")}>
              BEST &amp; TMT Buses
            </button>
            <button type="button" onClick={() => setMode("auto")} className={filterBtn("auto")}>
              Auto &amp; Taxi
            </button>
            <button type="button" onClick={() => setMode("bike")} className={filterBtn("bike")}>
              Rapido Bike
            </button>
          </div>
          <span
            data-design-text-token="body-sm"
            className="font-body text-body-sm text-light-on-surface-variant"
          >
            Origin: Ghatkopar Station (East / West)
          </span>
        </section>

        {/* Transport Options Grid */}
        <section className="flex flex-col gap-gutter-md">
          <article
            className="alt-card bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            hidden={mode !== "all" && mode !== "bus"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-label text-label-sm">
                  BEST AC Bus · A-492
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                  Lowest Cost
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  180m walk
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Ghatkopar East (Bay 3) → Thane Teen Hath Naka
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
              >
                Est. 32 min · Fare ₹25 · Next bus in 4 min via Eastern Express Hwy
              </span>
            </div>
            <a
              href="https://chalo.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container shrink-0 text-center"
            >
              View BEST Info
            </a>
          </article>

          <article
            className="alt-card bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            hidden={mode !== "all" && mode !== "bus"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-moderate-surface text-crowd-moderate-text font-label text-label-sm">
                  TMT Express · Route 110
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  320m walk
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Vikhroli Highway Stop → Thane Cadbury Junction
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
              >
                Est. 29 min · Fare ₹30 · Direct Thane Municipal Transport corridor
              </span>
            </div>
            <Link
              href="/railway-map"
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container shrink-0 text-center"
            >
              See Boarding Stop
            </Link>
          </article>

          <article
            className="alt-card bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            hidden={mode !== "all" && mode !== "auto"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-surface text-warning-text font-label text-label-sm">
                  Metered Auto-Rickshaw
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  90m walk
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Ghatkopar East Auto Stand → Mulund Check Naka / Thane
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
              >
                Est. 26 min · Est. Fare ₹150–₹185 · Immediate availability at East exit
              </span>
            </div>
            <span className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface font-label text-label-md shrink-0 text-center">
              Walk to East Stand
            </span>
          </article>

          <article
            className="alt-card bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            hidden={mode !== "all" && mode !== "auto"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm">
                  AC Cab / Kaali-Peeli
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  150m walk
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Ghatkopar West Pickup Zone → Thane Station West
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
              >
                Est. 28 min · Est. Fare ₹290–₹340 · Door-to-door AC ride
              </span>
            </div>
            <a
              href="https://m.uber.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container shrink-0 text-center"
            >
              Book Cab
            </a>
          </article>

          <article
            className="alt-card bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            hidden={mode !== "all" && mode !== "bike"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                  Rapido Bike Taxi · Fastest
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  110m walk
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Ghatkopar East Gate 2 → Thane East Kopri
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
              >
                Est. 21 min · Est. Fare ₹95 · Cuts through LBS / EEH peak traffic
              </span>
            </div>
            <a
              href="https://www.rapido.bike"
              target="_blank"
              rel="noopener noreferrer"
              className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container shrink-0 text-center"
            >
              Book on Rapido
            </a>
          </article>
        </section>
      </main>
    </AppShell>
  );
}
