# DSA Compass — Independent Security Audit Report

**Audit Date:** 2026-12-27  
**Workspace:** `/Users/aryan/Desktop/dsa` (branch `main`)  
**Verdict:** **`READY FOR STAGING`** (no Critical/High exploitable vulnerabilities found in code; live DB/auth env & online dependency audit remain open prior to production launch).

---

## 1. Static Dangerous-Sink Scan (`src/`, excluding `*.test.*`)

| Pattern | Hits | Assessment |
| --- | --- | --- |
| `dangerouslySetInnerHTML` | **0** | Safe |
| `.innerHTML=` / `.outerHTML=` | **0** | Safe |
| `eval(` | **0** | Safe |
| `child_process` | **1** (comment only at `src/app/api/execute/route.ts:234`) | Safe — local execution removed |
| `execFile` / `execSync` / `spawn` / `spawnSync` | **0** | Safe |
| `javascript:` URLs | **0** | Safe |
| Empty `onClick={() => {}}` | **0** | Safe |
| `href="#"` | **0** | Safe |
| `target="_blank"` missing `noopener` | **0** (all 16 checked across multi-line JSX) | Safe |
| `new Function(` | **4** (`src/lib/runner/sandbox.ts:434, 564(comment), 618, 798`) | Lines 618 & 798 are inside isolated Web Worker template strings; line 434 is `runSynchronously`, called only by `__runServerReferenceSuiteForTests()` (line 874). Recommend moving test-only runner out of `sandbox.ts`. |
| Direct `localStorage` | **12** across 6 files | Scoped via `getCpSolvedKey()`, `getPotdHistoryKey()`, `getNotebookStorageKey()`, `THEME_STORAGE_KEY`, `account-storage.ts`, and `data-export.ts`. |

---

## 2. Client Bundle & Hidden Test-Case Leakage Scan

Scanned all **33 JS chunks (1,481,590 bytes)** and **1 CSS chunk (112,804 bytes)** in `.next/static/chunks/`:
- `hiddenTestCases: [{` → **0 hits**
- `POTD_HIDDEN_TEST_SUITES` → **0 hits**
- `COMPETITIVE_HIDDEN_TEST_SUITES` → **0 hits**
- `child_process` / `execFile` → **0 hits**
- Production source map probe (`/ _next/static/chunks/main.js.map`) → **HTTP `404`** (`productionBrowserSourceMaps: false`)

---

## 3. Live HTTP API & Security Header Verification (`127.0.0.1:3000`)

### Security Headers
- All checked routes return `X-Frame-Options: DENY` and a configured `Content-Security-Policy` header (`default-src 'self'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `worker-src 'self' blob:`, `connect-src 'self' https://cdn.jsdelivr.net`).
- `/dashboard`: `Cache-Control: private, no-store, max-age=0`.
- `/api/auth/session`: HTTP `503` (unconfigured DB/auth preview mode), `Cache-Control: no-store, max-age=0`.
- Public static routes (`/`, `/problems`, `/sheets`, etc.): `s-maxage=31536000`.

### `POST /api/execute` (RCE Verification)
| Payload | HTTP Status | Response |
| --- | --- | --- |
| `language: "c++"`, valid schema | **503** | `{"compiled":false,"unavailable":true,...}` |
| `language: "c"`, valid schema | **503** | `{"compiled":false,"unavailable":true,...}` |
| `language: "java"`, valid schema | **503** | `{"compiled":false,"unavailable":true,...}` |
| `language: "python"`, valid schema | **503** | `{"compiled":false,"unavailable":true,...}` |
| `language: "ruby"`, valid schema | **503** | `{"compiled":false,"unavailable":true,...}` |
| `language: "swift"`, valid schema | **503** | `{"compiled":false,"unavailable":true,...}` |
| Missing `version` or invalid enum (`"cpp"`) | **400** | `{"compiled":false,"error":"Invalid execution request payload."}` |

No local compiler, interpreter, or child process can be invoked.

### `POST /api/transpile` (Abuse & Validation Guards)
| Test Case | HTTP Status | Notes |
| --- | --- | --- |
| Valid TypeScript (`code` string) | **200** | `Cache-Control: no-store, max-age=0`; **Finding:** `X-Request-Id` header missing on `200`/`422`/`500` |
| Wrong `Content-Type` (`text/plain`) | **415** | Rejected cleanly |
| Malformed JSON (`{bad json`) | **400** | Rejected cleanly |
| Oversized payload (`300 KB`) | **413** | Stream byte cap enforced at 256 KB |
| Unexpected extra field (`extra: true`) | **400** | Strict Zod schema rejects unknown keys |

### XSS & Open Redirect Checks
- **Stored/Reflected XSS probe (live Playwright on `/problems/two-sum`):** Entering `<img src=x onerror="window.__xssTriggered=1">` into notes resulted in **`xssTriggered: false`**, **`rawTextPreserved: true`**.
- **Open redirect checks:** `getSafeRedirectUrl` in `src/lib/validations/auth.ts` passed 13/13 unit tests (blocking `//evil.example`, `/\evil.example`, `\\evil.example`, encoded backslashes, external origins, control chars); live `/login?redirect=...` returned HTTP `200` without redirecting.

---

## 4. Authentication, Authorization & Session Posture

Reviewed [src/lib/auth.ts](file:///Users/aryan/Desktop/dsa/src/lib/auth.ts), [src/lib/auth/actions.ts](file:///Users/aryan/Desktop/dsa/src/lib/auth/actions.ts), [src/proxy.ts](file:///Users/aryan/Desktop/dsa/src/proxy.ts), and [src/lib/actions/progress.ts](file:///Users/aryan/Desktop/dsa/src/lib/actions/progress.ts):
- Better Auth cookies use `httpOnly: true`, `sameSite: "lax"`, `secure: isProd`, `trustedOrigins: [appUrl]`, 7-day expiry / 24h update age.
- `signInAction`, `signUpAction`, and `signOutAction` validate with Zod, return generic error messages (never leaking raw DB/OAuth errors), and sanitize redirects with `getSafeRedirectUrl`.
- Progress Server Actions never accept client-supplied `userId`; `progress.ts` resolves identity strictly via `getServerSession()` and validates against `CANONICAL_PROBLEM_IDS`.
- Cross-account client storage isolation verified in `e2e/storage-isolation.spec.ts` (part of the Playwright suite).

---

## 5. Security Residual Risks

1. **Medium — Rate-limit IP spoofing & single-instance state:** [api-guards.ts](file:///Users/aryan/Desktop/dsa/src/lib/security/api-guards.ts#L83-L94) trusts `cf-connecting-ip` and first `x-forwarded-for` hop unconditionally; in-memory buckets do not share state across serverless instances. Mitigate with Cloudflare WAF / Upstash Redis in production.
2. **Medium — CSP script policy:** `next.config.ts` permits `'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'` to support Next.js hydration, Blob JS workers, and Pyodide WASM. Documented trade-off; keep user HTML sinks strictly absent.
3. **Medium — Auth lifecycle unconfigured:** No `requireEmailVerification` or password-reset email provider configured; `cookieCache.maxAge` is 5 minutes (brief revocation window).
4. **Medium — Dependency CVE scan unverified online:** `npm audit --omit=dev` could not reach the npm registry from the offline sandbox during this audit. Re-run in CI before production.
5. **Low — `runSynchronously()` co-located in client-imported `sandbox.ts`:** Never called from UI, only from `__runServerReferenceSuiteForTests()`, but should be moved into a test-only module.
6. **Low — `ts.transpileModule` synchronous CPU cost:** Bounded to 8 concurrent 200 KB requests; still runs on Node event loop.
7. **Low — Missing `X-Request-Id` on `/api/transpile` 200/422/500 responses.**
