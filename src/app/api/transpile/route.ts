import { NextRequest, NextResponse } from "next/server";
import ts from "typescript";
import { z } from "zod";
import {
  MAX_API_BODY_BYTES,
  createRateLimiter,
  getTrustedClientKey,
  readJsonBodyWithLimit,
} from "@/lib/security/api-guards";

const MAX_SOURCE_LENGTH = 200_000;

const transpileRequestSchema = z
  .object({
    code: z.string().max(MAX_SOURCE_LENGTH, "TypeScript source exceeds maximum allowed length."),
  })
  .strict();

const MAX_CONCURRENT_TRANSPILES = 8;
let activeTranspiles = 0;

// Process-local rate limiter: 30 requests per 60 seconds per client key.
// NOTE: Not sufficient for multi-instance production deployments; use an edge
// rate limiter (e.g., Cloudflare WAF) or shared Redis store in multi-instance prod.
const transpileRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const baseHeaders = {
    "Cache-Control": "no-store, max-age=0",
    "X-Request-Id": requestId,
  };

  const rate = transpileRateLimiter.check(getTrustedClientKey(request));
  if (!rate.allowed) {
    return NextResponse.json(
      { compiled: false, error: "Too many transpile requests. Please try again shortly." },
      {
        status: 429,
        headers: { ...baseHeaders, "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  if (activeTranspiles >= MAX_CONCURRENT_TRANSPILES) {
    return NextResponse.json(
      { compiled: false, error: "Transpiler busy. Please retry shortly." },
      { status: 429, headers: { ...baseHeaders, "Retry-After": "1" } }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request, MAX_API_BODY_BYTES);
  if (!bodyResult.ok) {
    bodyResult.response.headers.set("Cache-Control", "no-store, max-age=0");
    bodyResult.response.headers.set("X-Request-Id", requestId);
    return bodyResult.response;
  }

  const parsed = transpileRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { compiled: false, error: "Invalid request payload. Expected a TypeScript `code` string." },
      { status: 400, headers: baseHeaders }
    );
  }

  activeTranspiles += 1;
  try {
    // Syntax-only transpilation (NOT full semantic TypeScript type checking).
    // User code is NEVER executed on the server.
    const result = ts.transpileModule(parsed.data.code, {
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
        strict: false,
        removeComments: false,
      },
    });

    const errors = (result.diagnostics ?? [])
      .filter((d) => d.category === ts.DiagnosticCategory.Error)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));

    if (errors.length > 0) {
      return NextResponse.json(
        {
          compiled: false,
          error: errors[0],
          note: "Syntax transpilation only — full semantic type checking is not performed.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      compiled: true,
      jsCode: result.outputText,
      note: "Syntax transpilation only — full semantic type checking is not performed.",
    });
  } catch {
    return NextResponse.json(
      { compiled: false, error: "Failed to transpile TypeScript source." },
      { status: 500 }
    );
  } finally {
    activeTranspiles = Math.max(0, activeTranspiles - 1);
  }
}

export function __resetTranspileRateLimiterForTests() {
  transpileRateLimiter.reset();
}
