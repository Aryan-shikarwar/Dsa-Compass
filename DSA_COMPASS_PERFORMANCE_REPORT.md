# DSA Compass — Frontend Performance Audit Report

**Audit Date:** 2026-12-27  
**Environment:** Local Next.js 16.5.3 production server (`127.0.0.1:3000`), headless Chromium 1440×900.  
> Note: Local loopback TTFB/FCP values reflect zero network latency; real-user WAN numbers on Vercel Edge will be higher and should be verified in staging via Lighthouse/Web Vitals.

---

## 1. Static Build Bundle Breakdown (`.next/static/`)

- **Total JS chunks:** **33 files**, **1,481,590 bytes (~1.41 MB uncompressed)**
  - Largest chunks: `3i4k1qqalnq0u.js` (236.3 KB), `2_wmehl31145o.js` (229.3 KB), `1w38u9_oge0j6.js` (168.0 KB), `3wxp-7zvs8h6s.js` (124.5 KB), `0cz1d0mv5g_q7.js` (110.0 KB)
- **Total CSS:** **1 file**, **112,804 bytes (110.2 KB uncompressed; ~17 KB transferred gzip/br)**
- **Self-hosted `.woff2` fonts (top files):** `63.0 KB`, `56.8 KB`, `39.3 KB`, `38.8 KB`, `35.5 KB`, `25.3 KB`, `24.8 KB`, `19.2 KB`, `15.9 KB`, `11.7 KB`, `11.6 KB`, `9.9 KB`, `9.8 KB`, `9.8 KB`
- **Images on audited pages:** **0 KB** (SVG icons + HTML5 Canvas graph — fast, crisp, zero raster bloat)

---

## 2. Per-Route Measured Metrics (Local Production Build, 1440×900)

| Route | TTFB (ms) | FCP (ms) | DCL (ms) | JS Transferred (KB) | CSS (KB) | Fonts (KB) | Img (KB) | Fonts Loaded |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 3 | 64 | 58 | 294 | 17 | 190 | 0 | 11 |
| `/sheets` | 3 | 36 | 14 | 288 | 17 | 189 | 0 | 10 |
| `/sheets/blind-75` | 7 | 44 | 18 | 295 | 17 | 189 | 0 | 10 |
| `/problems` | 11 | 72 | 41 | 288 | 17 | 189 | 0 | 9 |
| `/problems/two-sum` | 3 | 36 | 31 | **361** | 17 | 189 | 0 | 10 |
| `/competitive` | 10 | 68 | 30 | 288 | 17 | 189 | 0 | 10 |
| `/competitive/cf-4a` | 5 | 36 | 13 | 314 | 17 | 189 | 0 | 11 |
| `/visualizer` | 4 | 56 | 24 | 337 | 17 | 189 | 0 | 9 |
| `/patterns` | 2 | 28 | 9 | 288 | 17 | 189 | 0 | 10 |
| `/patterns/sliding-window` | 2 | 40 | 9 | 288 | 17 | 189 | 0 | 9 |
| `/contests` | 1 | 28 | 8 | 339 | 17 | 189 | 0 | 9 |
| `/insights` | 2 | 44 | 12 | 327 | 17 | 189 | 0 | 11 |
| `/planner` | 2 | 40 | 10 | 335 | 17 | 189 | 0 | 9 |
| `/interviews` | 1 | 28 | 8 | 335 | 17 | 189 | 0 | 9 |
| `/revision` | 2 | 32 | 10 | 335 | 17 | 189 | 0 | 10 |
| `/progress` | 2 | 32 | 9 | 288 | 17 | 189 | 0 | 10 |
| `/dashboard` | 2 | 36 | 10 | 335 | 17 | 189 | 0 | 10 |
| `/login` | 1 | 24 | 8 | 288 | 17 | 189 | 0 | 9 |

---

## 3. Animation, Hydration & Runtime Efficiency

- **Hero Canvas (`AlgorithmGraphCanvas`):** Renders smoothly at **60 rAF frames/sec** when visible on `/`. Scoped solely to the homepage hero (never rendered on coding workspace or catalog tables, preserving editor CPU and battery life).
- **Reduced motion:** Verified `window.matchMedia("(prefers-reduced-motion: reduce)").matches === true` when emulated; canvas respects static fallback.
- **Database round-trips:** Zero redundant DB calls during local unconfigured preview mode; static/partial prerendering serves 76/76 routes via Next.js Cache Components (`s-maxage=31536000` on public shells, `no-store` on `/dashboard` and `/api/*`).
- **Not measured in this pass:** Real-user LCP/INP/CLS under throttled 4G/CPU (`staging` Lighthouse/CrUX audit recommended).

---

## 4. Prioritized Performance Recommendations

1. **Trim font transfer (189–190 KB, 9–11 `.woff2` files):** Restrict loaded weights/subsets for `Newsreader`, `IBM Plex Sans`, and `IBM Plex Mono` in `src/app/layout.tsx` to the exact weights used (e.g., cut unused italic/extra weights) — realistic savings of ~60–90 KB on cold load.
2. **Code-split heavy workspace modules on `/problems/[slug]` (361 KB JS):** Dynamically import `CodeNotebook` and diff helpers on tab reveal to reduce initial solver hydration weight.
3. **Measure throttled mobile Core Web Vitals on staging:** Run Lighthouse (Mobile 4G, 4× CPU slowdown) on `/`, `/problems/two-sum`, and `/visualizer` once deployed to staging.
