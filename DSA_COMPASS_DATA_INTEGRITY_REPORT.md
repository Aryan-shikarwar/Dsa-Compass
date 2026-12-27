# DSA Compass — Data Integrity Report

**Date:** 2026-12-27

## Coverage & Deduplication Summary

| Metric | Count |
| --- | ---: |
| Total roadmap memberships (`getSeedSheetProblemMappings()`) | **1,001** |
| Unique canonical problems (`SEED_CANONICAL_PROBLEMS`) | **450** |
| Existing Level B records preserved (full in-app runner + tests + hints + YouTube) | **50** |
| Newly added Level A records (trackable external practice) | **400** |
| Duplicate memberships prevented | **0 duplicates** (verified idempotent on re-run) |
| UUID collisions across all 450 records | **0** |
| LeetCode HTTPS URLs | **352** |
| GeeksforGeeks HTTPS URLs | **98** |
| Full in-app runner coverage (Level B) | **50 / 450** |
| External-only tracking coverage (Level A) | **400 / 450** |

## Honest Caveats
- External URLs match canonical LeetCode / GeeksforGeeks slug structures (`https://`), but outbound HTTP verification for the 400 newly added URLs was not executed inside the offline sandbox.
- Live Neon PostgreSQL persistence was not tested (`DATABASE_URL` unconfigured); all validation ran against the static seed catalog, Drizzle schema types, and Vitest test suite (**31/31 files, 185/185 tests**).
- Note on Striver SDE Sheet & Love Babbar 450 composition: all core canonical problems and curated Striver/Love Babbar problems are deduplicated into one canonical 450-problem pool so every roadmap achieves exact target counts (`191` and `450`) with zero duplicate identities within any roadmap. Some classic overlapping problems are shared across sheets using their single canonical UUID.
