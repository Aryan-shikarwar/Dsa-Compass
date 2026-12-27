"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CheckCircleIcon, ChevronDownIcon } from "@/components/ui/icons";

export type ThemePreference = "light" | "dark" | "system";

export type PaletteId =
  | "forest-mist"
  | "cobalt-sky"
  | "warm-sunset"
  | "rose-quartz"
  | "midnight-sage"
  | "cyber-indigo"
  | "ember-slate"
  | "tokyo-mint";

interface PaletteDefinition {
  id: PaletteId;
  name: string;
  vibe: string;
  mode: "light" | "dark";
  swatches: [string, string, string]; // [background, primary, accent]
}

const PALETTES: PaletteDefinition[] = [
  {
    id: "forest-mist",
    name: "Forest Mist",
    vibe: "Pine & Warm Amber",
    mode: "light",
    swatches: ["#ebf0f7", "#165a4a", "#e0ad5f"],
  },
  {
    id: "cobalt-sky",
    name: "Cobalt Sky",
    vibe: "Crisp Blue & Cyan",
    mode: "light",
    swatches: ["#edf3fc", "#2563eb", "#0891b2"],
  },
  {
    id: "warm-sunset",
    name: "Warm Sunset",
    vibe: "Terracotta & Gold",
    mode: "light",
    swatches: ["#fdf5ed", "#c2410c", "#d97706"],
  },
  {
    id: "rose-quartz",
    name: "Rose Quartz",
    vibe: "Berry & Soft Plum",
    mode: "light",
    swatches: ["#fbf1f6", "#be185d", "#7e22ce"],
  },
  {
    id: "midnight-sage",
    name: "Midnight Sage",
    vibe: "Navy & Emerald",
    mode: "dark",
    swatches: ["#080e1a", "#3b9178", "#e0ad5f"],
  },
  {
    id: "cyber-indigo",
    name: "Cyber Indigo",
    vibe: "Obsidian & Sky",
    mode: "dark",
    swatches: ["#0a0c18", "#6366f1", "#38bdf8"],
  },
  {
    id: "ember-slate",
    name: "Ember Slate",
    vibe: "Charcoal & Amber",
    mode: "dark",
    swatches: ["#120f0d", "#d97706", "#fb923c"],
  },
  {
    id: "tokyo-mint",
    name: "Tokyo Mint",
    vibe: "Deep Teal & Lime",
    mode: "dark",
    swatches: ["#081314", "#0d9488", "#a3e635"],
  },
];

const THEME_STORAGE_KEY = "dsa-compass-theme";
const PALETTE_STORAGE_KEY = "dsa-compass-palette";
const THEME_EVENT = "dsa-compass-theme-change";

const DEFAULT_LIGHT_PALETTE: PaletteId = "forest-mist";
const DEFAULT_DARK_PALETTE: PaletteId = "midnight-sage";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): string {
  try {
    const mode = window.localStorage.getItem(THEME_STORAGE_KEY) || "system";
    const pal = window.localStorage.getItem(PALETTE_STORAGE_KEY) || "";
    return `${mode}|${pal}`;
  } catch {
    return "system|";
  }
}

function parseSnapshot(raw: string): { mode: ThemePreference; palette: PaletteId | null } {
  const [m, p] = raw.split("|");
  const mode: ThemePreference = m === "light" || m === "dark" ? m : "system";
  const palette = PALETTES.some((x) => x.id === p) ? (p as PaletteId) : null;
  return { mode, palette };
}

function applyThemeAndPalette(mode: ThemePreference, palette: PaletteId | null) {
  const root = document.documentElement;
  if (mode === "light" || mode === "dark") {
    root.setAttribute("data-theme", mode);
  } else {
    root.removeAttribute("data-theme");
  }

  // Only attach data-palette for non-default custom combinations so base CSS defaults shine cleanly
  if (
    palette &&
    palette !== DEFAULT_LIGHT_PALETTE &&
    palette !== DEFAULT_DARK_PALETTE
  ) {
    root.setAttribute("data-palette", palette);
  } else {
    root.removeAttribute("data-palette");
  }
}

export function ThemeToggle() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rawSnap = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "system|");
  const { mode, palette } = parseSnapshot(rawSnap);

  const activePaletteDef =
    PALETTES.find((p) => p.id === palette) ??
    PALETTES.find((p) => p.id === (mode === "dark" ? DEFAULT_DARK_PALETTE : DEFAULT_LIGHT_PALETTE))!;

  useEffect(() => {
    applyThemeAndPalette(mode, palette);
  }, [mode, palette]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && e.target instanceof Node && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectPalette = (def: PaletteDefinition) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, def.mode);
      window.localStorage.setItem(PALETTE_STORAGE_KEY, def.id);
    } catch {
      // ignore quota errors
    }
    applyThemeAndPalette(def.mode, def.id);
    window.dispatchEvent(new Event(THEME_EVENT));
    setOpen(false);
  };

  const selectSystem = () => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, "system");
      window.localStorage.removeItem(PALETTE_STORAGE_KEY);
    } catch {
      // ignore
    }
    applyThemeAndPalette("system", null);
    window.dispatchEvent(new Event(THEME_EVENT));
    setOpen(false);
  };

  const lightPalettes = PALETTES.filter((p) => p.mode === "light");
  const darkPalettes = PALETTES.filter((p) => p.mode === "dark");

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Color theme: ${mode === "system" ? "System Auto" : activePaletteDef.name}. Click to choose color combination.`}
        title="Choose color combination"
        className="focus-ring liquid-pill-action inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] px-2 text-xs font-medium text-[var(--text-primary)] transition-all duration-200 hover:scale-[1.02]"
      >
        {/* Live 3-color swatch preview pill */}
        <span className="inline-flex items-center -space-x-1" aria-hidden="true">
          {activePaletteDef.swatches.map((hex, i) => (
            <span
              key={i}
              className="size-3 rounded-full ring-1 ring-black/15"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        <span className="hidden text-[12px] font-medium 2xl:inline">
          {mode === "system" ? "Theme" : activePaletteDef.name}
        </span>
        <ChevronDownIcon
          size={12}
          className={`text-[var(--text-muted)] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Color theme combinations"
          className="animate-scale-in fixed right-3 left-3 top-18 z-50 mx-auto max-w-xs rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-3 shadow-[var(--shadow-elevated)] backdrop-blur-2xl sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2 sm:w-80 sm:max-w-none"
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <div>
              <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
                Color Combinations
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Pick any light or dark palette
              </p>
            </div>
            <button
              type="button"
              role="menuitemradio"
              aria-checked={mode === "system"}
              onClick={selectSystem}
              className={`focus-ring cursor-pointer rounded-[var(--radius-sm)] border px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                mode === "system"
                  ? "border-[var(--brand-border)] bg-[var(--brand-subtle)] text-[var(--brand-accent)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
              }`}
            >
              Auto
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {/* Light Palettes */}
            <div>
              <span className="mb-1.5 block font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Light Modes
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {lightPalettes.map((def) => {
                  const isActive =
                    mode === "light" &&
                    (palette === def.id || (!palette && def.id === DEFAULT_LIGHT_PALETTE));
                  return (
                    <button
                      key={def.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isActive}
                      onClick={() => selectPalette(def)}
                      className={`focus-ring flex cursor-pointer flex-col gap-1.5 rounded-[var(--radius-md)] border p-2 text-left transition-all duration-150 hover:-translate-y-px ${
                        isActive
                          ? "border-[var(--brand-accent)] bg-[var(--brand-subtle)] shadow-xs"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                          {def.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="size-3.5 rounded-full ring-1 ring-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        {isActive && (
                          <CheckCircleIcon size={13} className="text-[var(--brand-accent)]" />
                        )}
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-[var(--text-primary)]">
                          {def.name}
                        </span>
                        <span className="block text-[10px] text-[var(--text-muted)]">
                          {def.vibe}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dark Palettes */}
            <div>
              <span className="mb-1.5 block font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Dark Modes
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {darkPalettes.map((def) => {
                  const isActive =
                    mode === "dark" &&
                    (palette === def.id || (!palette && def.id === DEFAULT_DARK_PALETTE));
                  return (
                    <button
                      key={def.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isActive}
                      onClick={() => selectPalette(def)}
                      className={`focus-ring flex cursor-pointer flex-col gap-1.5 rounded-[var(--radius-md)] border p-2 text-left transition-all duration-150 hover:-translate-y-px ${
                        isActive
                          ? "border-[var(--brand-accent)] bg-[var(--brand-subtle)] shadow-xs"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                          {def.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="size-3.5 rounded-full ring-1 ring-white/25"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        {isActive && (
                          <CheckCircleIcon size={13} className="text-[var(--brand-accent)]" />
                        )}
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-[var(--text-primary)]">
                          {def.name}
                        </span>
                        <span className="block text-[10px] text-[var(--text-muted)]">
                          {def.vibe}
                        </span>
                      </div>
                    </button>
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
