import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { PATTERN_LIBRARY } from "@/lib/data/pattern-library";
import { ArrowRightIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Pattern Mastery Library — DSA Compass",
  description:
    "Original guides for 14 foundational algorithmic patterns with invariants, mistakes, complexities, and canonical practice problems.",
};

export default function PatternsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Curriculum Guide"
        title="Pattern Mastery Library"
        description="Original educational breakdowns of 14 core algorithmic patterns — recognize cues, learn the invariant, avoid common pitfalls, and practice canonical problems."
        badge={
          <Badge variant="brand" size="sm">
            {PATTERN_LIBRARY.length} Core Patterns
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PATTERN_LIBRARY.map((p) => (
          <Link
            key={p.slug}
            href={`/patterns/${p.slug}`}
            className="focus-ring group flex flex-col justify-between gap-3 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-subtle)] transition-colors hover:border-[var(--brand-border)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="neutral" size="sm">
                  {p.category}
                </Badge>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {p.timeComplexity}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-accent)]">
                {p.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {p.whatItIs}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-accent)]">
              Read Pattern Guide <ArrowRightIcon size={13} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
