"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function OnboardingPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"signin" | "onboard">("signin");
  const [showPw, setShowPw] = useState(false);
  const [feedback, setFeedback] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(true);
    setTimeout(() => router.push("/"), 700);
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-gutter-md lg:p-gutter-xl gap-gutter-lg">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center gap-gutter-xs">
        <div className="w-12 h-12 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
          <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
            train
          </span>
        </div>
        <h1
          data-design-text-token="headline-lg"
          className="font-headline text-headline-lg text-light-on-surface"
        >
          LocalLens
        </h1>
        <p
          data-design-text-token="body-md"
          className="font-body text-body-md text-light-on-surface-variant"
        >
          Don&apos;t Just Catch the Train. Make the Right Journey.
        </p>
      </div>

      {/* Centered Auth & Onboarding Card */}
      <section className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg lg:p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container-low border border-light-outline-variant">
          <button
            type="button"
            onClick={() => setTab("signin")}
            className={
              tab === "signin"
                ? "auth-tab px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
                : "auth-tab px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant font-label text-label-md hover:text-light-on-surface"
            }
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab("onboard")}
            className={
              tab === "onboard"
                ? "auth-tab px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
                : "auth-tab px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant font-label text-label-md hover:text-light-on-surface"
            }
          >
            New Commuter
          </button>
        </div>

        {/* Sign In Panel */}
        <form
          id="signin-panel"
          onSubmit={handleSubmit}
          className="flex flex-col gap-gutter-md"
          hidden={tab !== "signin"}
        >
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="auth-email"
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              defaultValue="aarav.kulkarni@commuter.in"
              placeholder="you@example.com"
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label
                htmlFor="auth-password"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Password
              </label>
              <a
                href="#reset-password"
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <input
                id="auth-password"
                type={showPw ? "text" : "password"}
                defaultValue="••••••••••"
                className="w-full pl-gutter-md pr-10 py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              />
              <button
                id="toggle-pw-btn"
                type="button"
                aria-label="Show password"
                onClick={() => setShowPw((p) => !p)}
                className="absolute inset-y-0 right-0 px-gutter-sm flex items-center text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {showPw ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-10 px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            Sign In to LocalLens
          </button>

          <div className="flex items-center gap-gutter-sm">
            <span className="flex-1 h-px bg-light-outline-variant" />
            <span
              data-design-text-token="label-sm"
              className="font-label text-label-sm text-light-on-surface-variant"
            >
              or continue with
            </span>
            <span className="flex-1 h-px bg-light-outline-variant" />
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={handleSubmit}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
            >
              Google
            </button>
            <Link
              href="/"
              className="px-gutter-md py-gutter-sm rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:opacity-90 text-center"
            >
              Demo Mode
            </Link>
          </div>
        </form>

        {/* New Commuter Onboarding Panel */}
        <form
          id="onboard-panel"
          onSubmit={handleSubmit}
          className="flex flex-col gap-gutter-md"
          hidden={tab !== "onboard"}
        >
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="ob-name"
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface"
            >
              Your Name
            </label>
            <input
              id="ob-name"
              type="text"
              placeholder="e.g. Aarav Kulkarni"
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
            />
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="ob-line"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Primary Line
              </label>
              <select
                id="ob-line"
                defaultValue="central"
                className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                <option value="central">Central Line</option>
                <option value="western">Western Line</option>
                <option value="harbour">Harbour Line</option>
              </select>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="ob-station"
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Home Station
              </label>
              <select
                id="ob-station"
                defaultValue="Thane"
                className="w-full px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
              >
                <option value="Thane">Thane (TNA)</option>
                <option value="Ghatkopar">Ghatkopar (GC)</option>
                <option value="Dadar">Dadar (DR)</option>
                <option value="Andheri">Andheri (ADH)</option>
                <option value="CSMT">CSMT</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="ob-class"
              data-design-text-token="label-md"
              className="font-label text-label-md text-light-on-surface"
            >
              Preferred Coach Class
            </label>
            <select
              id="ob-class"
              defaultValue="general"
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
            >
              <option value="general">Second Class (General)</option>
              <option value="first">First Class</option>
              <option value="ladies">Ladies Special / Coach</option>
              <option value="ac">AC Local</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full min-h-10 px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            Save Profile &amp; Start
          </button>
        </form>

        {feedback && (
          <p
            id="auth-feedback"
            data-design-text-token="body-sm"
            className="font-body text-body-sm text-crowd-low-text text-center"
          >
            Signed in with simulated commuter profile. Opening your dashboard…
          </p>
        )}
      </section>

      <p
        data-design-text-token="body-sm"
        className="font-body text-body-sm text-light-on-surface-variant text-center"
      >
        LocalLens PWA · Mumbai Suburban Rail Assistant (Simulated Demo Mode)
      </p>
    </main>
  );
}
