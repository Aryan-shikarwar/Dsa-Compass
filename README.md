# DSA Compass

Unified Data Structures & Algorithms interview preparation workspace built with Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM (Neon Serverless Postgres), and Better Auth.

## Key Features

- **Canonical Problem Deduplication**: 50 curated canonical DSA problems mapped across 10 overlapping interview roadmaps (290 junction mappings). Solving a problem updates progress across every sheet that contains it.
- **Decoupled Solving & Spaced Revision**: Solving status (`attempted`, `solved_with_hints`, `solved_independent`), bookmarks, confidence ratings (1–5), notes (up to 5,000 chars), and spaced repetition (`[1, 3, 7, 21, 60]` days) are persisted independently.
- **In-Browser Practice Code Runner**:
  - **JavaScript (ES2023)**: Ephemeral Web Worker with timeout, cancellation, Blob URL cleanup, and best-effort capability shadowing.
  - **TypeScript**: Syntax-only transpilation via `POST /api/transpile` (NOT full semantic type checking) + browser Web Worker execution.
  - **Python 3**: Per-request Pyodide `v0.27.4` WebAssembly Web Worker loaded from jsDelivr CDN with separate init (20s) and execution (5s) timeouts.
  - **Server-side languages (C++, C, Java, Go, Rust, C#, Kotlin, Swift, Ruby, PHP)**: **Temporarily unavailable** (`POST /api/execute` returns HTTP `503` unless a trusted, isolated remote Piston sandbox is configured via `PISTON_API_URL`; local host execution has been completely removed).
- **Character-Level Output Diff Highlighter**: Wrong/extra characters highlighted in red on failing test outputs (`src/lib/runner/output-diff.ts`).
- **Curated Daily Challenge & Competitive Practice Ladder**: Self-reported practice streak and 70-problem Codeforces/CSES practice ladder with Arena Points (account-scoped `localStorage` in preview mode).
- **Rule-Based Roadmap Recommender**: Deterministic 3-step study guide (`src/lib/ai/recommender.ts`) with no external LLM API calls.
- **Zero-Code Hints & Edge-Case Guides**: Covered for all canonical, competitive, and extra daily problems.

## Important Security & Trust Model Notes

- **Client-side Worker results are untrusted practice feedback** (`trustLevel: "client-practice"`). A Web Worker is not a complete security boundary; genuine hidden test cases live strictly in `src/lib/data/problem-testcases-server.ts` and are **not** bundled into client JavaScript.
- **Host execution is permanently removed** from `POST /api/execute`.
- **Rate limiters** in `src/lib/security/api-guards.ts` are process-local (suitable for single-instance local audits only). For multi-instance production, enforce rate limits at the edge (e.g., Cloudflare WAF / Vercel Firewall) or with shared Redis/Upstash.
- **Auth & Preview Mode**: When `DATABASE_URL` and a 32+ character `BETTER_AUTH_SECRET` (plus HTTPS `BETTER_AUTH_URL` in production) are absent, the app runs in Developer Preview mode without persisting account records.

## Local Setup

```bash
npm install
cp .env.example .env.local # Optional: fill Neon Postgres & Better Auth values
npm run dev
```

### Environment Variables

See `.env.example` for placeholders:
- `DATABASE_URL` — Neon Postgres connection string (server-only)
- `BETTER_AUTH_SECRET` — Random 32+ character secret (generate with `openssl rand -base64 32`)
- `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` — Canonical app URL (**must be HTTPS in production**)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Optional Google OAuth
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` — Optional GitHub OAuth
- `PISTON_API_URL` / `PISTON_ALLOWED_HOSTS` — Optional isolated remote execution service (HTTPS required in production)

## Database & Migrations

- **Canonical migration system**: Drizzle ORM (`drizzle.config.ts`, `src/lib/db/schema.ts`, `drizzle/`).
- Do **not** run legacy SQL files under `supabase/migrations/` against Neon Postgres.
- Commands: `npm run db:generate`, `npm run db:push`, `npm run db:studio`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build (`next build`) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run test` | Run Vitest unit & security test suite |
| `npm run test:e2e` | Run Playwright E2E suite |
| `npm run format:check` | Verify Prettier formatting |

## Load Testing (Staging Only)

A repeatable k6 script is provided at `loadtest/k6-staging.js`. Do **not** run high-volume load tests against production without explicit approval and disposable data.

```bash
BASE_URL=https://your-staging-url k6 run loadtest/k6-staging.js
```

## Deployment Notes

Deployed on Vercel (`next` 16.5.3, Node.js runtime). Configure environment variables in Vercel Project Settings before enabling persistent authentication and database progress.
