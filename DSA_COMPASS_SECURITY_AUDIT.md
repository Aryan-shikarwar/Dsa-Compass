# DSA Compass — Read-Only Security & Validation Audit

**Audit Date:** 2026-12-27 (READ-ONLY)

## 1. Code Execution & Sandbox Boundaries
- **Server execution (`/api/execute`):** Local compilers, interpreters, `child_process`, `exec`, and `spawn` are completely removed. Valid payloads for `c++`, `c`, `java`, `python`, `ruby`, `swift` return **HTTP `503`** (`"unavailable": true`); invalid schemas return **HTTP `400`**.
- **Client execution (`src/lib/runner/sandbox.ts`, `python-sandbox.ts`):** Browser JS/TS run in isolated Blob Web Workers with timeout termination and Blob URL cleanup; Python 3 runs via Pyodide WASM CDN (`cdn.jsdelivr.net`).
- **Residual hygiene finding:** `runSynchronously()` (`new Function`) remains at [sandbox.ts:403](file:///Users/aryan/Desktop/dsa/src/lib/runner/sandbox.ts#L403), invoked only by `__runServerReferenceSuiteForTests()` (line 874). Move to a test-only module.

## 2. Hidden Test-Case Isolation
- **Bundle scan (`.next/static/chunks/`):** Scanned **33 JS files (1,481,590 bytes)** and **1 CSS file (112,804 bytes)**: **0 hits** for `hiddenTestCases: [{`, `POTD_HIDDEN_TEST_SUITES`, `COMPETITIVE_HIDDEN_TEST_SUITES`, `child_process`, or `execFile`.
- **Server-only guards:** `problem-testcases-server.ts`, `competitive-hidden-testcases-server.ts`, and `potd-hidden-testcases-server.ts` guard against browser import via `typeof window !== "undefined" && !process.env["VITEST"]`. *(Note: the official `server-only` npm package is not installed.)*
- **Source maps:** `productionBrowserSourceMaps: false`; live probe `/_next/static/chunks/main.js.map` → HTTP `404`.

## 3. Dangerous-Sink Static Scan (`src/`, excluding tests)
- `dangerouslySetInnerHTML`: **0** · `.innerHTML=`/`.outerHTML=`: **0** · `eval(`: **0** · `exec`/`spawn`: **0** · `javascript:` URLs: **0** · `target="_blank"` missing `noopener`: **0 / 16**.
- Live Playwright XSS probe on `/problems/two-sum` notes (`<img src=x onerror="window.__xssTriggered=1">`): `xssTriggered: false`, `rawTextPreserved: true`.

## 4. API Abuse Protection & Headers
- **CSP & framing:** `X-Frame-Options: DENY` and `Content-Security-Policy` configured across routes in `next.config.ts`. CSP permits `'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'` for Next.js hydration, Blob Workers, and Pyodide WASM.
- **`/api/transpile`:** Enforces `415` (`text/plain`), `400` (malformed JSON & strict Zod extra keys), `413` (`300 KB` stream cap), and concurrency limit `8`. **Minor findings:** `X-Request-Id` omitted on `200`/`422`/`500`; `ts.transpileModule` runs synchronously on Node event loop.
- **Rate limiting:** Process-local in-memory `Map` (`createRateLimiter`); [api-guards.ts:83-94](file:///Users/aryan/Desktop/dsa/src/lib/security/api-guards.ts#L83-L94) trusts `cf-connecting-ip` and first `x-forwarded-for` hop unconditionally. Requires Cloudflare WAF / Upstash Redis in multi-instance production.

## 5. Auth, Session & Redirect Safety
- **Better Auth ([src/lib/auth.ts](file:///Users/aryan/Desktop/dsa/src/lib/auth.ts)):** `httpOnly: true`, `sameSite: "lax"`, `secure: isProd`, `trustedOrigins: [appUrl]`, 7-day expiry / 24h update age, 5-min `cookieCache`.
- **Unconfigured gaps:** `requireEmailVerification` and password-reset mailer not yet enabled; live `DATABASE_URL` / `BETTER_AUTH_SECRET` absent locally and on Vercel.
- **Open redirect protection:** `getSafeRedirectUrl` passed 13/13 unit tests blocking `//evil.example`, `/\evil.example`, `\\evil.example`, encoded backslashes, control chars, and external origins.
- **Dependency audit:** `npm audit --omit=dev` unreachable from offline sandbox — **must be re-run online before production**.
