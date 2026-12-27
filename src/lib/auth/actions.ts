"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { isAuthConfigured, isOAuthProviderConfigured } from "@/lib/env";
import { getSafeRedirectUrl, loginSchema, signupSchema } from "@/lib/validations/auth";

export interface AuthActionResult {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
}

function extractAuthErrorMessage(_err: unknown, fallback: string): string {
  // Never expose raw internal provider or database error messages to clients.
  return fallback;
}

export async function signInAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  if (!isAuthConfigured()) {
    return {
      error:
        "Neon Postgres and Better Auth are not configured yet. Copy .env.example to .env.local and set DATABASE_URL and BETTER_AUTH_SECRET.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "Please check your sign-in details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const auth = getAuth();
  if (!auth) {
    return { error: "Authentication service unavailable." };
  }

  try {
    await auth.api.signInEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (err) {
    return { error: extractAuthErrorMessage(err, "Invalid email or password.") };
  }

  const safeRedirect = getSafeRedirectUrl(formData.get("redirectTo") as string | null);
  revalidatePath("/", "layout");
  redirect(safeRedirect);
}

export async function signUpAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  if (!isAuthConfigured()) {
    return {
      error:
        "Neon Postgres and Better Auth are not configured yet. Copy .env.example to .env.local and set DATABASE_URL and BETTER_AUTH_SECRET.",
    };
  }

  const parsed = signupSchema.safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: (formData.get("fullName") as string | null) || undefined,
  });

  if (!parsed.success) {
    return {
      error: "Please check your registration details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const auth = getAuth();
  if (!auth) {
    return { error: "Authentication service unavailable." };
  }

  const { email, password, username, fullName } = parsed.data;
  const displayName = fullName || username;

  try {
    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: displayName,
        username,
      },
      headers: await headers(),
    });
  } catch (err) {
    return { error: extractAuthErrorMessage(err, "Unable to create account.") };
  }

  const safeRedirect = getSafeRedirectUrl(formData.get("redirectTo") as string | null);
  revalidatePath("/", "layout");
  redirect(safeRedirect);
}

export async function signOutAction() {
  if (isAuthConfigured()) {
    const auth = getAuth();
    if (auth) {
      try {
        await auth.api.signOut({
          headers: await headers(),
        });
      } catch {
        // Ignore sign-out errors if session already expired
      }
    }
  }

  revalidatePath("/", "layout");
  redirect("/login");
}

export async function checkOAuthAvailabilityAction(
  provider: "google" | "github"
): Promise<AuthActionResult> {
  const providerLabel = provider === "google" ? "Google" : "GitHub";

  if (!isAuthConfigured()) {
    return {
      error: `${providerLabel} sign-in requires DATABASE_URL and BETTER_AUTH_SECRET in .env.local.`,
    };
  }

  if (!isOAuthProviderConfigured(provider)) {
    return {
      error: `${providerLabel} OAuth credentials (${provider === "google" ? "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET" : "GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET"}) are not configured in .env.local yet.`,
    };
  }

  return { success: "ok" };
}
