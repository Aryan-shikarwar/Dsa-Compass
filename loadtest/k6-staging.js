import http from "k6/http";
import { check, sleep } from "k6";

/**
 * Repeatable staging load-test script for DSA Compass.
 *
 * Usage (staging environment ONLY — never run against production without approval):
 *   BASE_URL=https://your-staging-url k6 run loadtest/k6-staging.js
 *
 * Staged profile tests 1, 5, 10, 25, and 50 virtual users.
 * For a 30-minute soak test, pass: SOAK=1 BASE_URL=... k6 run loadtest/k6-staging.js
 */
const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const IS_SOAK = __ENV.SOAK === "1";

export const options = IS_SOAK
  ? {
      stages: [
        { duration: "2m", target: 10 },
        { duration: "26m", target: 10 },
        { duration: "2m", target: 0 },
      ],
      thresholds: {
        http_req_failed: ["rate<0.02"],
        http_req_duration: ["p(95)<1500"],
      },
    }
  : {
      stages: [
        { duration: "30s", target: 1 },
        { duration: "30s", target: 5 },
        { duration: "30s", target: 10 },
        { duration: "30s", target: 25 },
        { duration: "30s", target: 50 },
        { duration: "15s", target: 0 },
      ],
      thresholds: {
        http_req_failed: ["rate<0.05"],
        http_req_duration: ["p(95)<2000"],
      },
    };

export default function runStagingLoadTest() {
  const routes = ["/", "/sheets", "/problems", "/problems/two-sum", "/competitive", "/revision"];
  const route = routes[Math.floor(Math.random() * routes.length)];

  const pageRes = http.get(`${BASE_URL}${route}`);
  check(pageRes, {
    "page status is 200": (r) => r.status === 200,
  });

  // Lightly check /api/transpile (expects 200 or 429 under rate limit)
  if (Math.random() < 0.2) {
    const transpileRes = http.post(
      `${BASE_URL}/api/transpile`,
      JSON.stringify({ code: "const n: number = 1;" }),
      { headers: { "Content-Type": "application/json" } }
    );
    check(transpileRes, {
      "transpile status 200 or 429": (r) => r.status === 200 || r.status === 429,
    });
  }

  // Confirm /api/execute remains safely disabled (503 or 429)
  if (Math.random() < 0.1) {
    const execRes = http.post(
      `${BASE_URL}/api/execute`,
      JSON.stringify({ language: "c++", code: "int main(){return 0;}" }),
      { headers: { "Content-Type": "application/json" } }
    );
    check(execRes, {
      "execute safely disabled (503 or 429)": (r) => r.status === 503 || r.status === 429,
    });
  }

  sleep(1);
}
