import { NextRequest, NextResponse } from "next/server";

export const MAX_API_BODY_BYTES = 256 * 1024; // 256 KB strict streaming limit

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  maxEntries?: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

/**
 * Creates a bounded, process-local in-memory rate limiter.
 *
 * NOTE: Process-local state is NOT sufficient for multi-instance or serverless
 * production deployments where requests hit separate workers. In multi-instance
 * production, enforce rate limits at the edge (e.g., Cloudflare WAF) or with a
 * shared datastore (e.g., Redis / Upstash).
 */
export function createRateLimiter(config: RateLimitConfig) {
  const buckets = new Map<string, RateLimitBucket>();
  const maxEntries = config.maxEntries ?? 10_000;

  function prune(now: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
    // Hard memory cap: evict oldest inserted keys if still above maxEntries
    if (buckets.size >= maxEntries) {
      const overflow = buckets.size - maxEntries + 1;
      let removed = 0;
      for (const key of buckets.keys()) {
        buckets.delete(key);
        removed++;
        if (removed >= overflow) break;
      }
    }
  }

  return {
    check(clientKey: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
      const existing = buckets.get(clientKey);
      if (!existing || existing.resetAt <= now) {
        if (buckets.size >= maxEntries) {
          prune(now);
        }
        buckets.set(clientKey, {
          count: 1,
          resetAt: now + config.windowMs,
        });
        return { allowed: true, retryAfterSec: 0 };
      }

      if (existing.count >= config.maxRequests) {
        const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
        return { allowed: false, retryAfterSec };
      }

      existing.count += 1;
      return { allowed: true, retryAfterSec: 0 };
    },
    reset() {
      buckets.clear();
    },
    size() {
      return buckets.size;
    },
  };
}

/**
 * Extracts a client identifier for rate limiting.
 * Prefers Cloudflare's `cf-connecting-ip` header when traffic arrives through a
 * trusted Cloudflare Tunnel / proxy; falls back to the first `x-forwarded-for`
 * hop or "local".
 */
export function getTrustedClientKey(request: NextRequest): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp && cfIp.length <= 64) {
    return cfIp;
  }
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded && forwarded.length <= 64) {
    return forwarded;
  }
  return "local";
}

/**
 * Validates that the request advertises an `application/json` Content-Type.
 */
export function isJsonContentType(request: NextRequest): boolean {
  const contentType = request.headers.get("content-type")?.trim().toLowerCase() ?? "";
  return contentType === "application/json" || contentType.startsWith("application/json;");
}

export type ReadJsonResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

/**
 * Reads and parses a JSON request body while strictly enforcing `maxBytes`
 * on the actual stream bytes (never trusting `Content-Length` alone).
 */
export async function readJsonBodyWithLimit(
  request: NextRequest,
  maxBytes = MAX_API_BODY_BYTES
): Promise<ReadJsonResult> {
  if (!isJsonContentType(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { compiled: false, error: "Content-Type must be application/json." },
        { status: 415 }
      ),
    };
  }

  // Fast reject when declared Content-Length already exceeds limit
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { compiled: false, error: "Request body exceeds maximum allowed size of 256 KB." },
          { status: 413 }
        ),
      };
    }
  }

  if (!request.body) {
    return {
      ok: false,
      response: NextResponse.json(
        { compiled: false, error: "Request body is required." },
        { status: 400 }
      ),
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return {
          ok: false,
          response: NextResponse.json(
            { compiled: false, error: "Request body exceeds maximum allowed size of 256 KB." },
            { status: 413 }
          ),
        };
      }
      chunks.push(value);
    }
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { compiled: false, error: "Unable to read request body." },
        { status: 400 }
      ),
    };
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const text = new TextDecoder("utf-8", { fatal: false }).decode(combined);
  if (!text.trim()) {
    return {
      ok: false,
      response: NextResponse.json(
        { compiled: false, error: "Request body cannot be empty." },
        { status: 400 }
      ),
    };
  }

  try {
    const data: unknown = JSON.parse(text);
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { compiled: false, error: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }
}
