# DSA Compass — Learning & Progress Systems Report

**Date:** 2026-12-27  
**Scope:** Progress persistence verification, SM-2 spaced repetition, evidence-gated weak-topic detection, study planner feasibility, wall-clock mock interviews, and insights/import.

## 1. Progress Persistence Audit (CRITICAL FINDING)

- **Vercel Production (`aryan-5715/dsa-compass`):** `vercel env ls` reported **no environment variables configured** on Vercel (`DATABASE_URL` and `BETTER_AUTH_SECRET` are NOT set).
- **Local `.env.local`:** Contains only `VERCEL_OIDC_TOKEN` (no `DATABASE_URL` or `BETTER_AUTH_SECRET`).
- **Implication:** While the Drizzle/Neon PostgreSQL schema (`src/lib/db/progress.ts`) and Better Auth wiring (`src/lib/auth.ts`, `StorageScopeServer` + `StorageScopeSync`) are implemented with strict user-ID ownership checks, partial updates, canonical ID validation, and due-date enforcement, **the deployed production app is currently operating in local-only preview mode and does NOT persist account progress to Neon PostgreSQL yet.**
- **Mitigations Implemented Now:**
  - Explicit **local-only storage notice** added to `/insights` stating browser-only data is not synced across devices unless Neon Postgres & Better Auth are configured.
  - Added **strictly validated JSON Import** (`importWorkspaceExportPayload`) alongside JSON/CSV Export in `src/lib/storage/data-export.ts` and `/insights#data-export` — validates schema with Zod, enforces 2 MB limit, ignores unknown/secret keys, and merges non-destructively into the active scope only.
  - Required manual step for cloud sync: set `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `NEXT_PUBLIC_APP_URL` / `BETTER_AUTH_URL` in Vercel project settings and approve running the canonical Drizzle migration (`drizzle/0000_easy_plazm.sql`).

## 2. Spaced Repetition (`[1, 3, 7, 21, 60]` days)

Upgraded `calculateAdaptiveRevision()` in `src/lib/validations/progress.ts`:

- Supports SM-2-aligned recall ratings **`again`**, **`hard`**, **`good`**, **`easy`** (plus backward-compatible aliases `forgot`, `difficult`, `moderate`).
- Maintains bounded `easeFactor` (`1.3` to `2.8`, default `2.5`).
- Handles **overdue reviews** explicitly (e.g., `hard` when overdue holds at a shorter interval with explanation; `easy` when heavily overdue avoids jumping aggressively).
- Always produces UTC `Date` instances (`toISOString()`) and a human-readable scheduling `reason`.
- Preserves server-side due-date enforcement in `completeProblemRevision()`.

## 3. Weak Topic Detection (Fixed `Priority 35/100` Bug)

- **Root Cause:** Previously, topics with `0` attempts computed `incompleteRatio = 1`, emitting `priorityScore: 35` even when zero learning evidence existed.
- **Fix (`src/lib/learning/weak-topics.ts`):**
  - Enforces `MIN_TOPIC_EVIDENCE_ATTEMPTS = 2` (or `overdueRevisions > 0`).
  - When evidence is insufficient, returns `priorityScore: null`, `confidenceScore: null`, `minimumEvidenceMet: false`, and `masteryLabel: "Insufficient Data"`.
  - Exposes transparent evidence metrics: `attemptedProblems`, `distinctProblems`, `completionRate`, `averageConfidence`, `overdueRevisions`, `lastPracticeDate`, and `dataSource` (`"measured"` | `"self-reported"` | `"none"`).
  - Updated `src/components/insights/insights-client.tsx` to display `Insufficient evidence (N/2)` instead of a fabricated score.

## 4. Study Planner

Updated `src/lib/learning/study-planner.ts` and `src/components/planner/planner-client.tsx`:

- Every generated task now carries a human-readable **`reason`** explaining why it was scheduled (priority topic vs. canonical breadth + skill-level ordering).
- Added **`feasibility`** analysis (`isRealistic`, `availableDays`, `totalMinutesNeeded`, `totalMinutesAvailable`, `warning`) that detects past deadlines and impossible workloads and displays a clear warning banner.
- Preserves completed tasks when regenerating a plan.

## 5. Mock Interviews (Wall-Clock Accurate Timer)

Fixed tab-sleep / throttling timer drift in `src/components/interviews/mock-interview-client.tsx`:

- Replaced naive `setSecondsLeft((prev) => prev - 1)` with a wall-clock target timestamp (`endsAtMs = Date.now() + durationMinutes * 60_000`) synced on every interval tick and on `visibilitychange`.
- Added per-problem notes, hint usage counter, post-session reflection, and account-scoped history (`dsa-compass-mock-interviews:<scope>`, max 20 sessions) explicitly labeled **Self-Reported**.

## 6. Insights

Upgraded `src/components/insights/insights-client.tsx`:

- Added real summary cards derived solely from local records: **Last 7 Days (Self-Reported)**, **30-Day Consistency**, and **Topics Meeting Evidence Gate**.
- Preserved 12-week activity heatmap, canonical difficulty mix (`50` problems), and topic coverage bars.
- Added **Import JSON** alongside **Export JSON / CSV**.

## 7. Verification Summary

- `npm run lint` — **Passed** (`0` errors, `0` warnings)
- `npm run typecheck` — **Passed** (`0` errors)
- `npm run test` — **Passed** (`25/25` files, `168/168` tests), covering:
  - `weak-topics.test.ts` (insufficient evidence returns `priorityScore: null`)
  - `progress.test.ts` (SM-2 `again/hard/good/easy`, easeFactor clamps, overdue handling)
  - `study-planner.test.ts` (feasibility warnings + task reasons + completed-task preservation)
  - `data-export.test.ts` (export scope isolation + strict non-destructive JSON import)
- `npm run build` — **Passed** (`58/58` routes, Next.js `16.5.3` Turbopack)
- `npx playwright test e2e/platform-features.spec.ts e2e/code-runner-and-arena.spec.ts e2e/storage-isolation.spec.ts` — **Passed** (`10/10` browser integration tests in `3.8s`)
- **Pending Live DB Integration Tests:** Real Neon PostgreSQL persistence and multi-user Better Auth session tests require `DATABASE_URL` and `BETTER_AUTH_SECRET` to be configured in an isolated test environment (not set in Vercel or `.env.local`).
