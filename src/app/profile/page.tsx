"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";

export default function ProfileSettingsPage() {
  const [line, setLine] = useState("central");
  const [coachType, setCoachType] = useState("general");
  const [crowdAlerts, setCrowdAlerts] = useState(true);
  const [autoAlt, setAutoAlt] = useState(true);
  const [offlineCache, setOfflineCache] = useState(true);
  const [savedToast, setSavedToast] = useState(false);

  function handleSave() {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  }

  return (
    <AppShell>
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-col gap-gutter-xs">
          <h1
            data-design-text-token="headline-lg"
            className="font-headline text-headline-lg text-light-on-surface"
          >
            Profile &amp; Settings
          </h1>
          <p
            data-design-text-token="body-md"
            className="font-body text-body-md text-light-on-surface-variant"
          >
            Manage your commuter pass profile, crowd alert thresholds, and offline PWA preferences.
          </p>
        </section>

        {/* Commuter Identity Block */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm"
              >
                AK
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span
                data-design-text-token="headline-sm"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                Aarav Kulkarni
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                aarav.kulkarni@commuter.in · Home Station: Thane (TNA)
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-label text-label-sm">
                  Central Line
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm">
                  Quarterly Season Pass
                </span>
              </div>
            </div>
          </div>
          {savedToast && (
            <span
              id="save-toast"
              className="px-gutter-md py-gutter-xs rounded-full bg-crowd-low-surface text-crowd-low-text font-label text-label-sm"
            >
              Preferences saved
            </span>
          )}
        </section>

        {/* Commute & Alert Preferences */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2
            data-design-text-token="headline-sm"
            className="font-headline text-headline-sm text-light-on-surface"
          >
            Commute Preferences
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="ps-line"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Primary Railway Line
              </label>
              <select
                id="ps-line"
                value={line}
                onChange={(e) => setLine(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                <option value="central">Central Line</option>
                <option value="western">Western Line</option>
                <option value="harbour">Harbour Line</option>
              </select>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="ps-coach-type"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Preferred Coach Class
              </label>
              <select
                id="ps-coach-type"
                value={coachType}
                onChange={(e) => setCoachType(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                <option value="general">Second Class (General)</option>
                <option value="first">First Class</option>
                <option value="ladies">Ladies Special / Coach</option>
                <option value="ac">AC Local</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-light-outline-variant">
            <label className="py-gutter-md flex items-center justify-between gap-gutter-md cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  Preferred Coach Crowd Alerts
                </span>
                <span
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Notify 15 minutes before departure if your saved coach exceeds 70% occupancy.
                </span>
              </div>
              <input
                type="checkbox"
                checked={crowdAlerts}
                onChange={(e) => setCrowdAlerts(e.target.checked)}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary"
              />
            </label>

            <label className="py-gutter-md flex items-center justify-between gap-gutter-md cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  Auto-Suggest Alternative Transport
                </span>
                <span
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Show BEST bus, auto, and Rapido options automatically during delays over 10 minutes.
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoAlt}
                onChange={(e) => setAutoAlt(e.target.checked)}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary"
              />
            </label>

            <label className="py-gutter-md flex items-center justify-between gap-gutter-md cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span
                  data-design-text-token="title-md"
                  className="font-title text-title-md text-light-on-surface"
                >
                  Offline PWA Timetable Cache
                </span>
                <span
                  data-design-text-token="body-sm"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  Keep Central, Western, and Harbour timetables available in low-signal tunnels.
                </span>
              </div>
              <input
                type="checkbox"
                checked={offlineCache}
                onChange={(e) => setOfflineCache(e.target.checked)}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              id="save-prefs-btn"
              type="button"
              onClick={handleSave}
              className="px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              Save Preferences
            </button>
          </div>
        </section>

        {/* Data Transparency & Account Actions */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span
              data-design-text-token="title-md"
              className="font-title text-title-md text-light-on-surface"
            >
              Demo Data Notice
            </span>
            <span
              data-design-text-token="body-sm"
              className="font-body text-body-sm text-light-on-surface-variant"
            >
              Crowd percentages, train speeds, and disruption alerts are realistic simulated estimates for demonstration.
            </span>
          </div>
          <button
            type="button"
            className="px-gutter-md py-gutter-sm rounded-md bg-light-error-container text-light-on-error-container font-label text-label-md hover:opacity-90 shrink-0"
          >
            Reset Saved Routes
          </button>
        </section>
      </main>
    </AppShell>
  );
}
