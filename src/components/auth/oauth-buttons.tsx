"use client";

import React, { useState, useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { checkOAuthAvailabilityAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { GoogleIcon, GitHubIcon, AlertCircleIcon } from "@/components/ui/icons";

interface OAuthButtonsProps {
  redirectUrl?: string;
}

export function OAuthButtons({ redirectUrl }: OAuthButtonsProps) {
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [activeProvider, setActiveProvider] = useState<"google" | "github" | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOAuth = (provider: "google" | "github") => {
    setOauthError(null);
    setActiveProvider(provider);
    startTransition(async () => {
      const check = await checkOAuthAvailabilityAction(provider);
      if (check.error) {
        setOauthError(check.error);
        setActiveProvider(null);
        return;
      }

      const callbackURL = redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/dashboard";

      const result = await authClient.signIn.social({
        provider,
        callbackURL,
      });

      if (result?.error) {
        setOauthError(result.error.message || `Failed to start ${provider} sign-in.`);
        setActiveProvider(null);
      }
    });
  };

  return (
    <div className="mb-5 flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={isPending}
          isLoading={isPending && activeProvider === "google"}
          onClick={() => handleOAuth("google")}
          leadingIcon={<GoogleIcon size={16} />}
          className="w-full"
        >
          Google
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={isPending}
          isLoading={isPending && activeProvider === "github"}
          onClick={() => handleOAuth("github")}
          leadingIcon={<GitHubIcon size={16} />}
          className="w-full"
        >
          GitHub
        </Button>
      </div>

      {oauthError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-error)]/30 bg-[var(--status-error-subtle)] p-2.5 text-xs text-[var(--status-error)]"
        >
          <AlertCircleIcon size={15} className="mt-0.5 shrink-0" />
          <span>{oauthError}</span>
        </div>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[var(--border-subtle)]" />
        <span className="mx-3 shrink font-mono text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Or with email
        </span>
        <div className="flex-grow border-t border-[var(--border-subtle)]" />
      </div>
    </div>
  );
}
