import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL cannot be empty"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL must be a valid URL").optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL").optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Checks whether a live Neon Postgres connection string is configured.
 * Gracefully returns false when running in preview mode without .env.local.
 */
export function isDatabaseConfigured(): boolean {
  const url = process.env["DATABASE_URL"]?.trim();
  return Boolean(
    url && !url.includes("ep-example") && !url.includes("user:password@") && !url.includes("your-")
  );
}

/**
 * Checks whether Better Auth has both a strong 32+ character secret and a live database configured.
 * Aligned with `serverEnvSchema` so weak secrets are rejected consistently.
 */
export function isAuthConfigured(): boolean {
  const secret = process.env["BETTER_AUTH_SECRET"]?.trim();
  const isStrongSecret = Boolean(
    secret && secret.length >= 32 && !secret.includes("replace-with-")
  );
  if (!isDatabaseConfigured() || !isStrongSecret) {
    return false;
  }
  if (process.env["NODE_ENV"] === "production") {
    const url =
      process.env["BETTER_AUTH_URL"]?.trim() || process.env["NEXT_PUBLIC_APP_URL"]?.trim();
    if (!url) return false;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:") return false;
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * Checks whether Google or GitHub OAuth credentials are configured on the server.
 */
export function isOAuthProviderConfigured(provider: "google" | "github"): boolean {
  if (provider === "google") {
    return Boolean(
      process.env["GOOGLE_CLIENT_ID"]?.trim() && process.env["GOOGLE_CLIENT_SECRET"]?.trim()
    );
  }

  return Boolean(
    process.env["GITHUB_CLIENT_ID"]?.trim() && process.env["GITHUB_CLIENT_SECRET"]?.trim()
  );
}

/**
 * Returns the validated Neon Postgres URL if configured, otherwise null.
 */
export function getDatabaseUrl(): string | null {
  if (!isDatabaseConfigured()) {
    return null;
  }

  return process.env["DATABASE_URL"]!.trim();
}

/**
 * Returns the canonical base URL for auth callbacks and metadata.
 * In production, never silently falls back to http://localhost:3000.
 */
export function getAppUrl(): string {
  const configured =
    process.env["BETTER_AUTH_URL"]?.trim() || process.env["NEXT_PUBLIC_APP_URL"]?.trim();
  if (configured) {
    return configured;
  }
  if (process.env["NODE_ENV"] === "production") {
    throw new Error(
      "BETTER_AUTH_URL or NEXT_PUBLIC_APP_URL must be explicitly set to an HTTPS URL in production."
    );
  }
  return "http://localhost:3000";
}

/**
 * Validates required server environment variables strictly.
 */
export function validateServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    DATABASE_URL: process.env["DATABASE_URL"],
    BETTER_AUTH_SECRET: process.env["BETTER_AUTH_SECRET"],
    BETTER_AUTH_URL: process.env["BETTER_AUTH_URL"] || undefined,
    GOOGLE_CLIENT_ID: process.env["GOOGLE_CLIENT_ID"] || undefined,
    GOOGLE_CLIENT_SECRET: process.env["GOOGLE_CLIENT_SECRET"] || undefined,
    GITHUB_CLIENT_ID: process.env["GITHUB_CLIENT_ID"] || undefined,
    GITHUB_CLIENT_SECRET: process.env["GITHUB_CLIENT_SECRET"] || undefined,
    NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"] || undefined,
  });
}
