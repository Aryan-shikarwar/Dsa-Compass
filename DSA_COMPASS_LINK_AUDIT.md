# DSA Compass — Link & Navigation Audit

**Audit Date:** 2026-12-27  
**Environment:** Automated `HEAD` / API checks run locally + previous Playwright E2E navigation suite.

## 1. Internal Routes (HTTP 200 Verified Previously & Built Cleanly)

All primary and dynamic routes compile cleanly in Next.js `16.5.3` Turbopack (`58/58` static/partial routes):

- `/` — Home (manifest-derived counts, `Blind 75` starter card)
- `/sheets` — Curated Sheet Directory (10 roadmaps)
- `/sheets/[slug]` — Sheet Detail (all 10 slugs statically generated; breadcrumbs, Official Source link, ordered table)
- `/problems` — Canonical Problem Catalog (50 problems)
- `/problems/[slug]` — Problem Detail & Browser Practice Workspace (previous/next sequence links, YouTube links, Code Notebook)
- `/competitive` — 7-Tier Practice Ladder (66 Codeforces + 4 CSES)
- `/competitive/[id]` — Competitive Problem Detail (official CF rating or `Not rated`, Arena XP tracker, previous/next ladder links)
- `/potd/[id]` — Curated Daily Pick extra problems (6 items, minimal client DTO)
- `/revision` — Spaced Repetition Queue (`[1, 3, 7, 21, 60]` days)
- `/progress` — Topic Mastery & Progress
- `/insights` — 12-Week Activity Heatmap, Weak Topics, Data Export
- `/planner` — Personal Study Planner
- `/interviews` — Timed Mock Interview Mode
- `/dashboard` — Student Workspace Overview
- `/login`, `/signup` — Auth screens
- `/sitemap.xml`, `/robots.txt` — SEO routes

*Header/footer/breadcrumb links:* All desktop header items (`Overview`, `Explore Sheets`, `Practice`, `Competitive`, `Revision`, `Progress`, `Tools` dropdown → `Insights`, `Study Planner`, `Mock Interviews`, `Dashboard`), mobile drawer items, and footer links target valid internal routes.

## 2. Official Roadmap Source URLs

| URL | HTTP Status | Result |
| --- | ---: | --- |
| `https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OVOisMSecure` | `200` | Reachable |
| `https://neetcode.io/practice` | `200` | Reachable |
| `https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/` | `200` | Reachable |
| `https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/` | `200` | Reachable |
| `https://450dsa.com/` | `200` | Reachable |
| `https://leetcode.com/problemset/` | `403` | Bot-protection challenge on automated `HEAD` (valid in standard browsers) |

## 3. YouTube Explanation Links

- **Unique YouTube URLs checked:** `89`
- **Reachable (`2xx`/`3xx`):** `89`
- **Broken / blocked:** `0`
- **Duplicate YouTube URLs across distinct canonical problems:** `0` (verified by `src/lib/data/data-quality.test.ts`)

## 4. Extra POTD Practice URLs

| ID | URL | HTTP Status | Note |
| --- | --- | ---: | --- |
| `gfg-kadane` | `https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1` | `200` | Specific problem page |
| `gfg-missing-number` | `https://www.geeksforgeeks.org/problems/missing-number-in-array1416/1` | `200` | Specific problem page |
| `gfg-leaders-in-array` | `https://www.geeksforgeeks.org/problems/leaders-in-an-array-1587115620/1` | `200` | Specific problem page |
| `gfg-min-platforms` | `https://www.geeksforgeeks.org/problems/minimum-platforms-1587115620/1` | `200` | Specific problem page |
| `cc-max-subarray-k` | `https://www.codechef.com/practice` | `200` | Generic practice landing page (not a specific problem link; no fabricated URL substituted) |
| `cc-subarray-gcd-1` | `https://www.codechef.com/problems/AMSGAME1` | `200` | Specific problem page |

## 5. Competitive Programming URLs

- **Codeforces (`66` entries):** All 66 contestId+index pairs matched live records in `https://codeforces.com/api/problemset.problems` (`0` missing entries).
- **CSES (`4` entries):**
  - `https://cses.fi/problemset/task/1090` → `200`
  - `https://cses.fi/problemset/task/1633` → `200`
  - `https://cses.fi/problemset/task/1638` → `200`
  - `https://cses.fi/problemset/task/1666` → `200`

## Follow-Up Recommendations

- Replace `cc-max-subarray-k`'s generic `https://www.codechef.com/practice` link once an exact verified CodeChef problem slug is chosen by the team.
- Individual `leetcode.com/problems/*` pages are protected by Cloudflare against automated `HEAD` requests (`403`), so periodic manual spot-checks in a real browser are recommended.
