"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  CompassIcon,
  MenuIcon,
  XIcon,
  BookOpenIcon,
  CodeIcon,
  RotateCwIcon,
  TrendingUpIcon,
  LayersIcon,
  TrophyIcon,
  CalendarIcon,
  TimerIcon,
  TargetIcon,
} from "@/components/ui/icons";
import { AiGuideButton } from "@/components/ai/ai-guide-modal";
import { PotdFireButton } from "@/components/potd/potd-modal";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/", icon: LayersIcon },
  { label: "Sheets", href: "/sheets", icon: BookOpenIcon },
  { label: "Practice", href: "/problems", icon: CodeIcon },
  { label: "Competitive", href: "/competitive", icon: TrophyIcon },
  { label: "Revision", href: "/revision", icon: RotateCwIcon },
  { label: "Progress", href: "/progress", icon: TrendingUpIcon },
];

const workspaceItems: NavItem[] = [
  { label: "Visualizer", href: "/visualizer", icon: CodeIcon },
  { label: "Patterns", href: "/patterns", icon: BookOpenIcon },
  { label: "Contests", href: "/contests", icon: TrophyIcon },
  { label: "Insights", href: "/insights", icon: TargetIcon },
  { label: "Study Planner", href: "/planner", icon: CalendarIcon },
  { label: "Mock Interviews", href: "/interviews", icon: TimerIcon },
  { label: "Dashboard", href: "/dashboard", icon: LayersIcon },
];

interface DropletRect {
  left: number;
  width: number;
  visible: boolean;
}

export function AppHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeRect, setActiveRect] = useState<DropletRect>({
    left: 0,
    width: 0,
    visible: false,
  });
  const [hoverRect, setHoverRect] = useState<DropletRect>({
    left: 0,
    width: 0,
    visible: false,
  });

  const navRef = useRef<HTMLElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  // Close menus upon navigation during render
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
    setWorkspaceOpen(false);
  }

  const activeIndex = navItems.findIndex((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );

  const measureElement = useCallback((idx: number | null): DropletRect => {
    if (idx === null || idx < 0) {
      return { left: 0, width: 0, visible: false };
    }
    const navEl = navRef.current;
    const itemEl = itemRefs.current[idx];
    if (!navEl || !itemEl) {
      return { left: 0, width: 0, visible: false };
    }

    return {
      left: itemEl.offsetLeft,
      width: itemEl.offsetWidth,
      visible: itemEl.offsetWidth > 0,
    };
  }, []);

  // Measure active droplet position asynchronously on route change and resize
  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      rafId = window.requestAnimationFrame(() => {
        setActiveRect(measureElement(activeIndex));
      });
    };

    updateActive();

    const navEl = navRef.current;
    let observer: ResizeObserver | null = null;
    if (navEl && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateActive);
      observer.observe(navEl);
    }
    window.addEventListener("resize", updateActive);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", updateActive);
    };
  }, [activeIndex, measureElement]);

  // Handle escape key and outside clicks to close menus
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setWorkspaceOpen(false);
      }
    }
    function handleClickOutside(event: MouseEvent) {
      if (
        workspaceRef.current &&
        event.target instanceof Node &&
        !workspaceRef.current.contains(event.target)
      ) {
        setWorkspaceOpen(false);
      }
    }
    if (mobileMenuOpen || workspaceOpen) {
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("mousedown", handleClickOutside);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [mobileMenuOpen, workspaceOpen]);

  const isWorkspaceRoute = workspaceItems.some((item) => pathname.startsWith(item.href));

  const handleItemEnter = (idx: number) => {
    setHoveredIdx(idx);
    setHoverRect(measureElement(idx));
  };

  const handleNavLeave = () => {
    setHoveredIdx(null);
    setHoverRect((prev) => ({ ...prev, visible: false }));
  };

  return (
    <>
      {/* Skip to Main Content Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="focus-ring sr-only text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-[var(--brand-text)] focus:shadow-[var(--shadow-elevated)]"
      >
        Skip to main content
      </a>

      <header className="pointer-events-none sticky top-3 z-40 w-full px-3 sm:px-6 lg:px-8">
        {/* Editorial Frosted Surface Navigation Bar */}
        <div className="liquid-glass-nav pointer-events-auto relative mx-auto max-w-[var(--content-max-w)] rounded-[var(--radius-xl)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-200">
          <div className="relative flex h-14 items-center justify-between gap-2 px-3 sm:h-15 sm:px-4">
            {/* Editorial Brand Mark */}
            <Link
              href="/"
              className="focus-ring group flex shrink-0 items-center gap-2 rounded-[var(--radius-md)] py-1 pr-1 pl-0.5"
              aria-label="DSA Compass Home"
            >
              <div className="flex size-7 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-text)] transition-transform duration-200 group-hover:scale-105">
                <CompassIcon size={16} />
              </div>
              <span className="font-[family-name:var(--font-display)] text-[14px] font-bold tracking-tight whitespace-nowrap text-[var(--text-primary)] xl:text-[15px]">
                DSA Compass
              </span>
            </Link>

            {/* Centered Navigation Pill Track */}
            <nav
              ref={navRef}
              onMouseLeave={handleNavLeave}
              className="liquid-track relative hidden shrink-0 items-center gap-0.5 rounded-[var(--radius-lg)] p-1 min-[1140px]:flex"
              aria-label="Main Navigation"
            >
              {/* Subtle Hover Highlight */}
              <span
                aria-hidden="true"
                className={cn(
                  "liquid-hover-droplet pointer-events-none absolute top-1 bottom-1 left-0 rounded-[var(--radius-md)]",
                  hoverRect.visible && hoveredIdx !== activeIndex ? "opacity-100" : "opacity-0"
                )}
                style={{
                  width: `${hoverRect.width}px`,
                  transform: `translate3d(${hoverRect.left}px, 0, 0)`,
                }}
              />

              {/* Active Route Highlight */}
              <span
                aria-hidden="true"
                className={cn(
                  "liquid-active-droplet pointer-events-none absolute top-1 bottom-1 left-0 rounded-[var(--radius-md)]",
                  activeRect.visible ? "opacity-100" : "opacity-0"
                )}
                style={{
                  width: `${activeRect.width}px`,
                  transform: `translate3d(${activeRect.left}px, 0, 0)`,
                }}
              />

              {navItems.map((item, idx) => {
                const isActive = idx === activeIndex;
                const IconComponent = item.icon;

                return (
                  <Link
                    key={item.href}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={item.href}
                    onMouseEnter={() => handleItemEnter(idx)}
                    onFocus={() => handleItemEnter(idx)}
                    onBlur={handleNavLeave}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "focus-ring group relative z-10 flex items-center gap-1.5 rounded-[var(--radius-md)] px-2 py-1 text-[12px] font-medium whitespace-nowrap transition-all duration-200 xl:px-2.5 xl:text-[13px]",
                      isActive
                        ? cn(
                            "font-semibold text-[var(--brand-text)]",
                            !activeRect.visible && "liquid-active-droplet"
                          )
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <IconComponent
                      size={13}
                      className="hidden shrink-0 transition-transform duration-200 group-hover:scale-110 2xl:block"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {/* Workspace Tools Dropdown */}
              <div ref={workspaceRef} className="relative z-20">
                <button
                  type="button"
                  onClick={() => setWorkspaceOpen((prev) => !prev)}
                  aria-expanded={workspaceOpen}
                  aria-haspopup="menu"
                  className={cn(
                    "focus-ring flex cursor-pointer items-center gap-1 rounded-[var(--radius-md)] px-2 py-1 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 xl:px-2.5 xl:text-[13px]",
                    isWorkspaceRoute
                      ? "bg-[var(--brand-subtle)] font-semibold text-[var(--brand-accent)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <span>Tools</span>
                  <span aria-hidden="true" className="text-[10px]">
                    {workspaceOpen ? "▴" : "▾"}
                  </span>
                </button>

                {workspaceOpen && (
                  <div
                    role="menu"
                    aria-label="Workspace Tools"
                    className="animate-scale-in liquid-glass-nav absolute top-full right-0 mt-2 w-52 rounded-[var(--radius-lg)] p-1.5"
                  >
                    {workspaceItems.map((item) => {
                      const isActive = pathname.startsWith(item.href);
                      const IconComponent = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setWorkspaceOpen(false)}
                          className={cn(
                            "focus-ring flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-[var(--brand-subtle)] text-[var(--brand-accent)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          <IconComponent size={15} className="shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            {/* Right Action Controls */}
            <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
              <ThemeToggle />
              <PotdFireButton compact />
              <AiGuideButton label="Guide" variant="pill" />
              <Link
                href="/login"
                className="focus-ring liquid-pill-action rounded-[var(--radius-md)] px-2 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors duration-150 xl:px-2.5 xl:text-[13px]"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="focus-ring inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-[var(--brand-text)] transition-colors duration-150 hover:bg-[var(--brand-hover)] xl:px-3 xl:text-[13px]"
              >
                Start
              </Link>
            </div>

            {/* Mobile/Tablet Controls */}
            <div className="flex items-center gap-1.5 min-[1140px]:hidden">
              <div className="flex items-center gap-1.5 sm:hidden">
                <ThemeToggle />
                <PotdFireButton compact />
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="focus-ring liquid-pill-action rounded-[var(--radius-md)] p-2 text-[var(--text-primary)] transition-colors duration-150"
              >
                {mobileMenuOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="animate-scale-in liquid-glass-nav pointer-events-auto mx-auto mt-2.5 max-w-[var(--content-max-w)] space-y-3 rounded-[var(--radius-xl)] p-4 min-[1140px]:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const IconComponent = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "focus-ring flex items-center gap-2.5 rounded-[var(--radius-md)] px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                      isActive
                        ? "bg-[var(--brand-primary)] font-semibold text-[var(--brand-text)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <IconComponent size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="mt-2 border-t border-[var(--border-subtle)] pt-2">
                <p className="px-3.5 pb-1 font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Workspace Tools
                </p>
                {workspaceItems.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  const IconComponent = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "focus-ring flex items-center gap-2.5 rounded-[var(--radius-md)] px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                        isActive
                          ? "bg-[var(--brand-subtle)] font-semibold text-[var(--brand-accent)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <IconComponent size={16} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </nav>

            <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="liquid-pill-action rounded-[var(--radius-md)] py-2 text-center text-sm font-medium text-[var(--text-primary)]"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[var(--radius-md)] bg-[var(--brand-primary)] py-2 text-center text-sm font-semibold text-[var(--brand-text)]"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
