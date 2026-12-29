"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";

const TRAINS = {
  "90412": {
    service: "Fast · Towards CSMT",
    speed: "64 km/h",
    next: "Bhandup (PF 3)",
    eta: "3 min (7:24 PM)",
    delay: "+3 min delay",
    section: "Passing Mulund – Bhandup Fast Corridor",
  },
  "90418": {
    service: "Slow · Towards CSMT",
    speed: "46 km/h",
    next: "Nahur (PF 1)",
    eta: "2 min (7:23 PM)",
    delay: "On time",
    section: "Passing Mulund – Nahur Slow Corridor",
  },
  "90504": {
    service: "Fast · Towards Kalyan",
    speed: "68 km/h",
    next: "Dombivli (PF 4)",
    eta: "5 min (7:26 PM)",
    delay: "+1 min delay",
    section: "Passing Thane – Dombivli Fast Corridor",
  },
} as const;

export default function LiveTrainTrackingPage() {
  const [selectedTrain, setSelectedTrain] =
    useState<keyof typeof TRAINS>("90412");
  const [paused, setPaused] = useState(false);
  const [destQuery, setDestQuery] = useState("BKC / Bandra East");

  const info = TRAINS[selectedTrain];

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Header & Train Selector */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              3D Live Train Tracking
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              Real-time simulated corridor view of Mumbai EMU local train movement.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <select
              id="train-selector"
              aria-label="Select active train"
              value={selectedTrain}
              onChange={(e) =>
                setSelectedTrain(e.target.value as keyof typeof TRAINS)
              }
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md focus:border-light-primary"
            >
              <option value="90412">90412 · CSMT Fast (64 km/h)</option>
              <option value="90418">90418 · CSMT Slow (46 km/h)</option>
              <option value="90504">90504 · Kalyan Fast (68 km/h)</option>
            </select>
            <button
              id="toggle-sim-btn"
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
            >
              {paused ? "Resume Motion" : "Pause Motion"}
            </button>
          </div>
        </section>

        {/* 3D-Style Isometric Mumbai EMU Train Stage */}
        <section
          aria-label="3D Mumbai EMU Local Train Visualization"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm overflow-hidden flex flex-col"
        >
          {/* Telemetry Top Strip */}
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low grid grid-cols-2 sm:grid-cols-5 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Service &amp; Direction
              </span>
              <span
                id="track-service"
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                {info.service}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Current Speed
              </span>
              <span
                id="track-speed"
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-primary tabular-nums"
              >
                {paused ? "0 km/h" : info.speed}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Next Station
              </span>
              <span
                id="track-next"
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                {info.next}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Estimated Arrival
              </span>
              <span
                id="track-eta"
                data-design-text-token="title-md"
                className="font-title text-title-md text-crowd-low-text tabular-nums"
              >
                {info.eta}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Schedule Status
              </span>
              <span
                id="track-delay"
                data-design-text-token="title-md"
                className="font-title text-title-md text-warning-text tabular-nums"
              >
                {info.delay}
              </span>
            </div>
          </div>

          {/* 3D Perspective Track & Mumbai EMU Illustration */}
          <div className="relative bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-light-primary live-blink"
                  aria-hidden="true"
                />
                <span
                  id="track-section-label"
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-primary"
                >
                  {info.section}
                </span>
              </div>
              <span
                data-design-text-token="mono-md"
                className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
              >
                12-Coach Siemens EMU
              </span>
            </div>

            <div className="w-full overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
              <svg viewBox="0 0 960 280" className="w-full h-auto block">
                {/* Sky & Distant Mumbai Skyline Silhouette */}
                <rect x="0" y="0" width="960" height="205" fill="#F9F1FF" />
                <path
                  d="M 0,190 L 40,190 L 40,150 L 75,150 L 75,190 L 120,190 L 120,125 L 160,125 L 160,190 L 240,190 L 240,140 L 285,140 L 285,190 L 410,190 L 410,115 L 455,115 L 455,190 L 620,190 L 620,135 L 670,135 L 670,190 L 790,190 L 790,145 L 845,145 L 845,190 L 960,190 L 960,205 L 0,205 Z"
                  fill="#EDE5F3"
                />

                {/* Overhead Catenary Masts & Wires */}
                <line x1="0" y1="62" x2="960" y2="62" stroke="#958DA1" strokeWidth="1.5" />
                <line x1="0" y1="74" x2="960" y2="74" stroke="#625B6D" strokeWidth="2" />
                <rect x="110" y="50" width="8" height="155" fill="#B0A8BC" />
                <rect x="470" y="50" width="8" height="155" fill="#B0A8BC" />
                <rect x="830" y="50" width="8" height="155" fill="#B0A8BC" />

                {/* Ballast & 3D Track Bed */}
                <rect x="0" y="205" width="960" height="75" fill="#E8E0EE" />
                {/* Animated Sleepers */}
                <g
                  id="track-ties-group"
                  className={`animate-ties${paused ? " paused-ties" : ""}`}
                >
                  <g fill="#7B7486">
                    {Array.from({ length: 21 }, (_, idx) => (
                      <rect
                        key={idx}
                        x={idx * 48}
                        y="216"
                        width="16"
                        height="30"
                        transform="skewX(-25)"
                      />
                    ))}
                  </g>
                </g>
                {/* Steel Rails */}
                <rect x="0" y="220" width="960" height="4" fill="#4A4455" />
                <rect x="0" y="238" width="960" height="5" fill="#332F39" />

                {/* 3D Isometric-Perspective Mumbai Local EMU Train */}
                <g id="emu-train-model">
                  {/* Drop Shadow */}
                  <ellipse cx="480" cy="236" rx="340" ry="9" fill="#1D1A24" opacity="0.18" />

                  {/* Pantograph */}
                  <path
                    d="M 330,104 L 348,84 L 372,84 L 390,104"
                    fill="none"
                    stroke="#4A4455"
                    strokeWidth="3"
                  />
                  <line x1="340" y1="74" x2="380" y2="74" stroke="#332F39" strokeWidth="3" />

                  {/* Coach 3 (Rear) */}
                  <g>
                    <rect x="145" y="106" width="210" height="106" rx="8" fill="#FFFFFF" stroke="#CCC3D7" strokeWidth="2" />
                    <rect x="145" y="148" width="210" height="32" fill="#6D28D9" />
                    <rect x="145" y="180" width="210" height="8" fill="#D97706" />
                    <path d="M 150,106 L 165,98 L 365,98 L 355,106 Z" fill="#E8E0EE" />
                    <rect x="160" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="195" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="234" y="118" width="32" height="82" rx="2" fill="#F3EBF9" stroke="#958DA1" strokeWidth="1.5" />
                    <rect x="278" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="313" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <circle cx="185" cy="218" r="10" fill="#332F39" />
                    <circle cx="215" cy="218" r="10" fill="#332F39" />
                    <circle cx="295" cy="218" r="10" fill="#332F39" />
                    <circle cx="325" cy="218" r="10" fill="#332F39" />
                  </g>

                  {/* Gangway Connector */}
                  <rect x="355" y="114" width="12" height="90" fill="#4A4455" />

                  {/* Coach 2 (Middle) */}
                  <g>
                    <rect x="367" y="106" width="210" height="106" rx="8" fill="#FFFFFF" stroke="#CCC3D7" strokeWidth="2" />
                    <rect x="367" y="148" width="210" height="32" fill="#6D28D9" />
                    <rect x="367" y="180" width="210" height="8" fill="#D97706" />
                    <path d="M 372,106 L 387,98 L 587,98 L 577,106 Z" fill="#E8E0EE" />
                    <rect x="382" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="417" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="456" y="118" width="32" height="82" rx="2" fill="#F3EBF9" stroke="#958DA1" strokeWidth="1.5" />
                    <rect x="500" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="535" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <circle cx="407" cy="218" r="10" fill="#332F39" />
                    <circle cx="437" cy="218" r="10" fill="#332F39" />
                    <circle cx="517" cy="218" r="10" fill="#332F39" />
                    <circle cx="547" cy="218" r="10" fill="#332F39" />
                  </g>

                  {/* Gangway Connector */}
                  <rect x="577" y="114" width="12" height="90" fill="#4A4455" />

                  {/* Coach 1 (Driving Motor Cab - 3D Front Nose) */}
                  <g>
                    <path
                      d="M 589,106 L 775,106 C 795,106 812,126 818,162 L 822,212 L 589,212 Z"
                      fill="#FFFFFF"
                      stroke="#CCC3D7"
                      strokeWidth="2"
                    />
                    <path d="M 589,148 L 814,148 L 818,180 L 589,180 Z" fill="#6D28D9" />
                    <path d="M 589,180 L 818,180 L 820,188 L 589,188 Z" fill="#D97706" />
                    <path d="M 594,106 L 609,98 L 785,98 L 775,106 Z" fill="#E8E0EE" />
                    <path
                      d="M 760,114 L 792,114 C 802,124 806,136 808,144 L 760,144 Z"
                      fill="#1D1A24"
                    />
                    <circle cx="812" cy="196" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                    <rect x="606" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="645" y="118" width="32" height="82" rx="2" fill="#F3EBF9" stroke="#958DA1" strokeWidth="1.5" />
                    <rect x="690" y="120" width="26" height="22" rx="3" fill="#332F39" />
                    <rect x="724" y="120" width="24" height="22" rx="3" fill="#332F39" />
                    <circle cx="628" cy="218" r="10" fill="#332F39" />
                    <circle cx="658" cy="218" r="10" fill="#332F39" />
                    <circle cx="745" cy="218" r="10" fill="#332F39" />
                    <circle cx="775" cy="218" r="10" fill="#332F39" />
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* Station Timeline (Previous, Current, Upcoming) & Additional Train Info */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <article className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                Station Timeline (Fast Route)
              </h2>
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-primary"
              >
                62% Complete
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-low">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-3 h-3 rounded-full bg-light-outline" aria-hidden="true" />
                  <span
                    data-design-text-token="body-md"
                    className="font-body text-body-md text-light-on-surface-variant"
                  >
                    Thane (Departed)
                  </span>
                </div>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  7:14 PM
                </span>
              </div>

              <div className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-low">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-3 h-3 rounded-full bg-light-outline" aria-hidden="true" />
                  <span
                    data-design-text-token="body-md"
                    className="font-body text-body-md text-light-on-surface-variant"
                  >
                    Mulund (Departed)
                  </span>
                </div>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                >
                  7:20 PM
                </span>
              </div>

              <div className="flex items-center justify-between p-gutter-md rounded-md bg-light-primary/10 border border-light-primary">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="w-3.5 h-3.5 rounded-full bg-light-primary live-blink"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span
                      data-design-text-token="title-md"
                      className="font-title text-title-md text-light-primary"
                    >
                      Bhandup (Next Stop)
                    </span>
                    <span
                      data-design-text-token="body-sm"
                      className="font-body text-body-sm text-light-on-surface-variant"
                    >
                      Arriving in 3 min · Platform 3
                    </span>
                  </div>
                </div>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-primary tabular-nums"
                >
                  7:24 PM
                </span>
              </div>

              <div className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="w-3 h-3 rounded-full border-2 border-light-primary bg-light-surface-container-lowest"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Ghatkopar (Metro Interchange)
                  </span>
                </div>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface tabular-nums"
                >
                  7:31 PM
                </span>
              </div>

              <div className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="w-3 h-3 rounded-full border-2 border-light-primary bg-light-surface-container-lowest"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Kurla
                  </span>
                </div>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface tabular-nums"
                >
                  7:36 PM
                </span>
              </div>

              <div className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="w-3 h-3 rounded-full border-2 border-light-primary bg-light-surface-container-lowest"
                    aria-hidden="true"
                  />
                  <span
                    data-design-text-token="label-md"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Dadar
                  </span>
                </div>
                <span
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface tabular-nums"
                >
                  7:45 PM
                </span>
              </div>
            </div>
          </article>

          {/* Destination Lookup & Coach Crowd Overview (5 cols) */}
          <article className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <h2
                  data-design-text-token="headline-sm"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  Destination &amp; Fare Lookup
                </h2>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Check connecting trains, BEST buses, and fares from your current train.
                </p>
              </header>

              <div className="flex items-center gap-gutter-sm">
                <input
                  id="dest-lookup-input"
                  type="search"
                  value={destQuery}
                  onChange={(e) => setDestQuery(e.target.value)}
                  aria-label="Search destination"
                  className="flex-1 px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary"
                />
              </div>

              <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Alight at Kurla (7:36 PM)
                </span>
                <p
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Board BEST Bus 310 or C-305 from Kurla West. Est. bus fare ₹12 · 18 min to BKC.
                </p>
              </div>
            </div>

            <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Best coach right now:{" "}
                <strong className="text-crowd-low-text">C5 (38%)</strong>
              </span>
              <Link
                href="/crowd-detector"
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md"
                >
                  Inspect Coaches
                </span>
              </Link>
            </div>
          </article>
        </section>
      </main>
    </AppShell>
  );
}
