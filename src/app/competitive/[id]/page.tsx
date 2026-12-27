import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon } from "@/components/ui/icons";
import { ProblemHintButton } from "@/components/problems/problem-hint-modal";
import { ProblemEdgeCasesButton } from "@/components/problems/problem-edge-cases-modal";
import { CompetitiveSolverClient } from "@/components/competitive/competitive-solver-client";
import { Skeleton } from "@/components/ui/skeleton";
import { COMPETITIVE_LEVELS, COMPETITIVE_PROBLEMS } from "@/lib/data/competitive-catalog";
import { getCompetitiveProblemGuide } from "@/lib/data/competitive-guides";
import {
  formatOfficialRating,
  getQuestionRatingDelta,
} from "@/lib/data/competitive-rating";

interface CompetitiveProblemPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return COMPETITIVE_PROBLEMS.slice(0, 15).map((p) => ({
    id: p.id,
  }));
}

export async function generateMetadata({ params }: CompetitiveProblemPageProps): Promise<Metadata> {
  const { id } = await params;
  const prob = COMPETITIVE_PROBLEMS.find((p) => p.id === id);
  if (!prob) {
    return { title: "Competitive Problem Not Found — DSA Compass" };
  }
  return {
    title: `${prob.code} · ${prob.title} — Competitive Arena`,
    description: `Solve ${prob.title} (${prob.platform.toUpperCase()} ${prob.code}) directly inside DSA Compass.`,
  };
}

async function CompetitiveProblemContent({ params }: CompetitiveProblemPageProps) {
  const { id } = await params;
  const idx = COMPETITIVE_PROBLEMS.findIndex((p) => p.id === id);
  if (idx === -1) {
    notFound();
  }

  const problem = COMPETITIVE_PROBLEMS[idx]!;
  const levelMeta = COMPETITIVE_LEVELS.find((l) => l.level === problem.level);
  const guideSpec = getCompetitiveProblemGuide(problem.id);
  const prevProblem = idx > 0 ? COMPETITIVE_PROBLEMS[idx - 1]! : null;
  const nextProblem = idx < COMPETITIVE_PROBLEMS.length - 1 ? COMPETITIVE_PROBLEMS[idx + 1]! : null;

  const officialRatingLabel = formatOfficialRating(problem);
  const ratingDelta = getQuestionRatingDelta(problem);

  return (
    <div className="flex flex-col gap-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-[var(--text-muted)]"
      >
        <Link href="/competitive" className="hover:text-[var(--text-primary)]">
          Competitive Arena
        </Link>
        <span>/</span>
        <span>Level {problem.level}</span>
        <span>/</span>
        <span className="text-[var(--text-primary)]">
          {problem.code} · {problem.title}
        </span>
      </nav>

      <PageHeader
        eyebrow={`${problem.platform === "cses" ? "CSES Task" : "Codeforces Contest"} · ${problem.code} · ${officialRatingLabel}`}
        title={problem.title}
        description={guideSpec?.statement ?? problem.hint}
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={levelMeta?.badgeTone ?? "brand"} size="sm">
              {officialRatingLabel}
            </Badge>
            <Badge variant="success" size="sm">
              +{ratingDelta} Arena XP
            </Badge>
            <Badge variant="neutral" size="sm">
              {problem.platform.toUpperCase()}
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
            <a href={problem.url} target="_blank" rel="noopener noreferrer" className="focus-ring">
              <Button size="sm" variant="outline" trailingIcon={<ExternalLinkIcon size={12} />}>
                Original Statement
              </Button>
            </a>
          </div>
        }
      />

      {/* Spoiler-Free Problem Examples Before Terminal (Hints & Steps live in the Hint button above) */}
      {guideSpec && (
        <section aria-labelledby="cp-problem-examples-heading" className="animate-fade-up">
          <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle id="cp-problem-examples-heading" as="h2" className="text-lg sm:text-xl">
                  Examples
                </CardTitle>
                <Badge variant="brand" size="sm">
                  Easy · Medium · Hard
                </Badge>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                Here are three examples showing what happens for different inputs. Try figuring out
                the approach on your own first — open <strong>Hint &amp; 3 Examples</strong> or{" "}
                <strong>Edge Cases</strong> above if you ever get stuck.
              </p>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {guideSpec.guide.examples.map((ex) => {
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
                        Answer: {ex.answer}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Main In-Browser Practice Terminal & DSA Compass Arena XP Tracker */}
      <CompetitiveSolverClient problem={problem} />

      {/* Prev / Next Ladder Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
        {prevProblem ? (
          <Link href={`/competitive/${prevProblem.id}`} className="focus-ring">
            <Button variant="outline" size="sm" leadingIcon={<ChevronLeftIcon size={14} />}>
              #{prevProblem.order} · {prevProblem.title}
            </Button>
          </Link>
        ) : (
          <div />
        )}

        {nextProblem && (
          <Link href={`/competitive/${nextProblem.id}`} className="focus-ring">
            <Button variant="outline" size="sm" trailingIcon={<ChevronRightIcon size={14} />}>
              #{nextProblem.order} · {nextProblem.title}
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default function CompetitiveProblemPage({ params }: CompetitiveProblemPageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col gap-8">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <CompetitiveProblemContent params={params} />
    </React.Suspense>
  );
}
