import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb, schema } from "@/lib/db";
import { getAppUrl, isAuthConfigured, isOAuthProviderConfigured } from "@/lib/env";

function createAuthInstance() {
  const db = getDb();
  if (!db || !isAuthConfigured()) {
    return null;
  }

  const socialProviders: {
    google?: { clientId: string; clientSecret: string };
    github?: { clientId: string; clientSecret: string };
  } = {};

  if (isOAuthProviderConfigured("google")) {
    socialProviders.google = {
      clientId: process.env["GOOGLE_CLIENT_ID"]!.trim(),
      clientSecret: process.env["GOOGLE_CLIENT_SECRET"]!.trim(),
    };
  }

  if (isOAuthProviderConfigured("github")) {
    socialProviders.github = {
      clientId: process.env["GITHUB_CLIENT_ID"]!.trim(),
      clientSecret: process.env["GITHUB_CLIENT_SECRET"]!.trim(),
    };
  }

  const appUrl = getAppUrl();
  const isProd = process.env["NODE_ENV"] === "production";

  return betterAuth({
    baseURL: appUrl,
    trustedOrigins: [appUrl],
    secret: process.env["BETTER_AUTH_SECRET"]!.trim(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    socialProviders,
    user: {
      additionalFields: {
        username: {
          type: "string",
          required: false,
          input: true,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh session expiry daily
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    advanced: {
      useSecureCookies: isProd,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
      },
    },
    // nextCookies() must remain the last plugin in this array
    plugins: [nextCookies()],
  });
}

export type BetterAuthInstance = NonNullable<ReturnType<typeof createAuthInstance>>;

let cachedAuth: BetterAuthInstance | null = null;

/**
 * Returns the configured Better Auth instance, or null in unconfigured preview mode.
 */
export function getAuth(): BetterAuthInstance | null {
  if (!isAuthConfigured()) {
    return null;
  }

  if (!cachedAuth) {
    cachedAuth = createAuthInstance();
  }

  return cachedAuth;
}

/**
 * Reads the verified server session from Better Auth using incoming request headers.
 * Always returns null if unconfigured or unauthenticated.
 */
export async function getServerSession() {
  const auth = getAuth();
  if (!auth) {
    return null;
  }

  try {
    return await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}
