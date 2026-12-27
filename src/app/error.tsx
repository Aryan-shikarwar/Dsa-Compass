"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircleIcon } from "@/components/ui/icons";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-subtle)]">
      <div className="flex size-12 items-center justify-center rounded-full bg-[var(--status-error-subtle)] text-[var(--status-error)]">
        <AlertCircleIcon size={24} />
      </div>
      <h1 className="text-xl font-bold text-[var(--text-primary)]">Something went wrong</h1>
      <p className="text-sm text-[var(--text-secondary)]">
        An unexpected error occurred while rendering this page. Please try again.
      </p>
      {error.digest && (
        <span className="font-mono text-xs text-[var(--text-muted)]">Ref: {error.digest}</span>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button size="sm" onClick={() => reset()}>
          Try Again
        </Button>
        <Link href="/">
          <Button size="sm" variant="outline">
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
