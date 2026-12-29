"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/AppShell";

interface SavedRouteCard {
  id: string;
  badge: string;
  badgeClass: string;
  time: string;
  route: string;
  coach: string;
  tip: string;
  tipClass: string;
  cta: string;
  href: string;
}

const INITIAL_ROUTES: SavedRouteCard[] = [
  {
    id: "r1",
    badge: "Primary Commute",
    badgeClass: "bg-light-primary/10 text-light-primary",
    time: "8:24 AM",
    route: "Thane → Dadar",
    coach: "C7",
    tip: "Today's Tip: C5 is 40% quieter",
    tipClass: "text-crowd-low-text",
    cta: "Check Today's Trains",
    href: "/smart-selection",
  },
  {
    id: "r2",
    badge: "Evening Return",
    badgeClass: "bg-warning-surface text-warning-text",
    time: "7:38 PM",
    route: "Dadar → Thane",
    coach: "C7",
    tip: "Alert: +3 min delay near Kanjurmarg",
    tipClass: "text-warning-text",
    cta: "Track Return Train",
    href: "/live-tracking",
  },
  {
    id: "r3",
    badge: "Weekend",
    badgeClass: "bg-light-surface-container text-light-on-surface",
    time: "10:15 AM",
    route: "Thane → CSMT",
    coach: "C4",
    tip: "Low weekend crowd (28% avg)",
    tipClass: "text-crowd-low-text",
    cta: "View on Map",
    href: "/railway-map",
  },
];

export default function MyDailyRoutesPage() {
  const [routes, setRoutes] = useState<SavedRouteCard[]>(INITIAL_ROUTES);
  const [from, setFrom] = useState("Thane");
  const [to, setTo] = useState("Kurla");
  const [time, setTime] = useState("09:10");
  const [coach, setCoach] = useState("C5");

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const newRoute: SavedRouteCard = {
      id: `r-${routes.length + 1}`,
      badge: "Saved",
      badgeClass: "bg-light-primary/10 text-light-primary",
      time,
      route: `${from} → ${to}`,
      coach,
      tip: `Monitoring Coach ${coach} occupancy`,
      tipClass: "text-light-primary",
      cta: "Check Today's Trains",
      href: "/smart-selection",
    };
    setRoutes((prev) => [...prev, newRoute]);
  }

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col gap-gutter-xs">
          <h1
            data-design-text-token="headline-lg"
            className="font-headline text-headline-lg text-light-on-surface"
          >
            My Daily Routes
          </h1>
          <p
            data-design-text-token="body-md"
            className="font-body text-body-md text-light-on-surface-variant"
          >
            Saved commutes, preferred coaches, crowd alerts, and personalized daily insights.
          </p>
        </section>

        {/* Personalized Today's Coach Alert */}
        <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                notifications_active
              </span>
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-primary"
              >
                Daily Route Memory Alert
              </span>
            </div>
            <h2
              data-design-text-token="headline-sm"
              className="font-headline text-headline-sm text-light-on-secondary-container"
            >
              My Route: Thane → Dadar · Switch from C7 to C5 Today
            </h2>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-secondary-container"
            >
              Your usual coach <strong>C7</strong> is estimated at{" "}
              <strong>78%</strong> occupancy on the 7:38 PM Fast.{" "}
              <strong>Today&apos;s Recommendation: C5 (38%)</strong> — or take
              the 7:51 PM AC Fast (34% avg).
            </p>
          </div>
          <Link
            href="/door-detector"
            className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container shrink-0 text-center"
          >
            Align for Coach C5
          </Link>
        </section>

        {/* Saved Daily Routes Grid */}
        <section
          id="saved-routes-grid"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
        >
          {routes.map((r, idx) => (
            <article
              key={r.id}
              className={`bg-light-surface-container-lowest ${
                idx === 0
                  ? "border-2 border-light-primary"
                  : "border border-light-outline-variant"
              } rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md`}
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${r.badgeClass}`}
                  >
                    {r.badge}
                  </span>
                  <span
                    data-design-text-token="mono-md"
                    className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                  >
                    {r.time}
                  </span>
                </div>
                <h3
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  {r.route}
                </h3>
                <span
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Usual Coach: <strong>{r.coach}</strong> · Fast Local (23 min)
                </span>
                <span
                  data-design-text-token="body-sm"
                  className={`font-body text-body-sm ${r.tipClass}`}
                >
                  {r.tip}
                </span>
              </div>
              <Link
                href={r.href}
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container text-center"
              >
                {r.cta}
              </Link>
            </article>
          ))}
        </section>

        {/* Add Route + Recent Journeys */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2
              data-design-text-token="headline-sm"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Save a New Route
            </h2>
            <form
              id="add-route-form"
              onSubmit={handleSave}
              className="flex flex-col gap-gutter-md"
            >
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="dr-from"
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    From
                  </label>
                  <select
                    id="dr-from"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    <option value="Thane">Thane</option>
                    <option value="Ghatkopar">Ghatkopar</option>
                    <option value="Kalyan">Kalyan</option>
                    <option value="Dadar">Dadar</option>
                  </select>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="dr-to"
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    To
                  </label>
                  <select
                    id="dr-to"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    <option value="Kurla">Kurla</option>
                    <option value="Dadar">Dadar</option>
                    <option value="CSMT">CSMT</option>
                    <option value="Thane">Thane</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="dr-time"
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Usual Time
                  </label>
                  <input
                    id="dr-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="dr-coach"
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Preferred Coach
                  </label>
                  <select
                    id="dr-coach"
                    value={coach}
                    onChange={(e) => setCoach(e.target.value)}
                    className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    <option value="C5">C5 (General)</option>
                    <option value="C7">C7 (General)</option>
                    <option value="C3">C3 (First Class)</option>
                    <option value="C4">C4 (General)</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-10 px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
              >
                Save Daily Route
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2
              data-design-text-token="headline-sm"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Recent Journeys &amp; Insights
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                    <th className="py-gutter-sm pr-gutter-md font-label text-label-md">Date</th>
                    <th className="py-gutter-sm pr-gutter-md font-label text-label-md">Route</th>
                    <th className="py-gutter-sm pr-gutter-md font-label text-label-md">Coach</th>
                    <th className="py-gutter-sm pr-gutter-md font-label text-label-md">Duration</th>
                    <th className="py-gutter-sm font-label text-label-md">Crowd</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  <tr>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm tabular-nums">
                      Today, 8:24 AM
                    </td>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm">
                      Thane → Dadar
                    </td>
                    <td className="py-gutter-sm pr-gutter-md font-mono text-mono-md">C5</td>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm tabular-nums">
                      23 min
                    </td>
                    <td className="py-gutter-sm">
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm">
                        Low (36%)
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm tabular-nums">
                      Yesterday, 7:38 PM
                    </td>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm">
                      Dadar → Thane
                    </td>
                    <td className="py-gutter-sm pr-gutter-md font-mono text-mono-md">C7</td>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm tabular-nums">
                      26 min
                    </td>
                    <td className="py-gutter-sm">
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-high-surface text-crowd-high-text font-label text-label-sm">
                        High (82%)
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm tabular-nums">
                      27 Dec, 8:24 AM
                    </td>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm">
                      Thane → Dadar
                    </td>
                    <td className="py-gutter-sm pr-gutter-md font-mono text-mono-md">C5</td>
                    <td className="py-gutter-sm pr-gutter-md font-body text-body-sm tabular-nums">
                      22 min
                    </td>
                    <td className="py-gutter-sm">
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-crowd-moderate-surface text-crowd-moderate-text font-label text-label-sm">
                        Moderate (52%)
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
