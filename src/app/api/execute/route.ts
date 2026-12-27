import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  MAX_API_BODY_BYTES,
  createRateLimiter,
  getTrustedClientKey,
  readJsonBodyWithLimit,
} from "@/lib/security/api-guards";

const MAX_SOURCE_LENGTH = 200_000;

const ALLOWED_LANGUAGES = [
  "c++",
  "c",
  "java",
  "go",
  "rust",
  "csharp",
  "kotlin",
  "swift",
  "ruby",
  "php",
  "javascript",
  "typescript",
  "python",
] as const;

const executeRequestSchema = z
  .object({
    language: z.enum(ALLOWED_LANGUAGES),
    version: z.string().trim().min(1).max(32).optional(),
    code: z.string().max(MAX_SOURCE_LENGTH, "Source code exceeds maximum length."),
  })
  .strict();

// Process-local rate limiter: suitable for single-instance local audits only.
// For multi-instance production, enforce limits at the edge or via shared Redis.
const executeRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 20,
});

const MAX_REMOTE_RESPONSE_BYTES = 512 * 1024;
const MAX_OUTPUT_CHARS = 64 * 1024;

// Server-controlled allowlist of live-verified Compiler Explorer (godbolt.org)
// isolated Linux sandbox compilers. Users cannot supply custom URLs or IDs.
const GODBOLT_COMPILERS: Record<string, string> = {
  "c++": "g141",
  c: "cg141",
  java: "java2100",
  go: "gccgo132",
  rust: "r1840",
  csharp: "dotnet90csharpcoreclr",
  kotlin: "kotlinc2421",
  swift: "swift603",
  ruby: "ruby347",
};

const ALL_REMOTE_LANGUAGES = [
  "c++",
  "c",
  "java",
  "go",
  "rust",
  "csharp",
  "kotlin",
  "swift",
  "ruby",
  "php",
] as const;

function isGodboltEnabled(): boolean {
  return process.env["REMOTE_JUDGE_PROVIDER"]?.trim().toLowerCase() === "godbolt";
}

function getActiveRemoteJudge(): {
  provider: "piston" | "godbolt" | "none";
  pistonUrl: string | null;
  supportedRemoteLanguages: string[];
} {
  const pistonUrl = getTrustedPistonUrl();
  if (pistonUrl) {
    return {
      provider: "piston",
      pistonUrl,
      supportedRemoteLanguages: [...ALL_REMOTE_LANGUAGES],
    };
  }
  if (isGodboltEnabled()) {
    return {
      provider: "godbolt",
      pistonUrl: null,
      supportedRemoteLanguages: Object.keys(GODBOLT_COMPILERS),
    };
  }
  return {
    provider: "none",
    pistonUrl: null,
    supportedRemoteLanguages: [],
  };
}

function flattenGodboltLines(lines: unknown): string {
  if (!Array.isArray(lines)) return "";
  return lines
    .map((entry) =>
      entry && typeof entry === "object" && "text" in entry && typeof entry.text === "string"
        ? entry.text
        : ""
    )
    .join("\n");
}

function isDisallowedInternalHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    h === "localhost" ||
    h === "::1" ||
    h === "0.0.0.0" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h === "metadata.google.internal" ||
    h === "metadata.goog"
  ) {
    return true;
  }
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

function getTrustedPistonUrl(): string | null {
  const raw = process.env["PISTON_API_URL"]?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const isProd = process.env["NODE_ENV"] === "production";
    if (isProd && parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (isProd && isDisallowedInternalHost(parsed.hostname)) {
      return null;
    }
    // Optional allowlist of approved remote sandbox hostnames
    const allowedHosts = process.env["PISTON_ALLOWED_HOSTS"]
      ?.split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    if (allowedHosts && allowedHosts.length > 0) {
      if (!allowedHosts.includes(parsed.hostname.toLowerCase())) {
        return null;
      }
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function clampOutput(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.length > MAX_OUTPUT_CHARS ? val.slice(0, MAX_OUTPUT_CHARS) + "\n...[truncated]" : val;
}

/**
 * Wraps function-only / Solution-class user code with language boilerplate before
 * forwarding to a trusted, isolated remote execution sandbox (never executed locally).
 */
function wrapFunctionOnlyCode(language: string, userCode: string): string {
  const hasMain = /\bmain\s*\(/.test(userCode);

  if (language === "c++") {
    const needsListNode = /\bListNode\b/.test(userCode) && !/\bstruct\s+ListNode\b/.test(userCode);
    const needsTreeNode = /\bTreeNode\b/.test(userCode) && !/\bstruct\s+TreeNode\b/.test(userCode);
    const structHelpers = [
      needsListNode
        ? "struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *next) : val(x), next(next) {} };"
        : "",
      needsTreeNode
        ? "struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *l, TreeNode *r) : val(x), left(l), right(r) {} };"
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (hasMain && /#include/.test(userCode)) return userCode;
    const headers = ["#include <vector>", "#include <string>", "#include <algorithm>"];
    const conditionalHeaders: Array<[RegExp, string]> = [
      [/\b(cin|cout|cerr)\b/, "#include <iostream>"],
      [/\bunordered_map\b/, "#include <unordered_map>"],
      [/\bunordered_set\b/, "#include <unordered_set>"],
      [/\bmap\b/, "#include <map>"],
      [/\bset\b/, "#include <set>"],
      [/\bstack\b/, "#include <stack>"],
      [/\b(queue|priority_queue)\b/, "#include <queue>"],
      [/\bdeque\b/, "#include <deque>"],
      [/\b(accumulate|iota|gcd|lcm)\b/, "#include <numeric>"],
      [/\b(INT_MAX|INT_MIN|LLONG_MAX|LLONG_MIN)\b/, "#include <climits>"],
      [/\b(abs|pow|sqrt|ceil|floor|log|log2)\b/, "#include <cmath>"],
      [/\bpair\b/, "#include <utility>"],
      [/\b(stringstream|istringstream|ostringstream)\b/, "#include <sstream>"],
    ];
    for (const [pattern, directive] of conditionalHeaders) {
      if (pattern.test(userCode)) {
        headers.push(directive);
      }
    }

    return [
      ...headers,
      "using namespace std;",
      structHelpers,
      "",
      userCode,
      hasMain ? "" : "\nint main() { return 0; }\n",
    ]
      .filter((line) => line !== undefined)
      .join("\n");
  }

  if (language === "java") {
    const sanitized = userCode
      .replace(/\bpublic\s+class\s+Solution\b/g, "class Solution")
      .replace(/\bpublic\s+class\s+Main\b/g, "class Main");
    if (hasMain) return sanitized;
    return [
      "import java.util.*;",
      "",
      sanitized,
      "",
      "class Main {",
      "    public static void main(String[] args) {}",
      "}",
    ].join("\n");
  }

  if (language === "c") {
    if (hasMain && /#include/.test(userCode)) return userCode;
    return [
      "#include <stdio.h>",
      "#include <stdlib.h>",
      "#include <stdbool.h>",
      "#include <string.h>",
      "#include <math.h>",
      "#include <limits.h>",
      "",
      userCode,
      hasMain ? "" : "\nint main(void) { return 0; }\n",
    ].join("\n");
  }

  if (language === "go") {
    if (/\bpackage\s+main\b/.test(userCode)) return userCode;
    return ["package main", "", userCode, hasMain ? "" : "\nfunc main() {}\n"].join("\n");
  }

  if (language === "rust") {
    if (hasMain) return userCode;
    const needsStruct =
      /\bimpl\s+Solution\b/.test(userCode) && !/\bstruct\s+Solution\b/.test(userCode);
    return [needsStruct ? "struct Solution;" : "", userCode, "\nfn main() {}\n"]
      .filter(Boolean)
      .join("\n");
  }

  if (language === "csharp") {
    if (/\bMain\s*\(/.test(userCode)) return userCode;
    return [
      "using System;",
      "using System.Collections.Generic;",
      "",
      userCode,
      "",
      "class Program { static void Main() {} }",
    ].join("\n");
  }

  if (language === "kotlin") {
    if (hasMain) return userCode;
    return [userCode, "\nfun main() {}\n"].join("\n");
  }

  if (language === "php") {
    if (/^\s*<\?php/.test(userCode)) return userCode;
    return `<?php\n${userCode}\n`;
  }

  return userCode;
}

/**
 * Server-side code execution endpoint.
 *
 * SECURITY: Local host execution (compilers, interpreters, child_process, and
 * temporary source files) has been completely removed. Untrusted code is NEVER
 * executed on this server. Only a server-controlled remote isolated sandbox
 * configured via PISTON_API_URL is permitted; when unconfigured, this endpoint
 * returns HTTP 503.
 */
export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const baseHeaders = {
    "Cache-Control": "no-store, max-age=0",
    "X-Request-Id": requestId,
  };

  const rate = executeRateLimiter.check(getTrustedClientKey(request));
  if (!rate.allowed) {
    return NextResponse.json(
      { compiled: false, error: "Too many execution requests. Please try again shortly." },
      {
        status: 429,
        headers: { ...baseHeaders, "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, MAX_API_BODY_BYTES);
  if (!bodyResult.ok) {
    bodyResult.response.headers.set("Cache-Control", "no-store, max-age=0");
    bodyResult.response.headers.set("X-Request-Id", requestId);
    return bodyResult.response;
  }

  const parsed = executeRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { compiled: false, error: "Invalid execution request payload." },
      { status: 400, headers: baseHeaders }
    );
  }

  const judge = getActiveRemoteJudge();
  if (judge.provider === "none") {
    return NextResponse.json(
      {
        compiled: false,
        unavailable: true,
        error:
          "Server-side code execution is temporarily unavailable. " +
          "Use JavaScript, TypeScript, or Python 3 (in-browser sandboxes) instead.",
      },
      { status: 503, headers: baseHeaders }
    );
  }

  try {
    const { language, version, code } = parsed.data;
    const wrappedCode = wrapFunctionOnlyCode(language, code);

    if (judge.provider === "godbolt") {
      const compilerId = GODBOLT_COMPILERS[language];
      if (!compilerId) {
        return NextResponse.json(
          {
            compiled: false,
            unavailable: true,
            error: `${language} is not available on the active remote sandbox. Try C++, Java, C, Go, Rust, C#, Kotlin, Swift, Ruby, JavaScript, TypeScript, or Python 3.`,
          },
          { status: 503, headers: baseHeaders }
        );
      }

      const res = await fetch(`https://godbolt.org/api/compiler/${compilerId}/compile`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source: wrappedCode,
          options: {
            executeParameters: { args: [], stdin: "" },
            compilerOptions: { executorRequest: true },
          },
        }),
        redirect: "error",
        signal: AbortSignal.timeout(18_000),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            compiled: false,
            unavailable: true,
            error: "Remote execution sandbox returned an error. Please try again later.",
          },
          { status: 502, headers: baseHeaders }
        );
      }

      const rawText = await res.text();
      if (rawText.length > MAX_REMOTE_RESPONSE_BYTES) {
        return NextResponse.json(
          {
            compiled: false,
            unavailable: true,
            error: "Remote execution sandbox output exceeded allowed size limit.",
          },
          { status: 502, headers: baseHeaders }
        );
      }

      const data = JSON.parse(rawText) as {
        code?: number;
        didExecute?: boolean;
        timedOut?: boolean;
        stdout?: Array<{ text: string }>;
        stderr?: Array<{ text: string }>;
        buildResult?: {
          code?: number;
          stderr?: Array<{ text: string }>;
          stdout?: Array<{ text: string }>;
        };
      };

      const buildCode =
        typeof data.buildResult?.code === "number" ? data.buildResult.code : undefined;
      const compileFailed =
        (buildCode !== undefined && buildCode !== 0) ||
        (data.didExecute === false && typeof data.code === "number" && data.code !== 0);
      const runFailed =
        !compileFailed &&
        (data.timedOut === true || (typeof data.code === "number" && data.code !== 0));

      const buildStderr = flattenGodboltLines(data.buildResult?.stderr);
      const runStdout = flattenGodboltLines(data.stdout);
      const runStderr = flattenGodboltLines(data.stderr);

      return NextResponse.json(
        {
          compiled: !compileFailed,
          exitCode: compileFailed ? (buildCode ?? data.code ?? 1) : (data.code ?? 0),
          stdout: clampOutput(runStdout),
          stderr: clampOutput(compileFailed ? buildStderr : runStderr),
          compileError: compileFailed
            ? clampOutput(buildStderr || runStderr) || "Compilation failed."
            : undefined,
          runtimeError: runFailed
            ? data.timedOut
              ? "Execution timed out in remote sandbox."
              : clampOutput(runStderr) || "Non-zero exit code."
            : undefined,
        },
        { headers: baseHeaders }
      );
    }

    const res = await fetch(judge.pistonUrl!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language,
        version: version || "*",
        files: [{ content: wrappedCode }],
      }),
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          compiled: false,
          unavailable: true,
          error: "Remote execution sandbox returned an error. Please try again later.",
        },
        { status: 502 }
      );
    }

    const resType = res.headers.get("content-type")?.toLowerCase() ?? "";
    if (!resType.includes("application/json")) {
      return NextResponse.json(
        {
          compiled: false,
          unavailable: true,
          error: "Remote execution sandbox returned an unexpected response format.",
        },
        { status: 502 }
      );
    }

    const rawText = await res.text();
    if (rawText.length > MAX_REMOTE_RESPONSE_BYTES) {
      return NextResponse.json(
        {
          compiled: false,
          unavailable: true,
          error: "Remote execution sandbox output exceeded allowed size limit.",
        },
        { status: 502 }
      );
    }

    const data = JSON.parse(rawText) as {
      compile?: { code?: number; stderr?: string; stdout?: string; output?: string };
      run?: { code?: number; stderr?: string; stdout?: string; output?: string };
    };

    const compileFailed =
      data.compile && typeof data.compile.code === "number" && data.compile.code !== 0;
    const runFailed = data.run && typeof data.run.code === "number" && data.run.code !== 0;

    return NextResponse.json({
      compiled: !compileFailed,
      exitCode: data.run?.code ?? data.compile?.code ?? 0,
      stdout: clampOutput(data.run?.stdout),
      stderr: clampOutput(
        compileFailed ? data.compile?.stderr || data.compile?.output : data.run?.stderr
      ),
      compileError: compileFailed
        ? clampOutput(data.compile?.stderr || data.compile?.output) || "Compilation failed."
        : undefined,
      runtimeError:
        !compileFailed && runFailed
          ? clampOutput(data.run?.stderr) || "Non-zero exit code."
          : undefined,
    });
  } catch {
    return NextResponse.json(
      {
        compiled: false,
        unavailable: true,
        error: "Remote execution sandbox is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}

/**
 * Read-only capability probe so the UI can dynamically unlock remote languages
 * strictly when a trusted isolated Piston judge (`PISTON_API_URL`) is configured.
 * Never exposes URLs, hostnames, environment values, or secrets.
 */
export async function GET() {
  const judge = getActiveRemoteJudge();
  return NextResponse.json(
    {
      remoteJudgeConfigured: judge.provider !== "none",
      provider: judge.provider,
      supportedRemoteLanguages: judge.supportedRemoteLanguages,
      browserLanguages: ["javascript", "typescript", "python"],
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export function __resetExecuteRateLimiterForTests() {
  executeRateLimiter.reset();
}
