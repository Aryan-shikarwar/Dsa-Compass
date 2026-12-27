# DSA Compass — Route, API & Component Matrix

**Audit Date:** 2026-12-27 (READ-ONLY)  
**Totals:** **20** `page.tsx` definitions (**76/76** built static/partial routes), **3** API route handlers, **39** components (**27** `"use client"`, **12** server).

---

## 1. Application Routes (`src/app/`)

| Route | Build Type | Explicit Metadata | HTTP Status (Live) | Key Notes |
| --- | --- | --- | --- | --- |
| `/` | Static | Inherits `layout.tsx` | `200` | Editorial hero + animated canvas + BFS lab + manifest preview |
| `/sheets` | Static | Yes | `200` | Directory of all 10 curated tracks |
| `/sheets/[slug]` | Partial (10 paths) | `generateMetadata` | `200` (all 10) | Honest `included / expected` coverage status |
| `/problems` | Static | Yes | `200` | 50 canonical problems; live search filtered `50 → 11` for `"Binary"` |
| `/problems/[slug]` | Partial (50 slugs) | `generateMetadata` | `200` (sampled 3) | Solver + Worker terminal + Hint/Edge modals + Code Notebook |
| `/competitive` | Static | Yes | `200` | 70-problem ladder (66 CF + 4 CSES) |
| `/competitive/[id]` | Partial (15 prebuilt + dynamic) | `generateMetadata` | `200` (cf-4a, cses-1090) | Official CF rating separated from Arena XP |
| `/potd/[id]` | Partial | `generateMetadata` | `200` (lc-two-sum) | Minimal DTO (no hidden test cases) |
| `/visualizer` | Static | Yes | `200` | 15 deterministic step-event engines |
| `/patterns` | Static | Yes | `200` | 14 original algorithmic pattern guides |
| `/patterns/[slug]` | Partial (14 paths) | `generateMetadata` | `200` (sliding-window) | 10 structured educational sections |
| `/contests` | Static | Yes | `200` | 45/90/120-min self-reported virtual contests |
| `/insights` | Static | Yes | `200` | Heatmap, evidence-gated weak topics, Weekly Review, JSON export |
| `/planner` | Static | Yes | `200` | Study plan generator + `Skip / Override` next problem |
| `/interviews` | Static | Yes | `200` | Wall-clock timed mock interview simulator |
| `/revision` | Static | Yes | `200` | SM-2 queue (`1, 3, 7, 21, 60` days); **1 heading skip** |
| `/progress` | Static | Yes | `200` | Canonical mastery summary; **1 heading skip** |
| `/dashboard` | Static (`no-store`) | Yes | `200` | `Cache-Control: private, no-store, max-age=0` |
| `/login` | Static | Yes | `200` | Shows `Setup Required` banner when unconfigured; **0 `<h1>`** |
| `/signup` | Static | Yes | `200` | Shows `Setup Required` banner when unconfigured; **0 `<h1>`** |
| `/robots.txt` | Static | Generated | `200` | Configured via `src/app/robots.ts` |
| `/sitemap.xml` | Static | Generated | `200` | Configured via `src/app/sitemap.ts` |

*(Empty stray directory: `src/app/auth/` contains 0 files.)*

---

## 2. API Route Handlers & Server Actions

| Endpoint / File | Methods | Auth / Validation / Protection |
| --- | --- | --- |
| `/api/auth/[...all]/route.ts` | `GET`, `POST` | Better Auth handler; returns `503` in unconfigured preview mode |
| `/api/execute/route.ts` | `POST` | Zod strict schema, rate limited, 256 KB cap, **zero local execution**, returns `503` when `PISTON_API_URL` unset |
| `/api/transpile/route.ts` | `POST` | `415` Content-Type, `413` 256 KB stream cap, `400` malformed/strict Zod, concurrency cap 8, rate limited (30/min); **omits `X-Request-Id` on `200`/`422`/`500`** |
| `src/lib/auth/actions.ts` | Server Actions | `signInAction`, `signUpAction`, `signOutAction`, `checkOAuthAvailabilityAction` — Zod + generic errors + `getSafeRedirectUrl` |
| `src/lib/actions/progress.ts` | Server Actions | `updateProgressAction`, `scheduleRevisionAction`, `completeRevisionAction`, `toggleBookmarkAction` — server-derived `user.id` only |

---

## 3. SEO Metadata Baseline
- **19 / 20** `page.tsx` files define explicit `metadata` or `generateMetadata`; `/` inherits from [src/app/layout.tsx](file:///Users/aryan/Desktop/dsa/src/app/layout.tsx#L36-L54) (`lang="en"`, `title`, `description`, `openGraph`, `twitter: summary_large_image`).
- `metadataBase` falls back to `https://dsa-compass-alpha.vercel.app` when `NEXT_PUBLIC_APP_URL` / `BETTER_AUTH_URL` are unset.
