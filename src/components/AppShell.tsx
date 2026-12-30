"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: number;
}

const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/smart-selection", label: "Smart Train Selection", icon: "auto_awesome" },
  { href: "/live-tracking", label: "Live Train Tracking", icon: "route" },
  { href: "/railway-map", label: "Mumbai Railway Map", icon: "map" },
  { href: "/crowd-detector", label: "Coach Crowd Detector", icon: "groups" },
  { href: "/door-detector", label: "Local Door Detector", icon: "door_front" },
  { href: "/disruptions", label: "Disruption Alerts", icon: "warning", badge: 2 },
  { href: "/alternative-transport", label: "Alternative Transport", icon: "directions_bus" },
  { href: "/daily-routes", label: "My Daily Routes", icon: "bookmark" },
  { href: "/profile", label: "Profile & Settings", icon: "settings" },
];

const MOBILE_NAV_ITEMS = [
  { href: "/", label: "Home", icon: "dashboard" },
  { href: "/railway-map", label: "Map", icon: "map" },
  { href: "/live-tracking", label: "Live", icon: "route" },
  { href: "/crowd-detector", label: "Crowd", icon: "groups" },
  { href: "/disruptions", label: "Alerts", icon: "warning" },
];

interface AppShellProps {
  children: ReactNode;
  headerRight?: ReactNode;
  feedLabel?: string;
}

export function AppShell({ children, headerRight, feedLabel = "Simulated Demo Feed" }: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Collapsible Sidebar */}
      <aside
        id="desktop-sidebar"
        className={`hidden lg:flex lg:flex-col shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant transition-colors duration-state-change ${
          collapsed ? "lg:w-20" : "lg:w-72"
        }`}
      >
        <div className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <Link href="/" className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                train
              </span>
            </div>
            <div className={`sidebar-label flex flex-col ${collapsed ? "hidden" : ""}`}>
              <span
                data-design-text-token="title-md"
                className="font-title text-title-md text-light-on-surface"
              >
                LocalLens
              </span>
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Mumbai Suburban
              </span>
            </div>
          </Link>
          <button
            id="sidebar-toggle-btn"
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((prev) => !prev)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {collapsed ? "chevron_right" : "chevron_left"}
            </span>
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 p-gutter-md flex flex-col gap-gutter-xs"
        >
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? "flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary transition-colors duration-state-change"
                    : "flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change"
                }
              >
                <span className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[20px] shrink-0"
                    style={
                      isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span
                    data-design-text-token="label-lg"
                    className={`sidebar-label font-label text-label-lg ${
                      collapsed ? "hidden" : ""
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
                {item.badge !== undefined && (
                  <span
                    data-component-id="badge-numeric"
                    data-component-type="badge"
                    data-component-variant="numeric"
                    className={`sidebar-label inline-flex items-center justify-center min-w-[20px] h-[20px] px-gutter-xs rounded-full bg-light-error text-light-on-error tabular-nums ${
                      collapsed ? "hidden" : ""
                    }`}
                  >
                    <span
                      data-design-text-token="label-sm"
                      className="font-label text-label-sm"
                    >
                      {item.badge}
                    </span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-gutter-md border-t border-light-outline-variant">
          <Link
            href="/profile"
            className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md"
              >
                AK
              </span>
            </div>
            <div className={`sidebar-label flex flex-col ${collapsed ? "hidden" : ""}`}>
              <span
                data-design-text-token="label-md"
                className="font-label text-label-md text-light-on-surface"
              >
                Aarav Kulkarni
              </span>
              <span
                data-design-text-token="body-sm"
                className="font-body text-body-sm text-light-on-surface-variant"
              >
                Central Line · Thane
              </span>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-0">
        {/* Top App Header */}
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <Link href="/" className="flex items-center gap-gutter-sm lg:hidden">
            <div className="w-8 h-8 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                train
              </span>
            </div>
            <span
              data-design-text-token="title-md"
              className="font-title text-title-md text-light-on-surface"
            >
              LocalLens
            </span>
          </Link>

          <div className="hidden lg:flex flex-col">
            <span
              data-design-text-token="body-sm"
              className="font-body text-body-sm text-light-on-surface-variant"
            >
              Don&apos;t Just Catch the Train. Make the Right Journey.
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant">
              <span
                className="w-2 h-2 rounded-full bg-crowd-low live-blink"
                aria-hidden="true"
              />
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm"
              >
                {feedLabel}
              </span>
            </span>
            {headerRight}
          </div>
        </header>

        {children}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-sm py-gutter-xs grid grid-cols-5 gap-gutter-xs"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                isActive
                  ? "flex flex-col items-center justify-center py-gutter-xs text-light-primary"
                  : "flex flex-col items-center justify-center py-gutter-xs text-light-on-surface-variant"
              }
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={
                  isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                }
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span
                data-design-text-token="label-sm"
                className="font-label text-label-sm"
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
