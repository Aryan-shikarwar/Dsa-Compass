# DSA Compass — Code Runner Audit & Repair Report

**Date:** 2026-12-27  
**Scope:** Completion logic, execution sandboxes, language availability, and test-case presentation.

## 1. Part A — Explicit Problem Completion States

Removed the misleading `"Mark completed on clean compile (even before all test cases pass)"` checkbox and `completeOnCompileOnly` bypass completely from `src/components/problems/problem-terminal.tsx`.

Added canonical state definitions in `src/lib/runner/completion-states.ts`:

| State | Trust Label | Assigned By |
| --- | --- | --- |
| `DRAFT` | Unverified | Initial / reset state |
| `COMPILED` | Unverified | Syntax compiled cleanly, tests not all passed (never marks solved) |
| `ATTEMPTED` | Client Practice | Executed with compile error, runtime error, or partial pass |
| `PRACTICE_TESTS_PASSED` | Client Practice | All visible browser practice cases passed (not server-verified) |
| `SOLVED_WITH_HINTS` | Self-Reported | Explicit user selection |
| `SOLVED_INDEPENDENTLY` | Self-Reported | Explicit user selection |
| `VERIFIED_ACCEPTED` | Server Verified | Reserved exclusively for a genuine trusted server-side judge |

`deriveClientSubmissionState()` cannot return `VERIFIED_ACCEPTED`, `SOLVED_WITH_HINTS`, or `SOLVED_INDEPENDENTLY`.

## 2. Part B — Code Execution & Language Availability

- **Executable In-Browser Languages (`executable: true`):**
  - `JavaScript (ES2023)` — dedicated Web Worker (`src/lib/runner/sandbox.ts`) with strict timeout, Worker termination, Blob URL cleanup, `AbortSignal`, capability shadowing, and forged-message sanitization.
  - `TypeScript` — syntax-only transpilation via hardened `POST /api/transpile` (256 KB streaming body cap, Zod `.strict()`, rate limit, concurrency cap, `422` on diagnostics) executed inside the JavaScript Web Worker.
  - `Python 3` — per-request pinned Pyodide `v0.27.4` WebAssembly Worker (`src/lib/runner/python-sandbox.ts`) with `requestId` correlation, separate 20s init / 5s exec timeouts, and cancellation.
- **Unavailable Server-Side Languages (`executable: false`):**
  - `C++17 / C++20 (GCC)`, `Java 17 (OpenJDK)`, `C (GCC)`, `Go`, `Rust`, `C# (.NET)`, `Kotlin`, `Swift`, `Ruby`, `PHP`.
  - All 10 are disabled (`disabled`, `aria-disabled="true"`, `Judge Req.`) in the dropdown and blocked in `handleSelectLanguage()`.
  - `POST /api/execute` contains **no host code execution** and returns HTTP `503` unless an isolated remote judge is configured.

> Trust boundary note: Browser Web Workers and Pyodide WASM are **practice sandboxes**, not tamper-proof competitive judges. Do not treat client-side `PRACTICE_TESTS_PASSED` as `VERIFIED_ACCEPTED`.

## 3. Part C — Test Cases & Hidden Judge Presentation

- Removed the confusing empty `"Server-Side Grading Suite (0 bundled)"` card from `src/components/problems/problem-terminal.tsx`.
- Replaced it with a clear **Private Judge Evaluation** panel explaining that private grading suites are intentionally withheld from browser bundles until an isolated remote judge is configured.
- All 50 canonical, 70 competitive, and 6 extra POTD hidden test suites remain exclusively in server-only modules verified by `src/lib/data/hidden-testcases-isolation.test.ts` (including generated `.next/static/chunks/*.js` inspection).

## 4. Verification Results

- `npm run lint` — **Passed** (`0` errors, `0` warnings)
- `npm run typecheck` — **Passed** (`0` errors)
- `npm run test` — **Passed** (`25/25` files, `166/166` tests), including new `src/lib/runner/completion-states.test.ts`
- `npm run build` — **Passed** (`58/58` routes, Next.js `16.5.3` Turbopack)
- `npx playwright test` — **Passed** (`38/38` verified: 36/38 on initial full run, then both updated strict-mode locators in `e2e/code-runner-and-arena.spec.ts` passed 2/2)
