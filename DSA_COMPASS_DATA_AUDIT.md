# DSA Compass — Data Integrity & Curriculum Audit

**Audit Date:** 2026-12-27 (READ-ONLY)

## 1. Canonical Problem Catalog
- **Source:** [src/lib/data/seed-catalog.ts](file:///Users/aryan/Desktop/dsa/src/lib/data/seed-catalog.ts)
- **Count:** **50** problems — **50 unique IDs**, **50 unique slugs** (**0 duplicates**).
- **Difficulty mix:** **15 Easy (30%)**, **31 Medium (62%)**, **4 Hard (8%)**.
- **External URLs:** **50/50** match `https://leetcode.com/problems/<slug>/` (`0` malformed).

## 2. Roadmap Manifest Coverage (`src/lib/data/roadmap-manifest.ts`)

| Roadmap ID | Included | Expected Source | Status | Missing Problem Refs |
| --- | ---: | ---: | --- | ---: |
| `blind-75` | 46 | 75 | `PARTIAL` | 0 |
| `neetcode-150` | 50 | 150 | `PARTIAL` | 0 |
| `striver-sde` | 36 | 191 | `PARTIAL` | 0 |
| `love-babbar-450` | 39 | 450 | `PARTIAL` | 0 |
| `neetcode-core-patterns` | 20 | 20 | `COMPLETE` | 0 |
| `striver-a2z` | 22 | 25 | `PARTIAL` | 0 |
| `faang-top-interview` | 24 | 30 | `PARTIAL` | 0 |
| `backend-systems-prep` | 15 | 20 | `PARTIAL` | 0 |
| `startup-fullstack-sprint` | 16 | 18 | `PARTIAL` | 0 |
| `campus-placement-essentials` | 22 | 22 | `COMPLETE` | 0 |

- Storage split: 4 primary sheets reside on `SEED_CANONICAL_PROBLEMS[].sheetMappings` (`46+50+36+39 = 171` rows); 6 secondary tracks reside in `seed-catalog.ts` arrays starting around line 1373 (`119` rows; `290` total mappings).

## 3. Competitive Programming Ratings (`src/lib/data/competitive-catalog.ts`)
- **Total:** **70 unique IDs** — **66 Codeforces** (**0 unrated**) + **4 CSES** (**0 artificially rated**; all `rating: null`).
- **Official CF distribution:** `800`: 10 · `900`: 10 · `1000`: 10 · `1100`: 10 · `1200`: 11 · `1300`: 8 · `1400`: 6 · `1500`: 1 · `null (Not rated)`: 4.
- **URL format:** **66/66** CF URLs match `https://codeforces.com/problemset/problem/<id>/<idx>`; **4/4** CSES URLs match `https://cses.fi/problemset/task/<id>`.
- **Arena XP separation:** UI renders `CF 800`, `+8 Arena XP`, and `Unverified` separately on contest practice timer.

## 4. Daily Challenge (POTD) Sample (`getDailyPotdItems()`)
Verified 4 daily platforms active for `2026-12-27`: LeetCode (`longest-increasing-subsequence`), GeeksforGeeks (`kadanes-algorithm-1587115620/1`), Codeforces (`4/A`), CodeChef (`AMSGAME1`).

## 5. Pattern Library & Visualizer Data
- **Pattern Library ([pattern-library.ts](file:///Users/aryan/Desktop/dsa/src/lib/data/pattern-library.ts)):** **14 unique slugs**, **0 broken `representativeSlugs`**.
- **Algorithm Visualizer ([algorithms.ts](file:///Users/aryan/Desktop/dsa/src/lib/visualizer/algorithms.ts)):** **15 algorithms × 7 inputs (105 runs)** — **0 throws**, **0 empty arrays**, **0 `NaN`/`Infinity`**.

## 6. Database Schema & Migration Findings
- Authoritative Drizzle schema: [src/lib/db/schema.ts](file:///Users/aryan/Desktop/dsa/src/lib/db/schema.ts) (`drizzle/0000_easy_plazm.sql`).
- Legacy conflicting history: `supabase/migrations/` (5 SQL files) still exists in repo.
- Missing DB-level foreign keys: `userProblemProgress.problemId`, `userProblemEvents.problemId`, and `problemSubmissions.problemId` rely on app-level UUID/canonical-set validation only.
- Unused DB table: `problemSubmissions` is not yet wired to `CodeNotebook` writes.
