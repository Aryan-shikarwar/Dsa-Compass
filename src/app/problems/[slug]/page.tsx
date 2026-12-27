import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  ExternalLinkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LayersIcon,
  InfoIcon,
  VideoIcon,
} from "@/components/ui/icons";
import { ProblemWorkspace } from "@/components/problems/problem-workspace";
import { ProblemHintButton } from "@/components/problems/problem-hint-modal";
import { ProblemEdgeCasesButton } from "@/components/problems/problem-edge-cases-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { getProblemBySlug } from "@/lib/db/catalog";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import { getCreatorVideoLinksForProblem, getSheetOwnerVideoLink } from "@/lib/data/youtube-links";
import { getProblemHint } from "@/lib/data/problem-hints";

interface ProblemPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sheet?: string }>;
}

export async function generateStaticParams() {
  return SEED_CANONICAL_PROBLEMS.slice(0, 10).map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({ params }: ProblemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const problem = await getProblemBySlug(slug);

  if (!problem) {
    return {
      title: "Problem Not Found — DSA Compass",
    };
  }

  return {
    title: `${problem.title} (${problem.difficulty.toUpperCase()}) — DSA Compass`,
    description: `Practice ${problem.title} on DSA Compass. Track solving progress, notes, and spaced repetition across overlapping sheets.`,
  };
}

async function ProblemDetailContent({ params, searchParams }: ProblemPageProps) {
  const { slug } = await params;
  const { sheet: sheetSlug } = await searchParams;

  const problem = await getProblemBySlug(slug, sheetSlug);

  if (!problem) {
    notFound();
  }

  const isInitiallyDue = problem.nextRevisionAt
    ? new Date(problem.nextRevisionAt) <= new Date()
    : false;
  const navSheetParam = problem.activeSheetContext
    ? `?sheet=${problem.activeSheetContext.slug}`
    : "";
  const primaryVideo = problem.activeSheetContext
    ? getSheetOwnerVideoLink(problem.title, problem.activeSheetContext.creatorId, problem.slug)
    : null;
  const creatorVideos = getCreatorVideoLinksForProblem(problem.title, problem.slug);
  const problemGuide = getProblemHint(problem.slug);

  return (
    <div className="flex flex-col gap-8">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-[var(--text-muted)]"
      >
        {problem.activeSheetContext ? (
          <>
            <Link href="/sheets" className="hover:text-[var(--text-primary)]">
              Sheets
            </Link>
            <span>/</span>
            <Link
              href={`/sheets/${problem.activeSheetContext.slug}`}
              className="hover:text-[var(--text-primary)]"
            >
              {problem.activeSheetContext.title}
            </Link>
          </>
        ) : (
          <Link href="/problems" className="hover:text-[var(--text-primary)]">
            Canonical Problems
          </Link>
        )}
        <span>/</span>
        <span className="text-[var(--text-primary)]">{problem.title}</span>
      </nav>

      {/* Problem Header */}
      <PageHeader
        eyebrow={`${problem.topic}${problem.subtopic ? ` · ${problem.subtopic}` : ""}`}
        title={problem.title}
        description={`Canonical algorithmic problem tracked across ${problem.sheets.length} curated DSA roadmap${problem.sheets.length > 1 ? "s" : ""}.`}
        badge={
          <div className="flex items-center gap-2">
            <Badge variant={problem.difficulty} size="sm">
              {problem.difficulty.toUpperCase()}
            </Badge>
            <Badge variant="neutral" size="sm">
              {problem.platform.toUpperCase()}
            </Badge>
            {!problem.hasInAppRunner && (
              <Badge variant="brand" size="sm">
                External Practice
              </Badge>
            )}
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <ProblemHintButton
              problemTitle={problem.title}
              problemSlug={problem.slug}
              variant="button"
            />
            <ProblemEdgeCasesButton
              problemTitle={problem.title}
              problemSlug={problem.slug}
              variant="button"
            />
            <a
              href={problem.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring"
            >
              <Button size="sm" trailingIcon={<ExternalLinkIcon size={12} />}>
                Practice on {problem.platform === "leetcode" ? "LeetCode" : problem.platform}
              </Button>
            </a>
          </div>
        }
      />

      {/* 1. Spoiler-Free Examples BEFORE Terminal (Hints & Steps stay inside the Hint button) */}
      {problemGuide && (
        <section aria-labelledby="problem-description-heading" className="animate-fade-up">
          <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)] shadow-[var(--shadow-subtle)]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle id="problem-description-heading" as="h2" className="text-lg sm:text-xl">
                  Examples
                </CardTitle>
                <Badge variant="brand" size="sm">
                  Easy · Medium · Hard
                </Badge>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                Try working out the approach on your own first. Open{" "}
                <strong>Hint &amp; 3 Examples</strong> or <strong>Edge Cases</strong> above whenever
                you want guidance.
              </p>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              {/* 3 Examples: Easy, Medium, Hard */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {problemGuide.examples.map((ex) => {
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
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Embedded Terminal Runner + Solving Workflow */}
        <div className="lg:col-span-2">
          <ProblemWorkspace
            problemId={problem.id}
            problemSlug={problem.slug}
            problemTitle={problem.title}
            initialSolveStatus={problem.solveStatus}
            initialIsBookmarked={problem.isBookmarked}
            initialConfidence={problem.confidence}
            initialNotes={problem.notes}
            initialNextRevisionAt={problem.nextRevisionAt}
            initialRevisionCount={problem.revisionCount}
            initialLastReviewedAt={problem.lastReviewedAt}
            initialIsRevisionDue={isInitiallyDue}
            isDatabaseConnected={problem.isDatabaseConnected}
            hasInAppRunner={problem.hasInAppRunner}
            externalUrl={problem.externalUrl}
            platform={problem.platform}
          />
        </div>

        {/* Right Column: Video Explanations, Platform Fallback & Metadata */}
        <div className="flex flex-col gap-6">
          {/* Creator YouTube Video Explanations (shown only when verified links exist) */}
          {creatorVideos.length > 0 && (
          <Card className="border-[var(--brand-border)] bg-[var(--bg-surface)]">
            <CardHeader>
              <div className="flex items-center gap-2 text-[var(--brand-accent)]">
                <VideoIcon size={18} />
                <CardTitle as="h3" className="text-base">
                  YouTube Video Explanations
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              {primaryVideo && (
                <a
                  href={primaryVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--brand-border)] bg-[var(--brand-subtle)] px-3.5 py-2.5 font-semibold text-[var(--brand-accent)] transition-all hover:brightness-110"
                >
                  <span>Watch {primaryVideo.creatorLabel} Explanation</span>
                  <ExternalLinkIcon size={14} />
                </a>
              )}
              <div className="flex flex-col gap-2">
                {creatorVideos.map((vid) => (
                  <a
                    key={vid.creatorId}
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-border)] hover:text-[var(--brand-accent)] sm:text-sm"
                  >
                    <span>{vid.channelName}</span>
                    <ExternalLinkIcon size={13} />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
          )}

          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <InfoIcon size={16} />
                <CardTitle as="h3" className="text-sm">
                  Practice Instructions
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              <p>
                DSA Compass respects original platform copyright and author terms. We do not
                duplicate proprietary problem descriptions, private editorials, or testcase
                harnesses.
              </p>
              <p>
                To solve this problem with interactive code submission and automated judge
                execution:
              </p>
              <a
                href={problem.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  trailingIcon={<ExternalLinkIcon size={12} />}
                >
                  Open Official Problem ↗
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Quick Problem Specifications */}
          <Card className="bg-[var(--bg-surface)]">
            <CardHeader>
              <CardTitle as="h3" className="text-sm">
                Problem Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 font-mono text-xs">
              <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
                <span className="text-[var(--text-muted)]">Difficulty</span>
                <Badge variant={problem.difficulty} size="sm">
                  {problem.difficulty.toUpperCase()}
                </Badge>
              </div>
              <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
                <span className="text-[var(--text-muted)]">Topic</span>
                <span className="text-[var(--text-primary)]">{problem.topic}</span>
              </div>
              {problem.subtopic && (
                <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
                  <span className="text-[var(--text-muted)]">Pattern</span>
                  <span className="text-[var(--text-primary)]">{problem.subtopic}</span>
                </div>
              )}
              <div className="flex justify-between border-b border-[var(--border-subtle)] pb-1.5">
                <span className="text-[var(--text-muted)]">Canonical ID</span>
                <span
                  className="max-w-[140px] truncate text-[var(--text-muted)]"
                  title={problem.id}
                >
                  {problem.id.slice(0, 8)}...
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Platform</span>
                <span className="text-[var(--text-primary)]">{problem.platform}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Multi-Sheet Deduplication Membership Info */}
      <Card className="border-[var(--brand-border)] bg-[var(--brand-subtle)]/60">
        <CardHeader>
          <div className="flex items-center gap-2 text-[var(--brand-primary)]">
            <LayersIcon size={16} />
            <CardTitle as="h2" className="text-sm font-semibold">
              Included in {problem.sheets.length} Curated Roadmaps
            </CardTitle>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            Solving this problem marks it completed across every sheet below automatically.
          </span>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
            {problem.sheets.map((s) => (
              <Link
                key={s.slug}
                href={`/sheets/${s.slug}`}
                className="focus-ring flex flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 transition-colors hover:border-[var(--brand-border)]"
              >
                <span className="line-clamp-1 text-xs font-semibold text-[var(--text-primary)]">
                  {s.title}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {s.sectionName} · #{s.sortOrder}
                </span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sequential Navigation Footer */}
      <footer className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 sm:flex-row">
        <div>
          {problem.previousProblem ? (
            <Link href={`/problems/${problem.previousProblem.slug}${navSheetParam}`}>
              <Button variant="outline" size="sm" leadingIcon={<ChevronLeftIcon size={14} />}>
                Previous: {problem.previousProblem.title}
              </Button>
            </Link>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled
              leadingIcon={<ChevronLeftIcon size={14} />}
            >
              First Problem
            </Button>
          )}
        </div>

        <span className="font-mono text-xs text-[var(--text-muted)]">
          {problem.activeSheetContext
            ? `Roadmap: ${problem.activeSheetContext.title}`
            : "Canonical Problem Sequence"}
        </span>

        <div>
          {problem.nextProblem ? (
            <Link href={`/problems/${problem.nextProblem.slug}${navSheetParam}`}>
              <Button variant="outline" size="sm" trailingIcon={<ChevronRightIcon size={14} />}>
                Next: {problem.nextProblem.title}
              </Button>
            </Link>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled
              trailingIcon={<ChevronRightIcon size={14} />}
            >
              Last Problem
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function ProblemDetailPage({ params, searchParams }: ProblemPageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col gap-8">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-44 w-full" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Skeleton className="h-80 w-full" />
            </div>
            <div>
              <Skeleton className="h-60 w-full" />
            </div>
          </div>
        </div>
      }
    >
      <ProblemDetailContent params={params} searchParams={searchParams} />
    </React.Suspense>
  );
}
