# DSA Compass — Competitive Arena Audit & Repair Report

**Date:** 2026-12-27  
**Scope:** Rating integrity, idempotent Arena XP, CSES metadata separation, and contest-style workspace.

## 1. Part D — Separated Competitive Ladder Model

Each competitive problem now clearly separates three distinct concepts:

1. **Official Platform Rating** (`formatOfficialRating()`):
   - Verified directly against `https://codeforces.com/api/problemset.problems` (66/66 Codeforces problems matched).
   - Fixed discrepancies: `cf-489b` (`1300` → **`CF 1200`**), `cf-520b` (`1300` → **`CF 1400`**), `cf-455a` (`1400` → **`CF 1500`**), and `cf-58a` (`Chat Room` → `Chat room`).
   - Removed artificial `+0..+90` intra-tier increments.
   - All 4 CSES tasks (`cses-1090`, `cses-1633`, `cses-1638`, `cses-1666`) carry `rating: null` and display **`Not rated`**.
2. **DSA Compass Estimated Practice Tier** (`getEstimatedPracticeTier()`):
   - Displayed independently as `Practice Tier 1 / 7` through `Practice Tier 7 / 7`.
3. **DSA Compass Arena XP** (`computeArenaXpBreakdown()`):
   - Platform-specific practice score starting at 800 base XP (explicitly labeled non-official).
   - Strictly **idempotent**: deduplicated by unique `problemId` Set so duplicate triggers cannot award XP more than once.
   - Existing `localStorage` key (`dsa-compass-cp-solved-ids`) preserved without resetting user progress.

## 2. Part E — Upgraded Competitive Workspace

Updated `src/components/competitive/competitive-solver-client.tsx`:

- **Contest Practice Timer**: Live stopwatch (`tabular-nums`) with `Start` / `Pause` / `Resume` / `Reset`.
- **Live Submission Status**: Synced from `ProblemTerminal` (`DRAFT`, `COMPILED`, `ATTEMPTED`, `PRACTICE_TESTS_PASSED`) and self-reported `SOLVED_INDEPENDENTLY` with explicit trust badge (`Unverified`, `Client Practice`, `Self-Reported`).
- **Separated Metadata Panel**: Platform, Code, Official Rating (`CF 1200` / `Not rated`), Estimated Practice Tier (`Practice Tier 6 / 7`), Topics, and ladder navigation.
- **Post-Solve Reflection**: Account-scoped note box (`dsa-compass-cp-reflection:<scope>:<problemId>`) saved via safe `account-storage.ts` helpers with quota/unavailable handling.
- **Hint, Edge-Case & Prev/Next Navigation**: Preserved cleanly alongside the terminal and official external statement link.

## 3. Remaining External Dependencies

- **Authoritative Competitive Judge**: Accepting C++17/20, Java 17, or hidden-test grading for `VERIFIED_ACCEPTED` requires configuring an isolated remote judge (e.g., sandboxed Piston/Judge0 cluster with CPU/memory/network limits).
- **Server-Side Arena XP Ledger**: Persisting Arena XP and reflections in Neon Postgres requires approved Drizzle schema migrations.

## 4. Tests Added

- `src/lib/runner/completion-states.test.ts` — covers 7 completion states, language gating, idempotent XP awards, and CF/CSES metadata separation.
- `e2e/code-runner-and-arena.spec.ts` — verifies clean-compile checkbox removal, Private Judge notice, disabled C++/Java options, `CF 1200` / `Not rated` display, live timer controls, and reflection saving in Chromium.
