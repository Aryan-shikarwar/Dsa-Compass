"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CompassIcon,
  MenuIcon,
  XIcon,
} from "@/components/ui/icons";
import { AiGuideButton } from "@/components/ai/ai-guide-modal";
import { PotdFireButton } from "@/components/potd/potd-modal";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BranchedMenu } from "./BranchedMenu";
import {
  DSA_ACCOUNT_LINKS,
  DSA_NAV_SECTIONS,
  DSA_STANDALONE_NAV,
} from "./dsa-nav-config";

const SIDEBAR_PREF_KEY = "dsa-compass-sidebar-collapsed";
const SIDEBAR_PREF_EVENT = "dsa-compass-sidebar-pref-change";

function subscribeSidebarPref(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SIDEBAR_PREF_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SIDEBAR_PREF_EVENT, cb);
  };
}

function getSidebarPrefSnapshot(): "true" | "false" | null {
  try {
    const val = window.localStorage.getItem(SIDEBAR_PREF_KEY);
    return val === "true" || val === "false" ? val : null;
  } catch {
    return null;
  }
}

function getSidebarPrefServerSnapshot(): null {
  return null;
}

function isCodingWorkspaceRoute(pathname: string): boolean {
  return pathname.startsWith("/problems/") || pathname.startsWith("/competitive/");
}

interface AppShellProps {
  children: React.ReactNode;
  footer: React.ReactNode;
}

export function AppShell({ children, footer }: AppShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const savedPref = useSyncExternalStore(
    subscribeSidebarPref,
    getSidebarPrefSnapshot,
    getSidebarPrefServerSnapshot
  );

  const drawerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // Close mobile drawer automatically upon route change
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
  }

  // Collapse automatically on dense coding workspaces unless user explicitly pinned preference
  const sidebarCollapsed =
    savedPref !== null ? savedPref === "true" : isCodingWorkspaceRoute(pathname);

  const toggleDesktopCollapse = () => {
    const next = !sidebarCollapsed;
    try {
      window.localStorage.setItem(SIDEBAR_PREF_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_PREF_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  };

  // Mobile drawer accessibility: Escape close, background scroll lock, focus management
  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const firstFocusable = drawerRef.current?.querySelector<HTMLElement>(
      'a[href], button:not([disabled])'
    );
    firstFocusable?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  return (
    <div className="flex min-h-screen w-full">
      {/* Skip to Main Content */}
      <a
        href="#main-content"
        className="focus-ring sr-only text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#e0ad5f] focus:px-4 focus:py-2 focus:text-[#171613]"
      >
        Skip to main content
      </a>

      {/* Desktop Persistent Warm Espresso BranchedMenu Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        style={{ width: sidebarCollapsed ? "64px" : "250px" }}
        className="sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-[#2c2822] bg-[#171613] text-[#f3ede2] transition-[width] duration-200 ease-out lg:flex"
      >
        {/* Brand Header */}
        <div
          className={`flex h-15 shrink-0 items-center border-b border-[#2c2822] ${
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link
            href="/"
            aria-label="DSA Compass Home"
            className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-[#e0ad5f]"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#1f6f5b] text-[#faf8f4]">
              <CompassIcon size={17} />
            </div>
            {!sidebarCollapsed && (
              <span className="truncate font-[family-name:var(--font-display)] text-[17px] font-medium tracking-tight text-[#f3ede2]">
                DSA Compass
              </span>
            )}
          </Link>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleDesktopCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#aba395] transition-colors hover:bg-[#23211c] hover:text-[#f3ede2] focus-visible:outline-2 focus-visible:outline-[#e0ad5f]"
            >
              <ChevronLeftIcon size={16} />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-[#2c2822] py-2">
            <button
              type="button"
              onClick={toggleDesktopCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex size-8 cursor-pointer items-center justify-center rounded-md text-[#aba395] transition-colors hover:bg-[#23211c] hover:text-[#f3ede2] focus-visible:outline-2 focus-visible:outline-[#e0ad5f]"
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>
        )}

        {/* Scrollable BranchedMenu Tree */}
        <div
          className={`bm-scroll-area flex-1 overflow-y-auto py-3 ${
            sidebarCollapsed ? "px-1.5" : "px-2.5"
          }`}
        >
          <BranchedMenu
            standaloneItems={DSA_STANDALONE_NAV}
            sections={DSA_NAV_SECTIONS}
            pathname={pathname}
            collapsed={sidebarCollapsed}
            ariaLabel="Primary sidebar navigation"
            width={248}
            rowHeight={36}
            indent={38}
            trunk={13}
            radius={10}
            lineWidth={1.5}
            fontSize={13}
            drawDuration={320}
            foldDuration={240}
          />
        </div>

        {/* Account Footer Links */}
        <div
          className={`shrink-0 border-t border-[#2c2822] bg-[#131210] ${
            sidebarCollapsed ? "px-1.5 py-2.5" : "px-3 py-3"
          }`}
        >
          {!sidebarCollapsed && (
            <p className="mb-1.5 px-2 font-mono text-[10px] font-semibold tracking-wider text-[#aba395]/75 uppercase">
              Account
            </p>
          )}
          <div className={sidebarCollapsed ? "flex flex-col items-center gap-1.5" : "flex flex-col gap-0.5"}>
            {DSA_ACCOUNT_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  title={item.label}
                  aria-label={sidebarCollapsed ? item.label : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#e0ad5f] ${
                    sidebarCollapsed
                      ? "size-9 justify-center"
                      : "gap-2.5 px-2.5 py-2"
                  } ${
                    isActive
                      ? "bg-[#23211c] text-[#e0ad5f]"
                      : "text-[#aba395] hover:bg-[#23211c] hover:text-[#f3ede2]"
                  }`}
                >
                  {Icon && <Icon size={15} className="shrink-0" />}
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Column: Slim Utility Top Header + Content + Footer */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 w-full items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-4 backdrop-blur-md sm:h-15 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-navigation"
              aria-label="Open navigation menu"
              className="focus-ring flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)]"
            >
              <MenuIcon size={19} />
            </button>
            <Link
              href="/"
              aria-label="DSA Compass Home"
              className="flex items-center gap-2 rounded-md"
            >
              <div className="flex size-7 items-center justify-center rounded-md bg-[#1f6f5b] text-[#faf8f4]">
                <CompassIcon size={15} />
              </div>
              <span className="font-[family-name:var(--font-display)] text-[16px] font-medium tracking-tight text-[var(--text-primary)]">
                DSA Compass
              </span>
            </Link>
          </div>

          <div className="hidden items-center gap-2 text-xs text-[var(--text-muted)] lg:flex">
            <span className="font-mono tracking-wider uppercase">Workspace</span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <PotdFireButton compact />
            <div className="hidden sm:block">
              <AiGuideButton label="Guide" variant="pill" />
            </div>
            <Link
              href="/login"
              className="focus-ring hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[13px] font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="focus-ring hidden rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-3 py-1 text-[13px] font-semibold whitespace-nowrap text-[var(--brand-text)] transition-colors hover:bg-[var(--brand-hover)] sm:inline-flex"
            >
              Start
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-[var(--content-max-w)] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        >
          <div key={pathname} className="animate-page-enter">
            {children}
          </div>
        </main>

        {footer}
      </div>

      {/* Accessible Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => {
              setDrawerOpen(false);
              triggerRef.current?.focus();
            }}
            className="fixed inset-0 bg-[#0b1220]/70 backdrop-blur-[2px]"
          />

          {/* Slide-in Warm Espresso Drawer */}
          <div
            ref={drawerRef}
            id="mobile-navigation"
            className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[#2c2822] bg-[#171613] text-[#f3ede2] shadow-2xl"
          >
            <div className="flex h-15 shrink-0 items-center justify-between border-b border-[#2c2822] px-4">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="flex size-8 items-center justify-center rounded-lg bg-[#1f6f5b] text-[#faf8f4]">
                  <CompassIcon size={17} />
                </div>
                <span className="font-[family-name:var(--font-display)] text-[17px] font-medium tracking-tight text-[#f3ede2]">
                  DSA Compass
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="flex size-8 cursor-pointer items-center justify-center rounded-md text-[#aba395] hover:bg-[#23211c] hover:text-[#f3ede2] focus-visible:outline-2 focus-visible:outline-[#e0ad5f]"
              >
                <XIcon size={19} />
              </button>
            </div>

            <div className="bm-scroll-area flex-1 overflow-y-auto px-2.5 py-3">
              <BranchedMenu
                standaloneItems={DSA_STANDALONE_NAV}
                sections={DSA_NAV_SECTIONS}
                pathname={pathname}
                ariaLabel="Mobile sidebar navigation"
                onNavigate={() => setDrawerOpen(false)}
                width={260}
                rowHeight={36}
                indent={38}
                trunk={13}
                radius={10}
                lineWidth={1.5}
                fontSize={13}
                drawDuration={320}
                foldDuration={240}
              />
            </div>

            <div className="shrink-0 border-t border-[#2c2822] bg-[#131210] px-3 py-3">
              <p className="mb-1.5 px-2 font-mono text-[10px] font-semibold tracking-wider text-[#aba395]/75 uppercase">
                Account
              </p>
              <div className="flex flex-col gap-0.5">
                {DSA_ACCOUNT_LINKS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#23211c] text-[#e0ad5f]"
                          : "text-[#aba395] hover:bg-[#23211c] hover:text-[#f3ede2]"
                      }`}
                    >
                      {Icon && <Icon size={15} className="shrink-0" />}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
