"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/AppShell";

const INCIDENTS = {
  central: {
    badge: "Incident #CR-204 · High Severity",
    badgeClass: "bg-light-error-container text-light-on-error-container",
    title: "Central Line Signal Failure (Ghatkopar ↔ Thane)",
    eta: "Est. +16 min",
    etaClass: "text-light-error",
    what: "Automated signalling circuit fault near Kanjurmarg Down Fast line at 7:12 PM. Trains are operating on manual authority.",
    impact: "Fast trains diverted onto Slow tracks after Kurla. Train #90409 currently halted outside Mulund PF 3.",
    stations: ["Ghatkopar", "Vikhroli", "Kanjurmarg", "Bhandup", "Nahur", "Mulund", "Thane"],
    alt: "Take BEST AC Bus A-492 from Ghatkopar East to Thane (saves ~10 min vs delayed train).",
  },
  harbour: {
    badge: "Incident #HR-112 · Moderate",
    badgeClass: "bg-warning-surface text-warning-text",
    title: "Harbour Line Speed Restriction (Wadala ↔ Chembur)",
    eta: "Est. +6 min",
    etaClass: "text-warning-text",
    what: "Temporary 30 km/h caution order imposed near Chunabhatti for track alignment inspection.",
    impact: "Panvel-bound locals running 5–6 min behind schedule through Chembur and Govandi.",
    stations: ["Wadala Road", "GTB Nagar", "Chunabhatti", "Kurla", "Tilak Nagar", "Chembur"],
    alt: "Consider Central Line to Kurla or Trans-Harbour shuttle via Thane for faster eastbound travel.",
  },
} as const;

interface CommuterReport {
  id: string;
  header: string;
  time: string;
  notes: string;
}

export default function DisruptionAlertsPage() {
  const [selectedIncident, setSelectedIncident] =
    useState<keyof typeof INCIDENTS>("central");
  const [reports, setReports] = useState<CommuterReport[]>([
    {
      id: "rep-1",
      header: "Kanjurmarg · Signal Failure",
      time: "4 min ago",
      notes: "7:28 PM Kalyan Fast stopped just before Kanjurmarg home signal for 7 minutes.",
    },
    {
      id: "rep-2",
      header: "Ghatkopar PF 3 · Heavy Crowd",
      time: "11 min ago",
      notes: "Platform 3 building up quickly due to Down Fast delay; Coach C5–C6 still manageable.",
    },
  ]);
  const [repStation, setRepStation] = useState("Ghatkopar");
  const [repType, setRepType] = useState("Signal Failure");
  const [repNotes, setRepNotes] = useState("");
  const [reportCount, setReportCount] = useState(18);

  const detail = INCIDENTS[selectedIncident];

  function handleReportSubmit(e: FormEvent) {
    e.preventDefault();
    const notesText =
      repNotes.trim() || `${repType} reported near ${repStation} platform.`;
    setReports((prev) => [
      {
        id: `rep-${prev.length + 1}`,
        header: `${repStation} · ${repType}`,
        time: "Just now",
        notes: notesText,
      },
      ...prev,
    ]);
    setReportCount((c) => c + 1);
    setRepNotes("");
  }

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              Railway Disruption Alerts
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              Monitor active signal failures, train halts, affected stations, and verified commuter reports.
            </p>
          </div>
          <Link
            href="/alternative-transport"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              directions_bus
            </span>
            <span>View Alternative Transport</span>
          </Link>
        </section>

        {/* Disruption Summary Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs shadow-sm">
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Active Incidents
            </span>
            <span
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-error tabular-nums"
            >
              2
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs shadow-sm">
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Halted Trains
            </span>
            <span
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-warning-text tabular-nums"
            >
              1
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs shadow-sm">
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Max Corridor Delay
            </span>
            <span
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface tabular-nums"
            >
              +18 min
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs shadow-sm">
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Commuter Reports
            </span>
            <span
              id="report-count-kpi"
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-primary tabular-nums"
            >
              {reportCount}
            </span>
          </div>
        </section>

        {/* Active Disruptions + Incident Details */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <h2
              data-design-text-token="headline-sm"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Active Incidents
            </h2>

            <button
              type="button"
              onClick={() => setSelectedIncident("central")}
              className={`incident-card text-left w-full bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm ${
                selectedIncident === "central"
                  ? "border-2 border-light-error"
                  : "border border-light-outline-variant hover:border-light-primary"
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
                  High Severity · Central Line
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-error tabular-nums"
                >
                  +14–18 min
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Signal Failure: Ghatkopar to Thane
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Down Fast &amp; Slow locals held between Vikhroli and Mulund. Train #90409 halted 6 min outer Mulund.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedIncident("harbour")}
              className={`incident-card text-left w-full bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm ${
                selectedIncident === "harbour"
                  ? "border-2 border-light-primary"
                  : "border border-light-outline-variant hover:border-light-primary"
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-surface text-warning-text font-label text-label-sm">
                  Moderate · Harbour Line
                </span>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-warning-text tabular-nums"
                >
                  +6 min
                </span>
              </div>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                Speed Restriction: Wadala to Chembur
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Temporary 30 km/h caution order near Chunabhatti affecting Panvel-bound locals.
              </span>
            </button>
          </div>

          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  id="detail-badge"
                  className={`self-start px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${detail.badgeClass}`}
                >
                  {detail.badge}
                </span>
                <h2
                  id="detail-title"
                  data-design-text-token="headline-sm"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  {detail.title}
                </h2>
              </div>
              <span
                id="detail-eta"
                data-design-text-token="mono-md"
                className={`font-mono text-mono-md tabular-nums ${detail.etaClass}`}
              >
                {detail.eta}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-md bg-light-surface-container-low flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  What Happened
                </span>
                <p
                  id="detail-what"
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  {detail.what}
                </p>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-low flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Expected Impact &amp; Halts
                </span>
                <p
                  id="detail-impact"
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  {detail.impact}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Affected Stations
              </span>
              <div id="detail-stations" className="flex flex-wrap gap-gutter-xs">
                {detail.stations.map((s) => (
                  <span
                    key={s}
                    className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-light-secondary-container flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-secondary-container"
                >
                  Recommended Alternative
                </span>
                <span
                  id="detail-alt"
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-secondary-container"
                >
                  {detail.alt}
                </span>
              </div>
              <Link
                href="/alternative-transport"
                className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container shrink-0 text-center"
              >
                Compare Options
              </Link>
            </div>
          </div>
        </section>

        {/* Commuter Reports & Submit Problem Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2
              data-design-text-token="headline-sm"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Recent Commuter Reports
            </h2>
            <div id="commuter-reports-list" className="flex flex-col gap-gutter-sm">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="p-gutter-md rounded-md bg-light-surface-container-low flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span
                      data-design-text-token="label-md"
                      className="font-label text-label-md text-light-on-surface"
                    >
                      {r.header}
                    </span>
                    <span
                      data-design-text-token="body-sm"
                      className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
                    >
                      {r.time}
                    </span>
                  </div>
                  <p
                    data-design-text-token="body-sm"
                    className="font-body text-body-sm text-light-on-surface-variant"
                  >
                    {r.notes}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2
              data-design-text-token="headline-sm"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Report a Railway Problem
            </h2>
            <form
              id="report-problem-form"
              onSubmit={handleReportSubmit}
              className="flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="rep-station"
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Station
                </label>
                <select
                  id="rep-station"
                  value={repStation}
                  onChange={(e) => setRepStation(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                >
                  <option value="Ghatkopar">Ghatkopar (GC)</option>
                  <option value="Kanjurmarg">Kanjurmarg (KJMG)</option>
                  <option value="Mulund">Mulund (MLND)</option>
                  <option value="Thane">Thane (TNA)</option>
                  <option value="Dadar">Dadar (DR)</option>
                </select>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="rep-type"
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Issue Type
                </label>
                <select
                  id="rep-type"
                  value={repType}
                  onChange={(e) => setRepType(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                >
                  <option value="Signal Failure">Signal Failure</option>
                  <option value="Train Halt">Unscheduled Train Halt</option>
                  <option value="Heavy Crowd">Heavy Platform Crowd</option>
                  <option value="Technical Fault">Door / Fan / Coach Fault</option>
                </select>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="rep-notes"
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Details
                </label>
                <textarea
                  id="rep-notes"
                  rows={2}
                  value={repNotes}
                  onChange={(e) => setRepNotes(e.target.value)}
                  placeholder="e.g. Down Slow held at PF 2 for 5 mins..."
                  className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-10 px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
              >
                Submit Commuter Report
              </button>
            </form>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
