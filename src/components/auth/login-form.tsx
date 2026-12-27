"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signInAction, type AuthActionResult } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircleIcon, ArrowRightIcon } from "@/components/ui/icons";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

interface LoginFormProps {
  isConfigured: boolean;
  redirectUrl?: string;
}

export function LoginForm({ isConfigured, redirectUrl }: LoginFormProps) {
  const searchParams = useSearchParams();
  const activeRedirect = redirectUrl || searchParams.get("redirect") || undefined;

  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    signInAction,
    null
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Card className="mx-auto w-full max-w-md shadow-[var(--shadow-elevated)]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Badge variant="brand" size="sm" dot>
            Authentication
          </Badge>
          {!isConfigured && (
            <Badge variant="warning" size="sm">
              Setup Required
            </Badge>
          )}
        </div>
        <CardTitle as="h2" className="mt-1 text-xl font-bold tracking-tight">
          Sign In to DSA Compass
        </CardTitle>
        <CardDescription>
          Resume your preparation where you left off, schedule spaced reviews, and synchronize
          progress across sheets.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {!isConfigured && (
          <div className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-warning)]/30 bg-[var(--status-warning-subtle)] p-3 text-xs text-[var(--status-warning)]">
            <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-semibold">Neon Postgres &amp; Better Auth Unconfigured</span>
              <span className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                To test live sign-in, copy <code>.env.example</code> to <code>.env.local</code> and
                set your <code>DATABASE_URL</code> and <code>BETTER_AUTH_SECRET</code>.
              </span>
            </div>
          </div>
        )}

        {state?.error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-error)]/30 bg-[var(--status-error-subtle)] p-3 text-xs text-[var(--status-error)]"
          >
            <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
            <div className="flex flex-col">
              <span className="font-semibold">Authentication Failed</span>
              <span className="text-[11px] leading-relaxed">{state.error}</span>
            </div>
          </div>
        )}

        <OAuthButtons redirectUrl={activeRedirect} />

        <form action={formAction} className="flex flex-col gap-4">
          {activeRedirect && <input type="hidden" name="redirect" value={activeRedirect} />}

          <Input
            label="Email Address"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@university.edu"
            error={state?.fieldErrors?.["email"]?.[0]}
          />

          <Input
            label="Password"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            error={state?.fieldErrors?.["password"]?.[0]}
          />

          <Button
            type="submit"
            isLoading={isPending}
            className="mt-2 w-full"
            trailingIcon={<ArrowRightIcon size={14} />}
          >
            Sign In
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
        <span className="text-[var(--text-muted)]">Don&apos;t have an account yet?</span>
        <Link
          href={`/signup${activeRedirect ? `?redirect=${encodeURIComponent(activeRedirect)}` : ""}`}
          className="focus-ring rounded font-medium text-[var(--brand-primary)] hover:underline"
        >
          Create Student Account
        </Link>
      </CardFooter>
    </Card>
  );
}
