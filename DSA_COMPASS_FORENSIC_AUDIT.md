# DSA Compass — Read-Only Forensic Audit Report

**Audit Date:** 2026-12-27  
**Mode:** Strictly **READ-ONLY** (zero source files modified; all uncommitted work preserved)  
**Repository:** `/Users/aryan/Desktop/dsa` (branch `main`, no remote configured)  
**Codebase Scale:** **162** files in `src/` (**20** `page.tsx` routes, **3** API route handlers, **39** React components — 27 client / 12 server, **28** Vitest unit/integration test files).

---

## 1. Status of All 11 Reported Live Findings (Verified Against Current Source)

| # | Previously Reported Live Finding | Current Status in Source | Forensic Evidence |
| --- | --- | --- | --- |
| 1 | Homepage 75-problem progress vs 50 canonical problems | **FIXED** | [src/app/page.tsx](file:///Users/aryan/Desktop/dsa/src/app/page.tsx#L23-L216) pulls counts strictly from `ROADMAP_MANIFEST` (`getRoadmapManifestById("blind-75")`); no global `75` denominator used. |
| 2 | Blind 75: 46 vs 75 | **FIXED (Transparent)** | [src/lib/data/roadmap-manifest.ts](file:///Users/aryan/Desktop/dsa/src/lib/data/roadmap-manifest.ts#L39-L44) explicitly marks `blind-75` as `46/75`, `PARTIAL`, `"29 problems not yet added"`. |
| 3 | NeetCode 150: 50 vs 150 | **FIXED (Transparent)** | `neetcode-150`: `50/150` (`PARTIAL`); matches `sheetMappings` (`50`). |
| 4 | Striver SDE: 191 vs 36 | **FIXED (Transparent)** | `striver-sde`: `36/191` (`PARTIAL`); matches `sheetMappings` (`36`). |
| 5 | Love Babbar 450: 39 included | **FIXED (Transparent)** | `love-babbar-450`: `39/450` (`PARTIAL`); matches `sheetMappings` (`39`). |
| 6 | Artificially incremented Codeforces ratings | **FIXED** | 66/66 CF entries hold discrete official ratings (`800–1500`); 4/4 CSES entries have `rating: null` (`Not rated`); Arena XP separated (`+8 Arena XP`). |
| 7 | Compile-only completion behavior | **PARTIALLY FIXED (stale copy)** | [problem-terminal.tsx](file:///Users/aryan/Desktop/dsa/src/components/problems/problem-terminal.tsx#L484-L492) only writes `localStorage` completion on `reason === "all_tests"`, and [problem-workspace.tsx](file:///Users/aryan/Desktop/dsa/src/components/problems/problem-workspace.tsx#L47-L62) refuses to promote `clean_compile` to solved. **Residual:** line 893 of `problem-terminal.tsx` still logs `"Problem marked as Completed."` on remote-sandbox clean compile (unreachable today because remote execution returns `503`). |
| 8 | Zero hidden tests | **PARTIALLY FIXED (intentional boundary)** | Client bundles ship **0** hidden tests (`hiddenTestCases: [{` → 0 hits in `.next/static/chunks/`). Private suites reside in server-only modules ([problem-testcases-server.ts](file:///Users/aryan/Desktop/dsa/src/lib/data/problem-testcases-server.ts), `competitive-hidden-testcases-server.ts`, `potd-hidden-testcases-server.ts`) awaiting a trusted remote judge. |
| 9 | JavaScript-only runner vs multi-language claims | **FIXED** | [languages.ts](file:///Users/aryan/Desktop/dsa/src/lib/runner/languages.ts#L31-L120) enables only `javascript`, `typescript`, and `python` (`executable: true`); 10 remote languages are disabled (`executable: false`, `"Unavailable — Requires Isolated Judge"`). |
| 10 | Neon and Better Auth preview configuration | **STILL UNCONFIGURED (Graceful preview)** | [src/lib/env.ts](file:///Users/aryan/Desktop/dsa/src/lib/env.ts#L19-L51) detects missing `DATABASE_URL` / `BETTER_AUTH_SECRET` / HTTPS URL and cleanly runs in local-only preview mode (`isAuthConfigured() === false`). Zero live env vars exist on Vercel or `.env.local` (only `VERCEL_OIDC_TOKEN`). |
| 11 | Insufficient-data weak topic scores (`Priority 35/100`) | **FIXED** | [weak-topics.ts](file:///Users/aryan/Desktop/dsa/src/lib/learning/weak-topics.ts#L40-L65) gates on `MIN_TOPIC_EVIDENCE_ATTEMPTS = 2` (or `overdueRevisions > 0`), returning `priorityScore: null`, `confidenceScore: null`, and `"Insufficient Data"`. |

---

## 2. Key Architectural Findings Across All 20 Audit Areas

- **Database Schema & Migrations (`src/lib/db/schema.ts`, `drizzle/`, `supabase/migrations/`):**
  - Clean relational definitions for Better Auth (`user`, `session`, `account`, `verification`), catalog (`sheets`, `problems`, `sheetProblems`), and decoupled progress (`userProblemProgress`, `userProblemEvents`, `problemSubmissions`).
  - **Finding (Medium):** `userProblemProgress.problemId`, `userProblemEvents.problemId`, and `problemSubmissions.problemId` lack database-level FK constraints referencing `problems.id` (enforced only in app code via `CANONICAL_PROBLEM_IDS`).
  - **Finding (Medium):** Dual migration histories coexist (`drizzle/0000_easy_plazm.sql` and 5 files in `supabase/migrations/`).
  - **Finding (Low):** `problemSubmissions` table is defined in schema with no active DB write path yet (Code Notebook stores snapshots in account-scoped `localStorage`).
  - **Finding (Low):** `getProblemProgress()` in [progress.ts](file:///Users/aryan/Desktop/dsa/src/lib/db/progress.ts#L56) catches DB errors and returns `null`, masking outages as empty progress.
- **Spaced Repetition & Study Planner (`src/lib/validations/progress.ts`, `src/lib/learning/study-planner.ts`):**
  - Single interval policy `[1, 3, 7, 21, 60]` shared across validation, UI, and algorithm; bounded custom date check (`<= 365 days`).
  - Study planner preserves completed tasks on regeneration, emits feasibility warnings, and supports `Skip / Override` recommendation.
- **Mock Interviews, Code Notebook & Learning Analytics:**
  - Wall-clock countdown timers verified operational on `/interviews` and `/contests`; Code Notebook renders on `/problems/two-sum` with version diff + side-by-side complexity trade-off panel.
  - `/insights` shows honest empty states (`0`, `0 / 30 days`, `0 / 10`) and Weekly Learning Review flags `isSelfReportedLocal: true`.
- **Cross-Sheet Synchronization:**
  - Canonical problem IDs synchronize across all 10 roadmaps through `SEED_CANONICAL_PROBLEMS` and `ROADMAP_MANIFEST`.
- **Repo Hygiene:**
  - Stray 0-byte file `....` in repo root and empty directory `src/app/auth/`.
  - `runSynchronously()` helper (`new Function`) remains inside `src/lib/runner/sandbox.ts:403` (called only by `__runServerReferenceSuiteForTests()` at line 874).

---

## 3. Prioritized Correction Plan

### P0 — Required Before Production Launch
1. **Provision staging/production env vars** (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`) and execute approved Drizzle schema migration on Neon PostgreSQL; run live multi-user persistence & RLS integration tests.
2. **Re-run online `npm audit --omit=dev`** in CI and resolve any newly reported high/critical CVEs.
3. **Move rate limiting to edge/shared store** (Cloudflare WAF or Upstash Redis) and restrict proxy header parsing (`cf-connecting-ip` / `x-forwarded-for`) to verified trusted proxies.
4. **Configure auth lifecycle** (`requireEmailVerification`, password-reset mailer, and assess `cookieCache.maxAge` 5-minute revocation window).

### P1 — High-Value Code Quality & Accessibility Fixes
5. **Fix semantic headings:** Render `"Sign In to DSA Compass"` and signup title as `<h1>` on `/login` and `/signup`; resolve the 1 heading-level skip each on `/revision` and `/progress`.
6. **Remove stale copy:** Update [problem-terminal.tsx](file:///Users/aryan/Desktop/dsa/src/components/problems/problem-terminal.tsx#L893) so remote clean compile never logs `"Problem marked as Completed."`.
7. **Extract test-only synchronous runner:** Move `runSynchronously` / `__runServerReferenceSuiteForTests` out of `src/lib/runner/sandbox.ts` into a test-only module.
8. **Consolidate migration history:** Formally deprecate/archive `supabase/migrations/` if Drizzle/Neon is authoritative, and consider adding FK constraints on `problem_id` columns in an additive migration.

### P2 — Polish, Observability & Performance
9. Attach `X-Request-Id` on `/api/transpile` `200`/`422`/`500` responses; consider bounding event-loop blocking from `ts.transpileModule`.
10. Return explicit DB error state from `getProblemProgress()` instead of swallowing errors into `null`.
11. Trim unused `Newsreader` italic/weight variants in [src/app/layout.tsx](file:///Users/aryan/Desktop/dsa/src/app/layout.tsx#L9-L29) to reduce cold font transfer from 189 KB.
12. Fix `/visualizer` sidebar `"k)"` orphan wrap, mobile `<select>` algorithm picker, and `/contests` 1440px whitespace balance.
13. Remove stray 0-byte `....` file and empty `src/app/auth/` directory.

---

## Companion Reports
- [DSA_COMPASS_ROUTE_MATRIX.md](file:///Users/aryan/Desktop/dsa/DSA_COMPASS_ROUTE_MATRIX.md)
- [DSA_COMPASS_DATA_AUDIT.md](file:///Users/aryan/Desktop/dsa/DSA_COMPASS_DATA_AUDIT.md)
- [DSA_COMPASS_SECURITY_AUDIT.md](file:///Users/aryan/Desktop/dsa/DSA_COMPASS_SECURITY_AUDIT.md)
- [DSA_COMPASS_VISUAL_AUDIT.md](file:///Users/aryan/Desktop/dsa/DSA_COMPASS_VISUAL_AUDIT.md)
- [DSA_COMPASS_TEST_BASELINE.md](file:///Users/aryan/Desktop/dsa/DSA_COMPASS_TEST_BASELINE.md)

*Audit stopped cleanly with zero source modifications.*
