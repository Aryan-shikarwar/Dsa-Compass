import React, { Suspense } from "react";
import type { Metadata } from "next";
import { isAuthConfigured } from "@/lib/env";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In — DSA Compass",
  description:
    "Sign in to your DSA Compass workspace to resume preparation and synchronize progress.",
};

export default function LoginPage() {
  const isConfigured = isAuthConfigured();

  return (
    <div className="flex flex-1 items-center justify-center py-8 sm:py-16">
      <Suspense
        fallback={
          <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-[var(--radius-xl)] bg-[var(--bg-surface-subtle)]" />
        }
      >
        <LoginForm isConfigured={isConfigured} />
      </Suspense>
    </div>
  );
}
