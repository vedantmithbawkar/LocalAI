"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/AppShell";

export default function SmartTrainSelectionPage() {
  const [source, setSource] = useState("Thane");
  const [dest, setDest] = useState("Dadar");
  const [time, setTime] = useState("19:35");
  const [pref, setPref] = useState<"all" | "fast" | "slow">("all");
  const [appliedPref, setAppliedPref] = useState<"all" | "fast" | "slow">("all");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setAppliedPref(pref);
  }

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col gap-gutter-xs">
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
            Compare Fast and Slow locals by travel time, live delays, and coach-wise crowd estimates.
          </p>
        </section>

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
                <option value="Thane">Thane (TNA)</option>
                <option value="Kalyan">Kalyan (KYN)</option>
                <option value="Ghatkopar">Ghatkopar (GC)</option>
                <option value="Dadar">Dadar (DR)</option>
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
                <option value="Dadar">Dadar (DR)</option>
                <option value="CSMT">CSMT (CSMT)</option>
                <option value="Kurla">Kurla (CLA)</option>
                <option value="Byculla">Byculla (BY)</option>
              </select>
            </div>
            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-time"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Departure Time
              </label>
              <input
                id="ss-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md"
              />
            </div>
            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="ss-pref"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Preference
              </label>
              <select
                id="ss-pref"
                value={pref}
                onChange={(e) => setPref(e.target.value as "all" | "fast" | "slow")}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                <option value="all">All (Fast &amp; Slow)</option>
                <option value="fast">Fast Only</option>
                <option value="slow">Slow Only</option>
              </select>
            </div>
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full min-h-10 px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
              >
                Recommend
              </button>
            </div>
          </form>
        </section>

        {/* AI Recommendation Comparison Explanation */}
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
              AI Recommendation: Take the 7:38 PM Fast (Coach C5)
            </h2>
          </div>
          <p
            data-design-text-token="body-md"
            className="font-body text-body-md text-light-on-secondary-container"
          >
            <strong>Train A (7:38 PM Fast · 22 min · High overall crowd)</strong>{" "}
            beats <strong>Train B (7:43 PM Slow · 31 min · Moderate crowd)</strong>{" "}
            by 9 minutes. Even though Train A&apos;s general coaches are busy,
            Coach C5 is estimated at 38% occupancy—giving you Fast speed without
            peak-coach crowding.
          </p>
        </section>

        {/* Train Options List */}
        <section id="smart-train-list" className="flex flex-col gap-gutter-md">
          {/* Train A */}
          <article
            className="smart-row bg-light-surface-container-lowest border-2 border-light-primary rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            data-kind="fast"
            hidden={appliedPref !== "all" && appliedPref !== "fast"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-label text-label-sm">
                  Recommended · Fast
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  #90412 · PF 5
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-surface text-warning-text font-label text-label-sm tabular-nums">
                  +3 min delay
                </span>
              </div>
              <div className="flex items-baseline gap-gutter-md">
                <span
                  data-design-text-token="headline-lg"
                  className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                >
                  7:38 PM → 8:00 PM
                </span>
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-primary tabular-nums"
                >
                  22 min
                </span>
              </div>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                High overall crowd · Best Coach:{" "}
                <strong className="text-crowd-low-text">C5 (38%)</strong> · Fare ₹15
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <Link
                href="/crowd-detector"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
              >
                View Coaches
              </Link>
              <Link
                href="/live-tracking"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Track Train
              </Link>
            </div>
          </article>

          {/* Train B */}
          <article
            className="smart-row bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            data-kind="slow"
            hidden={appliedPref !== "all" && appliedPref !== "slow"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-moderate-surface text-crowd-moderate-text font-label text-label-sm">
                  Slow · More Seats
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  #90418 · PF 2
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                  On time
                </span>
              </div>
              <div className="flex items-baseline gap-gutter-md">
                <span
                  data-design-text-token="headline-lg"
                  className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                >
                  7:43 PM → 8:14 PM
                </span>
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface tabular-nums"
                >
                  31 min
                </span>
              </div>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Moderate overall crowd · Best Coach:{" "}
                <strong className="text-crowd-low-text">C4 (32%)</strong> · Fare ₹15
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <Link
                href="/crowd-detector"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
              >
                View Coaches
              </Link>
              <Link
                href="/live-tracking"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
              >
                Track Train
              </Link>
            </div>
          </article>

          {/* Train C */}
          <article
            className="smart-row bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            data-kind="fast"
            hidden={appliedPref !== "all" && appliedPref !== "fast"}
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                  AC Fast · Low Crowd
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  #90424 · PF 5
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                  On time
                </span>
              </div>
              <div className="flex items-baseline gap-gutter-md">
                <span
                  data-design-text-token="headline-lg"
                  className="font-headline text-headline-lg text-light-on-surface tabular-nums"
                >
                  7:51 PM → 8:12 PM
                </span>
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface tabular-nums"
                >
                  21 min
                </span>
              </div>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Low crowd across all coaches (34% avg) · Fare ₹95
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <Link
                href="/crowd-detector"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
              >
                View Coaches
              </Link>
              <Link
                href="/live-tracking"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
              >
                Track Train
              </Link>
            </div>
          </article>
        </section>
      </main>
    </AppShell>
  );
}
