"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";

const COACH_LIST = [
  { id: "C1", crowd: 72, zone: "Zone A · Pillar 2", desc: "Opposite Footbridge South. Aligns with Coach C1 Door 1." },
  { id: "C2", crowd: 88, zone: "Zone A · Pillar 3", desc: "Near South staircase landing. Expect brisk boarding." },
  { id: "C3", crowd: 54, zone: "Zone A · Pillar 4", desc: "First Class alignment strip marked in maroon." },
  { id: "C4", crowd: 82, zone: "Zone B · Pillar 5", desc: "South of Central Escalator. Aligns with Coach C4 Door 2." },
  { id: "C5", crowd: 38, zone: "Zone B · Pillar 7", desc: "12 meters south of Footbridge North. Aligns directly with Coach C5 Door 2 when the 7:38 PM CSMT Fast halts." },
  { id: "C6", crowd: 61, zone: "Zone B · Pillar 8", desc: "Directly in front of Central Escalator exit." },
  { id: "C7", crowd: 84, zone: "Zone C · Pillar 9", desc: "Heavy boarding zone; consider shifting 10m to C5." },
  { id: "C8", crowd: 29, zone: "Zone C · Pillar 10", desc: "Divyang & Senior Citizen ramp-accessible door." },
  { id: "C9", crowd: 79, zone: "Zone C · Pillar 11", desc: "North of Central Escalator landing." },
  { id: "C10", crowd: 48, zone: "Zone D · Pillar 12", desc: "First Class northern compartment alignment." },
  { id: "C11", crowd: 35, zone: "Zone D · Pillar 13", desc: "Calm boarding near Footbridge North far edge." },
  { id: "C12", crowd: 65, zone: "Zone D · Pillar 14", desc: "Front Ladies coach alignment marker." },
] as const;

export default function LocalDoorDetectorPage() {
  const [station, setStation] = useState("Thane · PF 5");
  const [selectedCoachId, setSelectedCoachId] = useState("C5");

  const selected =
    COACH_LIST.find((c) => c.id === selectedCoachId) ?? COACH_LIST[4];
  const selectedIdx = COACH_LIST.findIndex((c) => c.id === selectedCoachId);
  const markerX = 24 + selectedIdx * 78 + 35;

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              data-design-text-token="headline-lg"
              className="font-headline text-headline-lg text-light-on-surface"
            >
              Local Door Detector
            </h1>
            <p
              data-design-text-token="body-md"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              See where each coach door stops on the platform so you can stand at the exact boarding spot.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              id="dd-station"
              aria-label="Select station platform"
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md"
            >
              <option value="Thane · PF 5">Thane · Platform 5</option>
              <option value="Dadar · PF 3">Dadar · Platform 3</option>
              <option value="Ghatkopar · PF 2">Ghatkopar · Platform 2</option>
            </select>
            <select
              id="dd-coach"
              aria-label="Select target coach"
              value={selectedCoachId}
              onChange={(e) => setSelectedCoachId(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md"
            >
              <option value="C1">Coach C1 (Ladies)</option>
              <option value="C3">Coach C3 (First Class)</option>
              <option value="C5">Coach C5 (General · Low Crowd)</option>
              <option value="C7">Coach C7 (General)</option>
              <option value="C11">Coach C11 (General · Low Crowd)</option>
            </select>
          </div>
        </section>

        {/* Standing Recommendation Banner */}
        <section className="bg-crowd-low-surface border border-crowd-low rounded-lg p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[24px] text-crowd-low-text shrink-0"
              aria-hidden="true"
            >
              place
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2
                id="dd-rec-title"
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm text-crowd-low-text"
              >
                Stand at {selected.zone} ({station})
              </h2>
              <p
                id="dd-rec-desc"
                data-design-text-token="body-md"
                className="font-body text-body-md text-crowd-low-text"
              >
                {selected.desc}
              </p>
            </div>
          </div>
          <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-crowd-low-text font-mono text-mono-md shrink-0 tabular-nums">
            Door 2 · {selected.crowd}% Crowd
          </span>
        </section>

        {/* Platform & Track Alignment Diagram */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2
              data-design-text-token="title-md"
              className="font-title text-title-md text-light-on-surface"
            >
              Platform &amp; Coach Door Alignment (12-Coach Stop)
            </h2>
            <span
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-primary"
            >
              Train Direction: Towards CSMT →
            </span>
          </header>

          <div className="overflow-x-auto">
            <svg viewBox="0 0 960 240" className="w-full min-w-[720px] h-auto block">
              {/* Railway Track & Ties */}
              <rect x="10" y="20" width="940" height="56" rx="6" fill="#EDE5F3" />
              <line x1="10" y1="36" x2="950" y2="36" stroke="#7B7486" strokeWidth="3" />
              <line x1="10" y1="60" x2="950" y2="60" stroke="#7B7486" strokeWidth="3" />

              {/* 12 Coaches on Track */}
              <g id="dd-train-coaches">
                {COACH_LIST.map((c, idx) => {
                  const x = 24 + idx * 78;
                  const active = c.id === selectedCoachId;
                  const fill = active
                    ? "#16A34A"
                    : c.crowd <= 45
                    ? "#DCFCE7"
                    : c.crowd <= 72
                    ? "#DBEAFE"
                    : "#FEE2E2";
                  const stroke = active
                    ? "#14532D"
                    : c.crowd <= 45
                    ? "#16A34A"
                    : c.crowd <= 72
                    ? "#2563EB"
                    : "#DC2626";
                  const textColor = active ? "#FFFFFF" : "#1D1A24";
                  return (
                    <g
                      key={c.id}
                      onClick={() => setSelectedCoachId(c.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y="26"
                        width="70"
                        height="44"
                        rx="6"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={active ? "3" : "1.5"}
                      />
                      <text
                        x={x + 35}
                        y="46"
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="Source Code Pro, monospace"
                        fontSize="12"
                        fontWeight="600"
                      >
                        {c.id}
                      </text>
                      <text
                        x={x + 35}
                        y="61"
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="Instrument Sans, sans-serif"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {c.crowd}%
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Platform Slab */}
              <rect
                x="10"
                y="96"
                width="940"
                height="120"
                rx="8"
                fill="#F9F1FF"
                stroke="#CCC3D7"
                strokeWidth="2"
              />
              {/* Yellow Safety Line */}
              <line
                x1="14"
                y1="104"
                x2="946"
                y2="104"
                stroke="#D97706"
                strokeWidth="3"
                strokeDasharray="10,6"
              />

              {/* Platform Landmarks */}
              <g
                fill="#4A4455"
                fontFamily="Instrument Sans, sans-serif"
                fontSize="11"
                fontWeight="600"
              >
                <rect x="90" y="182" width="110" height="24" rx="4" fill="#E8E0EE" />
                <text x="145" y="198" textAnchor="middle">
                  Footbridge South
                </text>

                <rect x="415" y="182" width="120" height="24" rx="4" fill="#E8E0EE" />
                <text x="475" y="198" textAnchor="middle">
                  Central Escalator
                </text>

                <rect x="650" y="182" width="120" height="24" rx="4" fill="#E8E0EE" />
                <text x="710" y="198" textAnchor="middle">
                  Footbridge North
                </text>
              </g>

              {/* Highlighted Stand Here Marker */}
              <g id="dd-stand-marker">
                <line
                  x1={markerX}
                  y1="72"
                  x2={markerX}
                  y2="122"
                  stroke="#16A34A"
                  strokeWidth="3"
                  strokeDasharray="4,3"
                />
                <circle
                  cx={markerX}
                  cy="134"
                  r="11"
                  fill="#16A34A"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
                <rect
                  x={Math.max(16, Math.min(820, markerX - 60))}
                  y="150"
                  width="120"
                  height="22"
                  rx="11"
                  fill="#14532D"
                />
                <text
                  x={Math.max(76, Math.min(880, markerX))}
                  y="165"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="Instrument Sans, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                >
                  Stand Here ({selected.id})
                </text>
              </g>
            </svg>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
