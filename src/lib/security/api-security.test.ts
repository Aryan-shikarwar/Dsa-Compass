import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

const mockExec = vi.fn();
const mockExecFile = vi.fn();
const mockSpawn = vi.fn();
const mockSpawnSync = vi.fn();
const mockExecSync = vi.fn();
const mockFork = vi.fn();

vi.mock("node:child_process", () => ({
  exec: mockExec,
  execFile: mockExecFile,
  spawn: mockSpawn,
  spawnSync: mockSpawnSync,
  execSync: mockExecSync,
  fork: mockFork,
  default: {
    exec: mockExec,
    execFile: mockExecFile,
    spawn: mockSpawn,
    spawnSync: mockSpawnSync,
    execSync: mockExecSync,
    fork: mockFork,
  },
}));

import {
  POST as executePost,
  __resetExecuteRateLimiterForTests,
} from "@/app/api/execute/route";
import {
  POST as transpilePost,
  __resetTranspileRateLimiterForTests,
} from "@/app/api/transpile/route";
import { MAX_API_BODY_BYTES, createRateLimiter } from "./api-guards";

function makeJsonRequest(
  url: string,
  body: string,
  extraHeaders: Record<string, string> = {}
): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...extraHeaders,
    },
    body,
  });
}

function makeStreamingRequest(
  url: string,
  totalBytes: number,
  extraHeaders: Record<string, string> = {}
): NextRequest {
  const chunk = new TextEncoder().encode("a".repeat(16 * 1024));
  let sent = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (sent >= totalBytes) {
        controller.close();
        return;
      }
      const remaining = totalBytes - sent;
      const slice = remaining < chunk.byteLength ? chunk.slice(0, remaining) : chunk;
      sent += slice.byteLength;
      controller.enqueue(slice);
    },
  });

  return new NextRequest(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...extraHeaders,
    },
    body: stream,
    duplex: "half",
  } as ConstructorParameters<typeof NextRequest>[1]);
}

function expectNoChildProcessLaunched() {
  expect(mockExec).not.toHaveBeenCalled();
  expect(mockExecFile).not.toHaveBeenCalled();
  expect(mockSpawn).not.toHaveBeenCalled();
  expect(mockSpawnSync).not.toHaveBeenCalled();
  expect(mockExecSync).not.toHaveBeenCalled();
  expect(mockFork).not.toHaveBeenCalled();
}

describe("POST /api/execute security protections", () => {
  const savedPiston = process.env["PISTON_API_URL"];
  const savedAllowLocal = process.env["ALLOW_LOCAL_EXECUTION"];
  const savedRemoteProvider = process.env["REMOTE_JUDGE_PROVIDER"];

  beforeEach(() => {
    vi.clearAllMocks();
    __resetExecuteRateLimiterForTests();
    delete process.env["PISTON_API_URL"];
    delete process.env["ALLOW_LOCAL_EXECUTION"];
    delete process.env["REMOTE_JUDGE_PROVIDER"];
  });

  afterEach(() => {
    if (savedPiston !== undefined) process.env["PISTON_API_URL"] = savedPiston;
    else delete process.env["PISTON_API_URL"];
    if (savedAllowLocal !== undefined) process.env["ALLOW_LOCAL_EXECUTION"] = savedAllowLocal;
    else delete process.env["ALLOW_LOCAL_EXECUTION"];
    if (savedRemoteProvider !== undefined)
      process.env["REMOTE_JUDGE_PROVIDER"] = savedRemoteProvider;
    else delete process.env["REMOTE_JUDGE_PROVIDER"];
  });

  it.each([
    ["c++", `#include <cstdlib>\nint main(){ system("id"); return 0; }`],
    ["c", `#include <stdlib.h>\nint main(){ system("whoami"); return 0; }`],
    ["java", `class Main { public static void main(String[] a) throws Exception { Runtime.getRuntime().exec("id"); } }`],
    ["ruby", `puts %x(id)`],
    ["swift", `import Foundation\nlet p = Process(); p.executableURL = URL(fileURLWithPath: "/usr/bin/id")`],
  ])("blocks %s local execution with HTTP 503 and launches no child process", async (language, code) => {
    const res = await executePost(
      makeJsonRequest("http://localhost/api/execute", JSON.stringify({ language, code }))
    );
    expect(res.status).toBe(503);
    const json = (await res.json()) as { compiled: boolean; unavailable?: boolean; error?: string };
    expect(json.compiled).toBe(false);
    expect(json.unavailable).toBe(true);
    expect(json.error).toMatch(/temporarily unavailable/i);
    expect(json.error).not.toMatch(/\/Users|\/var|\/tmp|stack/i);
    expectNoChildProcessLaunched();
  });

  it("cannot be bypassed by setting ALLOW_LOCAL_EXECUTION=true", async () => {
    process.env["ALLOW_LOCAL_EXECUTION"] = "true";
    const res = await executePost(
      makeJsonRequest(
        "http://localhost/api/execute",
        JSON.stringify({ language: "ruby", code: `system("id")` })
      )
    );
    expect(res.status).toBe(503);
    expectNoChildProcessLaunched();
  });

  it.each(["/bin/sh", "/usr/bin/python3", "bash", "../../bin/id", "cmd.exe"])(
    "rejects arbitrary executable path or command language '%s' with HTTP 400",
    async (badLang) => {
      const res = await executePost(
        makeJsonRequest(
          "http://localhost/api/execute",
          JSON.stringify({ language: badLang, code: "id" })
        )
      );
      expect(res.status).toBe(400);
      expectNoChildProcessLaunched();
    }
  );

  it("enforces Content-Type, streaming body limit, and rate limiting", async () => {
    const badType = new NextRequest("http://localhost/api/execute", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ language: "c++", code: "int main(){}" }),
    });
    expect((await executePost(badType)).status).toBe(415);

    const oversized = makeStreamingRequest(
      "http://localhost/api/execute",
      MAX_API_BODY_BYTES + 4096,
      { "cf-connecting-ip": "203.0.113.10" }
    );
    expect((await executePost(oversized)).status).toBe(413);

    for (let i = 0; i < 20; i++) {
      const r = await executePost(
        makeJsonRequest(
          "http://localhost/api/execute",
          JSON.stringify({ language: "c++", code: "int main(){}" }),
          { "cf-connecting-ip": "198.51.100.7" }
        )
      );
      expect(r.status).toBe(503);
    }
    const limited = await executePost(
      makeJsonRequest(
        "http://localhost/api/execute",
        JSON.stringify({ language: "c++", code: "int main(){}" }),
        { "cf-connecting-ip": "198.51.100.7" }
      )
    );
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBeTruthy();
    expectNoChildProcessLaunched();
  });
});

describe("POST /api/transpile security protections", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    __resetTranspileRateLimiterForTests();
  });

  it("transpiles valid TypeScript without executing it on the server", async () => {
    const res = await transpilePost(
      makeJsonRequest(
        "http://localhost/api/transpile",
        JSON.stringify({
          code: `function twoSum(nums: number[], target: number): number[] { throw new Error("MUST_NOT_RUN"); }`,
        })
      )
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as { compiled: boolean; jsCode?: string };
    expect(json.compiled).toBe(true);
    expect(json.jsCode).toContain("function twoSum(nums, target)");
    expect(json.jsCode).not.toContain(": number[]");
    expectNoChildProcessLaunched();
  });

  it("returns HTTP 422 on TypeScript syntax diagnostics", async () => {
    const res = await transpilePost(
      makeJsonRequest(
        "http://localhost/api/transpile",
        JSON.stringify({ code: "function broken( { return ;" })
      )
    );
    expect(res.status).toBe(422);
    const json = (await res.json()) as { compiled: boolean; error?: string; note?: string };
    expect(json.compiled).toBe(false);
    expect(json.error).toBeTruthy();
    expect(json.note).toMatch(/syntax transpilation only/i);
  });

  it("rejects wrong Content-Type with HTTP 415", async () => {
    const req = new NextRequest("http://localhost/api/transpile", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ code: "const x: number = 1;" }),
    });
    const res = await transpilePost(req);
    expect(res.status).toBe(415);
  });

  it("rejects malformed JSON and empty bodies with HTTP 400", async () => {
    const badJson = await transpilePost(
      makeJsonRequest("http://localhost/api/transpile", "{ not valid json")
    );
    expect(badJson.status).toBe(400);

    const empty = await transpilePost(makeJsonRequest("http://localhost/api/transpile", "   "));
    expect(empty.status).toBe(400);
  });

  it("rejects invalid schema payloads with HTTP 400", async () => {
    const missing = await transpilePost(
      makeJsonRequest("http://localhost/api/transpile", JSON.stringify({}))
    );
    expect(missing.status).toBe(400);

    const nonString = await transpilePost(
      makeJsonRequest("http://localhost/api/transpile", JSON.stringify({ code: 12345 }))
    );
    expect(nonString.status).toBe(400);
  });

  it("rejects oversized streaming payloads with HTTP 413 even with spoofed Content-Length", async () => {
    const req = makeStreamingRequest("http://localhost/api/transpile", MAX_API_BODY_BYTES + 1024, {
      "content-length": "10",
    });
    const res = await transpilePost(req);
    expect(res.status).toBe(413);
  });

  it("rate limits repeated requests per trusted Cloudflare client IP while allowing other clients", async () => {
    for (let i = 0; i < 30; i++) {
      const r = await transpilePost(
        makeJsonRequest(
          "http://localhost/api/transpile",
          JSON.stringify({ code: "const a: number = 1;" }),
          { "cf-connecting-ip": "203.0.113.55" }
        )
      );
      expect(r.status).toBe(200);
    }

    const blocked = await transpilePost(
      makeJsonRequest(
        "http://localhost/api/transpile",
        JSON.stringify({ code: "const a: number = 1;" }),
        { "cf-connecting-ip": "203.0.113.55" }
      )
    );
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();

    const otherClient = await transpilePost(
      makeJsonRequest(
        "http://localhost/api/transpile",
        JSON.stringify({ code: "const b: string = 'ok';" }),
        { "cf-connecting-ip": "203.0.113.99" }
      )
    );
    expect(otherClient.status).toBe(200);
  });

  it("bounds rate limiter memory by pruning expired entries and enforcing maxEntries", () => {
    const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2, maxEntries: 3 });
    expect(limiter.check("ip1", 0).allowed).toBe(true);
    expect(limiter.check("ip2", 0).allowed).toBe(true);
    expect(limiter.check("ip3", 0).allowed).toBe(true);
    expect(limiter.size()).toBe(3);

    // At t=500 none expired yet -> oldest evicted
    expect(limiter.check("ip4", 500).allowed).toBe(true);
    expect(limiter.size()).toBe(3);

    // At t=2000 all expired -> pruned cleanly
    expect(limiter.check("ip5", 2000).allowed).toBe(true);
    expect(limiter.size()).toBe(1);
  });

  it("rejects unexpected extra JSON fields and sets Cache-Control no-store + X-Request-Id", async () => {
    const transpileExtra = await transpilePost(
      makeJsonRequest(
        "http://localhost/api/transpile",
        JSON.stringify({ code: "const x: number = 1;", injected: true })
      )
    );
    expect(transpileExtra.status).toBe(400);
    expect(transpileExtra.headers.get("Cache-Control")).toContain("no-store");
    expect(transpileExtra.headers.get("X-Request-Id")).toBeTruthy();

    const execExtra = await executePost(
      makeJsonRequest(
        "http://localhost/api/execute",
        JSON.stringify({ language: "c++", code: "int main(){}", execPath: "/bin/sh" })
      )
    );
    expect(execExtra.status).toBe(400);
    expect(execExtra.headers.get("Cache-Control")).toContain("no-store");
    expect(execExtra.headers.get("X-Request-Id")).toBeTruthy();
  });

  it("blocks SSRF to internal/loopback/metadata PISTON_API_URL targets in production", async () => {
    const prevNodeEnv = process.env["NODE_ENV"];
    const prevPiston = process.env["PISTON_API_URL"];
    try {
      (process.env as Record<string, string | undefined>)["NODE_ENV"] = "production";
      for (const badUrl of [
        "http://example.com/execute",
        "https://127.0.0.1/execute",
        "https://localhost/execute",
        "https://169.254.169.254/latest/meta-data/",
        "https://10.0.0.5/execute",
        "https://192.168.1.10/execute",
        "https://metadata.google.internal/",
      ]) {
        process.env["PISTON_API_URL"] = badUrl;
        const res = await executePost(
          makeJsonRequest(
            "http://localhost/api/execute",
            JSON.stringify({ language: "c++", code: "int main(){}" }),
            { "cf-connecting-ip": "198.51.100.200" }
          )
        );
        expect(res.status, `Expected SSRF block for ${badUrl}`).toBe(503);
        expectNoChildProcessLaunched();
      }
    } finally {
      (process.env as Record<string, string | undefined>)["NODE_ENV"] = prevNodeEnv;
      if (prevPiston !== undefined) process.env["PISTON_API_URL"] = prevPiston;
      else delete process.env["PISTON_API_URL"];
    }
  });
});
