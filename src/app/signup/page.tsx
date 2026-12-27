import React, { Suspense } from "react";
import type { Metadata } from "next";
import { isAuthConfigured } from "@/lib/env";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create Account — DSA Compass",
  description:
    "Register for your DSA Compass workspace to synchronize problem tracking across all sheets.",
};

export default function SignupPage() {
  const isConfigured = isAuthConfigured();

  return (
    <div className="flex flex-1 items-center justify-center py-8 sm:py-16">
      <Suspense
        fallback={
          <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-[var(--radius-xl)] bg-[var(--bg-surface-subtle)]" />
        }
      >
        <SignupForm isConfigured={isConfigured} />
      </Suspense>
    </div>
  );
}
