"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/icons";
import "./BranchedMenu.css";

export type NavIconComponent = React.ComponentType<{ size?: number; className?: string }>;

export interface BranchedMenuItem {
  id: string;
  label: string;
  href: string;
  icon?: NavIconComponent;
  badge?: string;
}

export interface BranchedMenuSection {
  id: string;
  label: string;
  icon?: NavIconComponent;
  items: BranchedMenuItem[];
  defaultOpen?: boolean;
}

export interface BranchedMenuProps {
  sections: BranchedMenuSection[];
  standaloneItems?: BranchedMenuItem[];
  /** Controlled active route item id (preferred with usePathname()). */
  activeId?: string | null;
  /** Initial active id if uncontrolled. */
  defaultActive?: string | null;
  /** Current pathname used as fallback active matcher. */
  pathname?: string;
  /** Accessible landmark label. */
  ariaLabel?: string;
  /** Collapsed narrow icon-rail mode for desktop sidebar. */
  collapsed?: boolean;
  /** Optional callback invoked after navigating via a leaf link. */
  onNavigate?: (item: BranchedMenuItem) => void;
  /** Geometry & animation configuration (matching React Bits API). */
  width?: number;
  rowHeight?: number;
  indent?: number;
  trunk?: number;
  radius?: number;
  lineWidth?: number;
  fontSize?: number;
  drawDuration?: number;
  foldDuration?: number;
  className?: string;
}

const ALLOWED_INTERNAL_PREFIX = /^\/(?!\/|\\)/;

/**
 * Only allow safe, single-slash internal app routes (never external URLs,
 * protocol-relative redirects, backslashes, or javascript: schemes).
 */
export function isSafeInternalHref(href: string): boolean {
  if (!href || typeof href !== "string") return false;
  if (/[\u0000-\u001F\u007F]/.test(href)) return false;
  if (href.includes("\\")) return false;
  return ALLOWED_INTERNAL_PREFIX.test(href);
}

/**
 * Matches a pathname to a menu item id using exact match for "/" and longest
 * boundary-safe prefix match for nested routes.
 */
export function resolveActiveItemId(
  pathname: string | undefined,
  standaloneItems: BranchedMenuItem[],
  sections: BranchedMenuSection[]
): string | null {
  if (!pathname) return null;
  const allItems = [...standaloneItems, ...sections.flatMap((s) => s.items)];

  let bestId: string | null = null;
  let bestLen = -1;

  for (const item of allItems) {
    if (!isSafeInternalHref(item.href)) continue;
    const isMatch =
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (isMatch && item.href.length > bestLen) {
      bestId = item.id;
      bestLen = item.href.length;
    }
  }
  return bestId;
}

function buildBranchPath(
  trunkX: number,
  targetX: number,
  startY: number,
  rowCenterY: number,
  radius: number
): string {
  const r = Math.min(radius, Math.max(0, (targetX - trunkX) / 2), Math.max(0, (rowCenterY - startY) / 2));
  if (r <= 0) {
    return `M ${trunkX} ${startY} L ${trunkX} ${rowCenterY} L ${targetX} ${rowCenterY}`;
  }
  return [
    `M ${trunkX} ${startY}`,
    `L ${trunkX} ${rowCenterY - r}`,
    `Q ${trunkX} ${rowCenterY} ${trunkX + r} ${rowCenterY}`,
    `L ${targetX} ${rowCenterY}`,
  ].join(" ");
}

export function BranchedMenu({
  sections,
  standaloneItems = [],
  activeId: controlledActiveId,
  defaultActive = null,
  pathname,
  ariaLabel = "Primary navigation",
  collapsed = false,
  onNavigate,
  width = 248,
  rowHeight = 40,
  indent = 38,
  trunk = 13,
  radius = 10,
  lineWidth = 1.5,
  fontSize = 13,
  drawDuration = 320,
  foldDuration = 240,
  className = "",
}: BranchedMenuProps) {
  const safeStandalone = useMemo(
    () => standaloneItems.filter((item) => isSafeInternalHref(item.href)),
    [standaloneItems]
  );

  const safeSections = useMemo(
    () =>
      sections
        .map((sec) => ({
          ...sec,
          items: sec.items.filter((item) => isSafeInternalHref(item.href)),
        }))
        .filter((sec) => sec.items.length > 0),
    [sections]
  );

  const resolvedFromPath = useMemo(
    () => resolveActiveItemId(pathname, safeStandalone, safeSections),
    [pathname, safeStandalone, safeSections]
  );

  const [internalActive, setInternalActive] = useState<string | null>(defaultActive);
  const currentActiveId = controlledActiveId ?? resolvedFromPath ?? internalActive;

  // Track which section contains the active item so it opens automatically on route change
  const activeSectionId = useMemo(() => {
    for (const sec of safeSections) {
      if (sec.items.some((item) => item.id === currentActiveId)) {
        return sec.id;
      }
    }
    return null;
  }, [safeSections, currentActiveId]);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const sec of safeSections) {
      initial[sec.id] = Boolean(sec.defaultOpen || sec.id === activeSectionId);
    }
    return initial;
  });

  // Auto-open active parent section during render when activeSectionId changes
  const [prevActiveSectionId, setPrevActiveSectionId] = useState<string | null>(activeSectionId);
  if (activeSectionId && activeSectionId !== prevActiveSectionId) {
    setPrevActiveSectionId(activeSectionId);
    setOpenSections((prev) => (prev[activeSectionId] ? prev : { ...prev, [activeSectionId]: true }));
  }

  // Keep active route link scrolled into view inside tall scrollable sidebars
  useEffect(() => {
    if (collapsed || !currentActiveId) return;
    const activeEl = rootRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    activeEl?.scrollIntoView?.({ block: "nearest" });
  }, [currentActiveId, collapsed]);

  // Safely observe container width changes (guarded for SSR / jsdom)
  const rootRef = useRef<HTMLElement | null>(null);
  const [svgWidth, setSvgWidth] = useState<number>(indent);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setSvgWidth(Math.max(indent, Math.min(width, el.clientWidth || indent)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [indent, width]);

  const cssVars = {
    "--bm-width": `${width}px`,
    "--bm-row-height": `${rowHeight}px`,
    "--bm-indent": `${indent}px`,
    "--bm-trunk": `${trunk}px`,
    "--bm-radius": `${radius}px`,
    "--bm-line-width": `${lineWidth}px`,
    "--bm-font-size": `${fontSize}px`,
    "--bm-draw-duration": `${drawDuration}ms`,
    "--bm-fold-duration": `${foldDuration}ms`,
  } as React.CSSProperties;

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const handleLinkClick = (item: BranchedMenuItem) => {
    if (controlledActiveId === undefined) {
      setInternalActive(item.id);
    }
    onNavigate?.(item);
  };

  // Collapsed narrow rail mode for desktop workspace focus
  if (collapsed) {
    return (
      <nav
        ref={rootRef}
        aria-label={ariaLabel}
        style={cssVars}
        className={`bm-root ${className}`}
      >
        <div className="bm-rail-list">
          {safeStandalone.map((item) => {
            const Icon = item.icon;
            const isActive = currentActiveId === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                data-active={isActive ? "true" : "false"}
                onClick={() => handleLinkClick(item)}
                className="bm-rail-link"
              >
                {Icon ? <Icon size={17} /> : <span className="text-xs font-semibold">{item.label[0]}</span>}
              </Link>
            );
          })}
          {safeStandalone.length > 0 && safeSections.length > 0 && (
            <div className="bm-divider" role="separator" aria-hidden="true" />
          )}
          {safeSections.flatMap((sec, sIdx) => [
            ...(sIdx > 0
              ? [<div key={`sep-${sec.id}`} className="bm-divider" role="separator" aria-hidden="true" />]
              : []),
            ...sec.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentActiveId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  data-active={isActive ? "true" : "false"}
                  onClick={() => handleLinkClick(item)}
                  className="bm-rail-link"
                >
                  {Icon ? <Icon size={17} /> : <span className="text-xs font-semibold">{item.label[0]}</span>}
                </Link>
              );
            }),
          ])}
        </div>
      </nav>
    );
  }

  return (
    <nav
      ref={rootRef}
      aria-label={ariaLabel}
      style={cssVars}
      className={`bm-root ${className}`}
    >
      {safeStandalone.map((item) => {
        const Icon = item.icon;
        const isActive = currentActiveId === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            data-active={isActive ? "true" : "false"}
            onClick={() => handleLinkClick(item)}
            className="bm-standalone-link"
          >
            {Icon && (
              <span className="bm-item-icon">
                <Icon size={16} />
              </span>
            )}
            <span className="bm-item-label">{item.label}</span>
          </Link>
        );
      })}

      <div className="bm-sections">
        {safeSections.map((sec) => {
          const isOpen = Boolean(openSections[sec.id]);
          const activeIdx = sec.items.findIndex((item) => item.id === currentActiveId);
          const hasActive = activeIdx >= 0;
          const totalHeight = sec.items.length * rowHeight;
          const branchEndX = Math.max(trunk + 8, indent - 10);
          const SectionIcon = sec.icon;

          return (
            <div key={sec.id} className="bm-section">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`bm-panel-${sec.id}`}
                data-has-active={hasActive ? "true" : "false"}
                onClick={() => toggleSection(sec.id)}
                className="bm-section-trigger"
              >
                <span className="bm-trigger-left">
                  {SectionIcon && <SectionIcon size={13} className="shrink-0 opacity-75" />}
                  <span>{sec.label}</span>
                </span>
                <span className="bm-chevron" data-open={isOpen ? "true" : "false"} aria-hidden="true">
                  <ChevronRightIcon size={13} />
                </span>
              </button>

              <div
                id={`bm-panel-${sec.id}`}
                className="bm-fold"
                data-open={isOpen ? "true" : "false"}
                aria-hidden={!isOpen}
              >
                <div className="bm-fold-inner">
                  <div className="bm-branch-container">
                    {/* Curved trunk & branch SVG lines */}
                    <svg
                      className="bm-svg-layer"
                      width={Math.min(svgWidth, indent)}
                      height={totalHeight + 4}
                      viewBox={`0 0 ${indent} ${totalHeight + 4}`}
                      aria-hidden="true"
                    >
                      {sec.items.map((item, idx) => {
                        const rowCenterY = idx * rowHeight + rowHeight / 2 + 2;
                        const d = buildBranchPath(trunk, branchEndX, 0, rowCenterY, radius);
                        return <path key={`line-${item.id}`} d={d} className="bm-branch-path" />;
                      })}

                      {hasActive && (
                        <path
                          key={`active-${currentActiveId}`}
                          d={buildBranchPath(
                            trunk,
                            branchEndX,
                            0,
                            activeIdx * rowHeight + rowHeight / 2 + 2,
                            radius
                          )}
                          pathLength={1}
                          data-animating={isOpen ? "true" : "false"}
                          className="bm-branch-path-active"
                        />
                      )}
                    </svg>

                    <ul className="bm-items-list">
                      {/* Animated selection highlight marker */}
                      <span
                        aria-hidden="true"
                        className="bm-active-marker"
                        style={{
                          opacity: hasActive ? 1 : 0,
                          transform: `translate3d(0, ${
                            hasActive ? activeIdx * rowHeight + 3 : 0
                          }px, 0)`,
                        }}
                      />

                      {sec.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentActiveId === item.id;
                        return (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              tabIndex={isOpen ? 0 : -1}
                              aria-current={isActive ? "page" : undefined}
                              data-active={isActive ? "true" : "false"}
                              onClick={() => handleLinkClick(item)}
                              className="bm-item-link"
                            >
                              {Icon && (
                                <span className="bm-item-icon">
                                  <Icon size={15} />
                                </span>
                              )}
                              <span className="bm-item-label">{item.label}</span>
                              {item.badge && <span className="bm-item-badge">{item.badge}</span>}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
