import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center shadow-[var(--shadow-subtle)]">
      <span className="font-mono text-sm font-bold text-[var(--brand-accent)]">404</span>
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Page not found</h1>
      <p className="text-sm text-[var(--text-secondary)]">
        The page or problem you requested could not be found.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link href="/">
          <Button size="sm">Overview</Button>
        </Link>
        <Link href="/problems">
          <Button size="sm" variant="outline">
            Browse Problems
          </Button>
        </Link>
      </div>
    </div>
  );
}
