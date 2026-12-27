import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username cannot exceed 20 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Username can only contain letters, numbers, underscores, and hyphens"
    ),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  fullName: z.string().trim().max(60).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;

const DEFAULT_CANONICAL_ORIGIN = "https://dsa-compass.local";

function resolveCanonicalOrigin(appOrigin?: string): string {
  const candidate =
    appOrigin?.trim() ||
    (typeof process !== "undefined"
      ? process.env["NEXT_PUBLIC_APP_URL"]?.trim() || process.env["BETTER_AUTH_URL"]?.trim()
      : undefined) ||
    DEFAULT_CANONICAL_ORIGIN;

  try {
    return new URL(candidate).origin;
  } catch {
    return DEFAULT_CANONICAL_ORIGIN;
  }
}

function hasControlOrBackslash(value: string): boolean {
  return /[\u0000-\u001f\u007f\\]/.test(value);
}

function containsEncodedBackslashOrControl(value: string): boolean {
  let current = value;
  for (let i = 0; i < 3; i++) {
    if (hasControlOrBackslash(current)) return true;
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch {
      // Malformed percent-encoding
      return true;
    }
  }
  return hasControlOrBackslash(current);
}

/**
 * Validates and sanitizes redirect destinations to prevent open-redirect vulnerabilities.
 * Parses against the canonical application origin and accepts only same-origin relative
 * paths, preserving legitimate paths, query parameters, and hash fragments.
 */
export function getSafeRedirectUrl(
  target: string | null | undefined,
  fallback = "/dashboard",
  appOrigin?: string
): string {
  if (!target || typeof target !== "string") {
    return fallback;
  }

  // Reject raw control chars, backslashes, or encoded backslashes/controls
  if (hasControlOrBackslash(target) || containsEncodedBackslashOrControl(target)) {
    return fallback;
  }

  const trimmed = target.trim();
  if (!trimmed) {
    return fallback;
  }

  // Must start with a single '/' (reject protocol-relative '//', external schemes, relative words)
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  // Reject scheme-like prefixes
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return fallback;
  }

  const canonicalOrigin = resolveCanonicalOrigin(appOrigin);

  try {
    const parsed = new URL(trimmed, canonicalOrigin);

    if (parsed.origin !== canonicalOrigin) {
      return fallback;
    }
    if (
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//") ||
      hasControlOrBackslash(parsed.pathname)
    ) {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (containsEncodedBackslashOrControl(normalized)) {
      return fallback;
    }
    return normalized;
  } catch {
    return fallback;
  }
}
