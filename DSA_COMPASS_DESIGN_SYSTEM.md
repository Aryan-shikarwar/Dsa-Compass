# DSA Compass — Design System

**Identity:** Technical Editorial + Interactive Learning Lab  
**Date:** 2026-12-27

## 1. Typography (Bundled via `next/font/google`)

| Role | Font Family | CSS Variable | Weights / Style |
| --- | --- | --- | --- |
| Display / Editorial (`h1`, `h2`) | **Newsreader** | `--font-newsreader` | `400, 500, 600, 700` (+ italic `400`) |
| UI / Navigation / Body / Forms (`h3`, `h4`, body) | **IBM Plex Sans** | `--font-ibm-plex-sans` | `400, 500, 600, 700` |
| Code / IDs / Complexity / Technical Badges | **IBM Plex Mono** | `--font-ibm-plex-mono` | `400, 500, 600` |

Scale highlights:
- Hero display: `clamp(2.5rem, 5.4vw, 4.75rem)` (`40px–76px`), `leading-[1.04]`, `tracking-[-0.025em]`, weight `500`
- Section headings: `26px–34px` (`Newsreader` medium)
- Body copy: `15px–17px` (`IBM Plex Sans`)
- Technical badges & code: `11px–14px` (`IBM Plex Mono`)

## 2. Color System (`src/app/globals.css`)

| Token | Value (Light Workspace) | Role |
| --- | --- | --- |
| `--midnight` | `#101827` | Hero banner, BFS lab, footer, code editor backdrop |
| `--deep-slate` | `#26364E` | Secondary text & dark slate surfaces |
| `--paper` / `--bg-page` | `#F4F6F8` | Primary workspace canvas |
| `--bg-surface` | `#FFFFFF` | Cards, panels, tables |
| `--border-subtle` | `#E1E6ED` | Architectural hairline borders |
| `--signal-blue` / `--brand-primary` | `#5271E8` | Active nav, primary CTA, progress fills, focus ring |
| `--electric-mint` | `#B9EF78` | Hero emphasis, active traversal node, dark-surface CTA |
| `--editorial-teal` | `#3BA99C` | Secondary editorial & progress accent |
| `--editorial-coral` | `#EA856F` | Accent / hard error tone |

**Difficulty colors (accessible contrast):**
- Easy: `#16794B` (light) / `#79D89C` (dark)
- Medium: `#9A5B13` (light) / `#F0B564` (dark)
- Hard: `#B94433` (light) / `#EA856F` (dark)

Full dark theme (`:root[data-theme="dark"]` & `@media (prefers-color-scheme: dark)`) uses Midnight Navy surfaces (`#0B111D`, `#101827`, `#182336`).

## 3. Strategic Surface Contrast

- **Light paper & white surfaces** for dense reading, roadmaps, catalog tables, forms, insights, and planning.
- **Midnight (`#101827`) dark surfaces** reserved strictly for the animated hero, interactive BFS lab, browser workspace showcase strip, code editor, and structured footer.
- **No generic purple blobs, neon glassmorphism, or fabricated statistics.**
