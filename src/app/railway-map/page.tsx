"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";

type LineId = "central" | "western" | "harbour" | "all";

interface MapStation {
  id: string;
  name: string;
  code: string;
  line: "central" | "western" | "harbour";
  x: number;
  y: number;
  platforms: string;
  desc: string;
  upcoming: { time: string; label: string; pf: string }[];
}

const MAP_STATIONS: MapStation[] = [
  {
    id: "CSMT",
    name: "CSMT",
    code: "CSMT",
    line: "central",
    x: 155,
    y: 565,
    platforms: "18 Platforms",
    desc: "Historic terminus for Central and Harbour line suburban services.",
    upcoming: [
      { time: "7:32 PM", label: "Kalyan Fast", pf: "PF 4" },
      { time: "7:36 PM", label: "Thane Slow", pf: "PF 2" },
    ],
  },
  {
    id: "DR",
    name: "Dadar",
    code: "DR",
    line: "central",
    x: 205,
    y: 345,
    platforms: "14 Platforms",
    desc: "Busiest interchange linking Central and Western suburban lines.",
    upcoming: [
      { time: "7:35 PM", label: "CSMT Fast", pf: "PF 3" },
      { time: "7:40 PM", label: "Kalyan Slow", pf: "PF 1" },
    ],
  },
  {
    id: "CLA",
    name: "Kurla",
    code: "CLA",
    line: "central",
    x: 305,
    y: 340,
    platforms: "8 Platforms",
    desc: "Major junction connecting Central and Harbour corridors toward BKC.",
    upcoming: [
      { time: "7:36 PM", label: "CSMT Fast", pf: "PF 5" },
      { time: "7:42 PM", label: "Panvel Slow", pf: "PF 7" },
    ],
  },
  {
    id: "GC",
    name: "Ghatkopar",
    code: "GC",
    line: "central",
    x: 378,
    y: 302,
    platforms: "4 Platforms",
    desc: "High-volume Metro Line 1 interchange with Fast and Slow halts.",
    upcoming: [
      { time: "7:31 PM", label: "CSMT Fast", pf: "PF 2" },
      { time: "7:39 PM", label: "Thane Slow", pf: "PF 3" },
    ],
  },
  {
    id: "MLND",
    name: "Mulund",
    code: "MLND",
    line: "central",
    x: 528,
    y: 202,
    platforms: "4 Platforms",
    desc: "Fast corridor halt just south of the Thane municipal border.",
    upcoming: [
      { time: "7:28 PM", label: "CSMT Fast", pf: "PF 4" },
      { time: "7:34 PM", label: "Kalyan Fast", pf: "PF 3" },
    ],
  },
  {
    id: "TNA",
    name: "Thane",
    code: "TNA",
    line: "central",
    x: 592,
    y: 155,
    platforms: "10 Platforms",
    desc: "Major Central Line junction connecting Fast, Slow, and Trans-Harbour services.",
    upcoming: [
      { time: "7:38 PM", label: "CSMT Fast (#90412)", pf: "PF 5" },
      { time: "7:43 PM", label: "CSMT Slow (#90418)", pf: "PF 2" },
    ],
  },
  {
    id: "KYN",
    name: "Kalyan",
    code: "KYN",
    line: "central",
    x: 745,
    y: 60,
    platforms: "8 Platforms",
    desc: "Northern bifurcation hub toward Kasara and Karjat lines.",
    upcoming: [
      { time: "7:26 PM", label: "CSMT Fast", pf: "PF 1" },
      { time: "7:33 PM", label: "Dadar Slow", pf: "PF 2" },
    ],
  },
  {
    id: "CCG",
    name: "Churchgate",
    code: "CCG",
    line: "western",
    x: 110,
    y: 565,
    platforms: "4 Platforms",
    desc: "Southern Western Line terminus near Marine Drive and Nariman Point.",
    upcoming: [
      { time: "7:30 PM", label: "Borivali Fast", pf: "PF 2" },
      { time: "7:34 PM", label: "Virar AC Fast", pf: "PF 3" },
    ],
  },
  {
    id: "ADH",
    name: "Andheri",
    code: "ADH",
    line: "western",
    x: 195,
    y: 220,
    platforms: "9 Platforms",
    desc: "Key Western Line & Metro Line 1 hub serving MIDC and SEEPZ.",
    upcoming: [
      { time: "7:32 PM", label: "Churchgate Fast", pf: "PF 4" },
      { time: "7:37 PM", label: "Borivali Slow", pf: "PF 5" },
    ],
  },
  {
    id: "BVI",
    name: "Borivali",
    code: "BVI",
    line: "western",
    x: 185,
    y: 60,
    platforms: "10 Platforms",
    desc: "Major northern Western Line terminus for Fast and AC locals.",
    upcoming: [
      { time: "7:29 PM", label: "Churchgate Fast", pf: "PF 6" },
      { time: "7:35 PM", label: "Dadar Slow", pf: "PF 3" },
    ],
  },
  {
    id: "VSH",
    name: "Vashi",
    code: "VSH",
    line: "harbour",
    x: 475,
    y: 350,
    platforms: "4 Platforms",
    desc: "Navi Mumbai gateway on Harbour and Trans-Harbour lines.",
    upcoming: [
      { time: "7:34 PM", label: "CSMT Slow", pf: "PF 2" },
      { time: "7:40 PM", label: "Thane TH", pf: "PF 1" },
    ],
  },
  {
    id: "PNVL",
    name: "Panvel",
    code: "PNVL",
    line: "harbour",
    x: 645,
    y: 380,
    platforms: "7 Platforms",
    desc: "Southern Navi Mumbai terminal linking Harbour and Konkan routes.",
    upcoming: [
      { time: "7:30 PM", label: "CSMT Harbour", pf: "PF 2" },
      { time: "7:41 PM", label: "Thane TH", pf: "PF 3" },
    ],
  },
];

const ACTIVE_TRAINS = [
  { id: "90412", x: 546, y: 189, label: "90412 · Fast", speed: "64 km/h", color: "#6D28D9" },
  { id: "90418", x: 352, y: 318, label: "90418 · Slow", speed: "46 km/h", color: "#6D28D9" },
  { id: "91022", x: 192, y: 278, label: "91022 · WR Fast", speed: "58 km/h", color: "#2563EB" },
  { id: "98104", x: 432, y: 342, label: "98104 · HR", speed: "42 km/h", color: "#0D9488" },
];

export default function MumbaiRailwayMapPage() {
  const [activeLine, setActiveLine] = useState<LineId>("central");
  const [selectedStationId, setSelectedStationId] = useState("TNA");
  const [sourceStation, setSourceStation] = useState("Thane (TNA)");
  const [destStation, setDestStation] = useState("Dadar (DR)");
  const [zoom, setZoom] = useState(1);

  const selectedStation =
    MAP_STATIONS.find((s) => s.id === selectedStationId) ?? MAP_STATIONS[5];

  const lineBtnClass = (line: LineId, activeColor: string) =>
    activeLine === line
      ? `line-filter-btn px-gutter-md py-gutter-xs rounded-md ${activeColor} text-light-on-primary font-label text-label-md transition-colors duration-state-change`
      : "line-filter-btn px-gutter-md py-gutter-xs rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-state-change";

  const lineOpacity = (line: "central" | "western" | "harbour") =>
    activeLine === "all" || activeLine === line ? 1 : 0.25;

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Page Title & Line Filters */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              Mumbai Suburban Railway Map
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              Click any station to inspect upcoming trains or set your source and destination.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            <button
              type="button"
              onClick={() => setActiveLine("central")}
              className={lineBtnClass("central", "bg-line-central")}
            >
              Central Line
            </button>
            <button
              type="button"
              onClick={() => setActiveLine("western")}
              className={lineBtnClass("western", "bg-line-western")}
            >
              Western Line
            </button>
            <button
              type="button"
              onClick={() => setActiveLine("harbour")}
              className={lineBtnClass("harbour", "bg-line-harbour")}
            >
              Harbour Line
            </button>
            <button
              type="button"
              onClick={() => setActiveLine("all")}
              className={lineBtnClass("all", "bg-light-primary")}
            >
              All Lines
            </button>
          </div>
        </section>

        {/* Selected Route Summary Bar */}
        <section
          aria-label="Selected route from map"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-wrap items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                From:
              </span>
              <span
                id="map-source-badge"
                className="px-gutter-sm py-gutter-xs rounded-md bg-light-primary/10 text-light-primary font-label text-label-md"
              >
                {sourceStation}
              </span>
            </div>
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              arrow_forward
            </span>
            <div className="flex items-center gap-gutter-xs">
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                To:
              </span>
              <span
                id="map-dest-badge"
                className="px-gutter-sm py-gutter-xs rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
              >
                {destStation}
              </span>
            </div>
            <span
              id="map-route-stats"
              data-design-text-token="body-sm"
              className="font-body text-body-sm text-light-on-surface-variant tabular-nums"
            >
              Fast: 22 min · Slow: 31 min · Est. Fare ₹15
            </span>
          </div>
          <Link
            href="/smart-selection"
            className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0"
          >
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md"
            >
              Compare Trains
            </span>
          </Link>
        </section>

        {/* Main Map + Station Inspector Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Interactive Mumbai Railway Network Map (8 cols) */}
          <div className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm flex flex-col overflow-hidden">
            {/* Map Toolbar */}
            <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex items-center gap-gutter-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-line-central" aria-hidden="true" />
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-light-on-surface">
                    Central
                  </span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-line-western" aria-hidden="true" />
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-light-on-surface">
                    Western
                  </span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-line-harbour" aria-hidden="true" />
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-light-on-surface">
                    Harbour
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-gutter-xs">
                <button
                  id="zoom-out-btn"
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                  className="w-8 h-8 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    remove
                  </span>
                </button>
                <span
                  id="zoom-level-label"
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant px-gutter-xs tabular-nums"
                >
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  id="zoom-in-btn"
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                  className="w-8 h-8 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add
                  </span>
                </button>
                <button
                  id="zoom-reset-btn"
                  type="button"
                  onClick={() => setZoom(1)}
                  className="px-gutter-sm h-8 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* SVG Corridor Map Canvas */}
            <div className="relative bg-light-surface-container-low min-h-[540px] overflow-auto flex items-center justify-center p-gutter-md">
              <svg
                id="mumbai-rail-svg"
                viewBox="0 0 820 620"
                className="w-full h-auto max-w-full transition-transform duration-state-change"
                style={{ transformOrigin: "center center", transform: `scale(${zoom})` }}
              >
                <path
                  d="M 90,590 L 145,590 L 185,510 L 210,430 L 285,370 L 395,280 L 490,195 L 545,120 L 450,40 L 260,40 L 175,180 L 130,360 L 95,490 Z"
                  fill="#FFFFFF"
                  stroke="#E8E0EE"
                  strokeWidth="2"
                />
                <text x="120" y="570" fill="#7B7486" fontSize="11" fontFamily="Instrument Sans, sans-serif">
                  Back Bay
                </text>
                <text x="530" y="290" fill="#7B7486" fontSize="11" fontFamily="Instrument Sans, sans-serif">
                  Thane Creek
                </text>

                {/* Western Line */}
                <g id="layer-western" opacity={lineOpacity("western")}>
                  <path
                    d="M 110,565 L 118,530 L 128,495 L 138,465 L 150,435 L 165,405 L 180,375 L 205,345 L 215,310 L 205,270 L 195,220 L 188,165 L 185,110 L 185,60"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Harbour Line */}
                <g id="layer-harbour" opacity={lineOpacity("harbour")}>
                  <path
                    d="M 155,565 L 175,540 L 195,515 L 220,480 L 250,440 L 278,395 L 305,355 L 345,335 L 405,335 L 475,350 L 555,365 L 645,380"
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Central Line */}
                <g id="layer-central" opacity={lineOpacity("central")}>
                  <path
                    d="M 155,565 L 175,540 L 195,515 L 202,482 L 204,455 L 205,428 L 205,400 L 205,345 L 235,340 L 268,340 L 305,340 L 342,322 L 378,302 L 412,282 L 444,262 L 474,242 L 502,222 L 528,202 L 558,178 L 592,155 L 626,132 L 660,110 L 700,85 L 745,60"
                    fill="none"
                    stroke="#6D28D9"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Station Markers */}
                <g id="stations-layer">
                  {MAP_STATIONS.map((s) => {
                    const isSelected = s.id === selectedStationId;
                    const stroke =
                      s.line === "central"
                        ? "#6D28D9"
                        : s.line === "western"
                        ? "#2563EB"
                        : "#0D9488";
                    return (
                      <g
                        key={s.id}
                        onClick={() => setSelectedStationId(s.id)}
                        className="cursor-pointer"
                        opacity={lineOpacity(s.line)}
                      >
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r={isSelected ? 10 : 7}
                          fill={isSelected ? stroke : "#FFFFFF"}
                          stroke={stroke}
                          strokeWidth="3"
                        />
                        <text
                          x={s.x + 12}
                          y={s.y + 4}
                          fill="#1D1A24"
                          fontSize="11"
                          fontWeight="600"
                          fontFamily="Instrument Sans, sans-serif"
                        >
                          {s.name}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Live Moving Trains */}
                <g id="trains-layer">
                  {ACTIVE_TRAINS.map((t) => (
                    <g key={t.id}>
                      <circle
                        cx={t.x}
                        cy={t.y}
                        r="8"
                        fill={t.color}
                        opacity="0.25"
                        className="live-blink"
                      />
                      <circle cx={t.x} cy={t.y} r="4.5" fill={t.color} />
                    </g>
                  ))}
                </g>
              </svg>
            </div>
          </div>

          {/* Station Inspector & Live Trains Panel (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    id="station-line-pill"
                    className="inline-flex items-center self-start px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-label text-label-sm"
                  >
                    {selectedStation.line === "central"
                      ? "Central Line"
                      : selectedStation.line === "western"
                      ? "Western Line"
                      : "Harbour Line"}
                  </span>
                  <h2
                    id="station-name-title"
                    data-design-text-token="headline-sm"
                    className="font-headline text-headline-sm text-light-on-surface"
                  >
                    {selectedStation.name} ({selectedStation.code})
                  </h2>
                </div>
                <span
                  id="station-platforms"
                  data-design-text-token="mono-md"
                  className="font-mono text-mono-md text-light-on-surface-variant"
                >
                  {selectedStation.platforms}
                </span>
              </header>

              <p
                id="station-info-desc"
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                {selectedStation.desc}
              </p>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  id="set-source-btn"
                  type="button"
                  onClick={() =>
                    setSourceStation(`${selectedStation.name} (${selectedStation.code})`)
                  }
                  className="px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  Set as Source
                </button>
                <button
                  id="set-dest-btn"
                  type="button"
                  onClick={() =>
                    setDestStation(`${selectedStation.name} (${selectedStation.code})`)
                  }
                  className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  Set Destination
                </button>
              </div>

              <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
                <span
                  data-design-text-token="label-md"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Upcoming Trains at Station
                </span>
                <div id="station-upcoming-list" className="flex flex-col gap-gutter-xs">
                  {selectedStation.upcoming.map((u) => (
                    <div
                      key={`${selectedStation.id}-${u.time}`}
                      className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-low"
                    >
                      <span className="font-label text-label-md text-light-on-surface">
                        {u.label}
                      </span>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {u.time} · {u.pf}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* Active Trains Telemetry Card */}
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between">
                <h2
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  Active Trains on Map
                </h2>
                <span
                  data-design-text-token="label-sm"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Simulated
                </span>
              </header>
              <div id="active-trains-list" className="flex flex-col gap-gutter-xs">
                {ACTIVE_TRAINS.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-low"
                  >
                    <span className="font-label text-label-md text-light-on-surface">
                      {t.label}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {t.speed}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
