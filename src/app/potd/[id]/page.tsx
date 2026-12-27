import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLinkIcon } from "@/components/ui/icons";
import { ProblemHintButton } from "@/components/problems/problem-hint-modal";
import { ProblemEdgeCasesButton } from "@/components/problems/problem-edge-cases-modal";
import { PotdProblemClient } from "@/components/potd/potd-problem-client";
import { Skeleton } from "@/components/ui/skeleton";
import { POTD_PLATFORMS } from "@/lib/data/potd-catalog";
import { getExtraPotdProblem } from "@/lib/data/potd-extras";

interface PotdProblemPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PotdProblemPageProps): Promise<Metadata> {
  const { id } = await params;
  const prob = getExtraPotdProblem(id);
  if (!prob) {
    return { title: "Problem Not Found — DSA Compass" };
  }
  return {
    title: `${prob.title} — Problem of the Day`,
    description: `Solve ${prob.title} (${POTD_PLATFORMS[prob.platform].label}) inside DSA Compass.`,
  };
}

async function PotdProblemContent({ params }: PotdProblemPageProps) {
  const { id } = await params;
  const problem = getExtraPotdProblem(id);
  if (!problem) {
    notFound();
  }

  const platformMeta = POTD_PLATFORMS[problem.platform];

  return (
    <div className="flex flex-col gap-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-[var(--text-muted)]"
      >
        <Link href="/" className="hover:text-[var(--text-primary)]">
          Overview
        </Link>
        <span>/</span>
        <span>Problem of the Day</span>
        <span>/</span>
        <span className="text-[var(--text-primary)]">{problem.title}</span>
      </nav>

      <PageHeader
        eyebrow={`${platformMeta.label} · ${problem.topic}`}
        title={problem.title}
        description={problem.guideSpec.statement}
        badge={
          <div className="flex items-center gap-2">
            <Badge variant={problem.difficulty} size="sm">
              {problem.difficulty.toUpperCase()}
            </Badge>
            <Badge variant={platformMeta.badgeTone} size="sm">
              {platformMeta.shortLabel}
            </Badge>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <ProblemHintButton
              problemTitle={problem.title}
              problemSlug={problem.id}
              variant="button"
            />
            <ProblemEdgeCasesButton
              problemTitle={problem.title}
              problemSlug={problem.id}
              variant="button"
            />
            <a
              href={problem.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring"
            >
              <Button size="sm" variant="outline" trailingIcon={<ExternalLinkIcon size={12} />}>
                Practice on {platformMeta.shortLabel}
              </Button>
            </a>
          </div>
        }
      />

      <section aria-labelledby="potd-examples-heading" className="animate-fade-up">
        <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle id="potd-examples-heading" as="h2" className="text-lg sm:text-xl">
                Problem Overview &amp; Examples
              </CardTitle>
              <Badge variant="brand" size="sm">
                Easy · Medium · Hard Examples
              </Badge>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
              {problem.guideSpec.guide.mentalModel}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {problem.guideSpec.guide.examples.map((ex) => {
                const badgeVariant =
                  ex.level === "easy" ? "easy" : ex.level === "medium" ? "medium" : "hard";
                return (
                  <div
                    key={ex.level}
                    className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-4"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={badgeVariant} size="sm">
                          {ex.level.toUpperCase()}
                        </Badge>
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {ex.title}
                        </span>
                      </div>
                      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 font-mono text-xs text-[var(--brand-accent)]">
                        {ex.inputSummary}
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {ex.walkthrough}
                      </p>
                    </div>
                    <div className="border-t border-[var(--border-subtle)] pt-2 font-mono text-xs font-semibold text-[var(--status-success)]">
                      Output: {ex.answer}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      <PotdProblemClient
        problem={{
          id: problem.id,
          platform: problem.platform,
          title: problem.title,
        }}
      />
    </div>
  );
}

export default function PotdProblemPage({ params }: PotdProblemPageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col gap-8">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <PotdProblemContent params={params} />
    </React.Suspense>
  );
}
