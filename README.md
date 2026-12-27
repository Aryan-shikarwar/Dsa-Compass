# DSA Compass

DSA Compass is a structured workspace for technical interview preparation. It brings problem sheets, coding practice, revision planning, and progress tracking into one place so it is easier to follow a consistent study routine.

**Live demo:** [dsa-compass-alpha.vercel.app](https://dsa-compass-alpha.vercel.app/)  
**Source:** [github.com/Aryan-shikarwar/Dsa-Compass](https://github.com/Aryan-shikarwar/Dsa-Compass)

## What is included

- **Curated problem roadmaps:** A shared problem catalogue maps canonical problems across overlapping interview sheets, so progress on a shared problem is not treated as unrelated work in each sheet.
- **Problem workspace:** Read problem statements, inspect examples and edge cases, write solutions, and review output.
- **Browser-based practice:** JavaScript and TypeScript run in browser workers; Python uses Pyodide in WebAssembly. TypeScript is transpiled for execution, not fully type-checked by that step.
- **Optional remote execution:** C++, C, Java, Go, Rust, C#, Kotlin, Swift, Ruby, and PHP can use a configured remote judge. This is intentionally disabled when no trusted provider is configured.
- **Progress and revision:** Track attempts, independent solves, hint-assisted solves, confidence, bookmarks, notes, and scheduled revision intervals.
- **Learning tools:** Pattern guides, hints, edge-case notes, a daily challenge, a study planner, revision queue, progress insights, and mock interview practice.
- **Competitive practice:** A separate Codeforces/CSES practice ladder complements interview-focused roadmaps.

The exact catalogue and coverage are maintained in the source files rather than being manually duplicated in the interface.

## Technology

| Layer | Implementation |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS v4 |
| Authentication | Better Auth |
| Database | Neon Serverless Postgres |
| Data access and migrations | Drizzle ORM and Drizzle Kit |
| Validation | Zod |
| Unit tests | Vitest |
| Browser tests | Playwright |
| Optional load testing | k6 |

Dependency versions and scripts are defined in `package.json`.

## Run locally

Requirements: Node.js and npm.

```bash
git clone https://github.com/Aryan-shikarwar/Dsa-Compass.git
cd Dsa-Compass
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app can run in a developer preview configuration without a database connection. In that mode, account-backed progress is not persisted. To enable persistent accounts and progress, configure the server-side environment variables below and apply the Drizzle schema to a Neon database.

## Environment configuration

See [.env.example](./.env.example). The main variables are:

- `DATABASE_URL`: Neon Postgres connection string. Keep it server-side.
- `BETTER_AUTH_SECRET`: A strong random secret. Generate one with `openssl rand -base64 32`.
- `BETTER_AUTH_URL`: The canonical application URL. Use HTTPS in production.
- `NEXT_PUBLIC_APP_URL`: Public application URL used for links and metadata.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: Optional Google OAuth credentials.
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`: Optional GitHub OAuth credentials.

Never commit a real database URL, OAuth secret, or authentication secret.

### Optional remote code execution

Remote languages remain unavailable until a trusted isolated execution provider is configured:

- **Compiler Explorer:** Set `REMOTE_JUDGE_PROVIDER=godbolt`. The application uses a server-controlled compiler allowlist; the browser cannot choose arbitrary compiler endpoints.
- **Piston-compatible service:** Set `PISTON_API_URL` and, where appropriate, `PISTON_ALLOWED_HOSTS` to restrict the destination host.

Use HTTPS for remote providers in production. Treat all submitted source code as untrusted. Do not point these settings at a service that executes submitted code without isolation, resource limits, and network restrictions.

JavaScript, TypeScript, and Python browser runners provide practice feedback only. A browser worker is not a hardened security boundary, and client-side execution results should not be treated as a trusted grading authority.

## Database and migrations

Drizzle is the canonical schema and migration workflow for the Neon database:

```bash
npm run db:generate
npm run db:push
npm run db:studio
```

The legacy SQL files under `supabase/migrations/` are retained as historical project material. Do **not** apply those files to the Neon database; use the Drizzle schema and migrations for the current application.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test` | Run the Vitest suite |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run format` | Format supported files with Prettier |
| `npm run format:check` | Check formatting without changing files |

For a local browser-test run, install the Playwright browser required by the project before running the end-to-end suite.

## Load testing

A k6 scenario is provided in [loadtest/k6-staging.js](./loadtest/k6-staging.js). Run it only against a staging environment with disposable test data:

```bash
BASE_URL=https://your-staging-url k6 run loadtest/k6-staging.js
```

Do not run high-volume tests against a live user environment without explicit approval.

## Engineering notes

- The DSA catalogue, roadmap mappings, and problem test data live under `src/lib/data/`.
- Progress and revision workflows live under `src/lib/actions/` and `src/lib/learning/`.
- API request guards and execution restrictions live under `src/lib/security/` and `src/app/api/`.
- The `docs` and `DSA_COMPASS_*_REPORT.md` files capture design, QA, security, and audit work. Treat dated audit findings as snapshots, not as proof that the current deployment has passed every check.

Before deploying, run the build, lint, type checks, and relevant tests in the target environment. A successful local build alone does not confirm that OAuth, Neon migrations, remote execution, or production rate limiting are correctly configured.
