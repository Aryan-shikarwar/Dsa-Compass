import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PATTERN_LIBRARY, getPatternBySlug } from "@/lib/data/pattern-library";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import { ArrowRightIcon } from "@/components/ui/icons";

export const instant = false;

interface PatternPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PATTERN_LIBRARY.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PatternPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pattern = getPatternBySlug(slug);
  if (!pattern) return { title: "Pattern Not Found — DSA Compass" };
  return {
    title: `${pattern.name} Pattern — DSA Compass`,
    description: pattern.whatItIs,
  };
}

export default async function PatternDetailPage({ params }: PatternPageProps) {
  const { slug } = await params;
  const pattern = getPatternBySlug(slug);
  if (!pattern) notFound();

  const representatives = pattern.representativeSlugs
    .map((s) => SEED_CANONICAL_PROBLEMS.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const related = pattern.relatedSlugs
    .map((s) => getPatternBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Link href="/patterns" className="hover:text-[var(--text-primary)]">
          Pattern Library
        </Link>
        <span>/</span>
        <span className="text-[var(--text-primary)]">{pattern.name}</span>
      </nav>

      <PageHeader
        eyebrow={`${pattern.category} Pattern`}
        title={pattern.name}
        description={pattern.whatItIs}
        badge={
          <div className="flex flex-wrap gap-2">
            <Badge variant="brand" size="sm">
              Time: {pattern.timeComplexity}
            </Badge>
            <Badge variant="neutral" size="sm">
              Space: {pattern.spaceComplexity}
            </Badge>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="bg-[var(--bg-surface)] lg:col-span-2">
          <CardHeader>
            <CardTitle as="h2" className="text-lg">
              Core Invariant &amp; Recognition
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-[var(--text-secondary)]">
            <div className="rounded-[var(--radius-lg)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] p-4 text-[var(--text-primary)]">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--brand-accent)] uppercase">
                Invariant
              </span>
              <p className="mt-1 font-medium">{pattern.coreInvariant}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">When to Recognize It</h3>
              <p className="mt-1 leading-relaxed">{pattern.whenToRecognize}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Step-by-Step Reasoning</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-relaxed">
                {pattern.stepByStep.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Common Mistakes</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">
                {pattern.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                Prerequisites
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {pattern.prerequisites.map((pr) => (
                <Badge key={pr} variant="neutral" size="sm">
                  {pr}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                Representative Problems
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {representatives.map((prob) => (
                <Link
                  key={prob.id}
                  href={`/problems/${prob.slug}`}
                  className="focus-ring flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] px-3 py-2 text-xs hover:border-[var(--brand-border)]"
                >
                  <span className="font-medium text-[var(--text-primary)]">{prob.title}</span>
                  <Badge variant={prob.difficulty} size="sm">
                    {prob.difficulty.toUpperCase()}
                  </Badge>
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                Related Patterns
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/patterns/${rel.slug}`}
                  className="inline-flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--brand-accent)] hover:border-[var(--brand-border)]"
                >
                  <span>{rel.name}</span>
                  <ArrowRightIcon size={12} />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
