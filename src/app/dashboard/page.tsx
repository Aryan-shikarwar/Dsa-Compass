import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getServerSession } from "@/lib/auth";
import { signOutAction } from "@/lib/auth/actions";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BookOpenIcon,
  RotateCwIcon,
  ArrowRightIcon,
  LayersIcon,
  CheckCircleIcon,
  BookmarkIcon,
  ClockIcon,
  AlertCircleIcon,
  TargetIcon,
  CalendarIcon,
  TimerIcon,
  DownloadIcon,
} from "@/components/ui/icons";
import {
  getRecentProgressProblem,
  getStudentOverviewMetrics,
  getRevisionQueue,
  getSheets,
} from "@/lib/db/catalog";

export const metadata: Metadata = {
  title: "Student Dashboard — DSA Compass",
  description:
    "Personal student dashboard showing active sheets, resume problem, and revision queue.",
};

export default async function DashboardPage() {
  const session = await getServerSession();
  const user = session?.user ?? null;

  const [metrics, recentProgress, revisionQueue, sheets] = await Promise.all([
    getStudentOverviewMetrics(),
    getRecentProgressProblem(),
    getRevisionQueue(),
    getSheets(),
  ]);

  const dueRevisions = revisionQueue.filter((item) => item.isDue);
  const displayName =
    user?.name ||
    (user && "username" in user && typeof user.username === "string" ? user.username : null) ||
    user?.email?.split("@")[0] ||
    "Student";

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Student Workspace"
        title={`Welcome back, ${displayName}`}
        description="Unified DSA progress command center. Track your roadmap across canonical problems, resume your last solved question, and maintain spaced revision."
        badge={
          user ? (
            <Badge variant="success" size="sm" dot>
              Authenticated
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm" dot>
              Developer Preview
            </Badge>
          )
        }
        actions={
          user ? (
            <form action={signOutAction}>
              <Button type="submit" variant="outline" size="sm">
                Sign Out
              </Button>
            </form>
          ) : (
            <Link href="/login">
              <Button size="sm">Sign In</Button>
            </Link>
          )
        }
      />

      {/* Database Connection Notice if in preview */}
      {!metrics.isDatabaseConnected && (
        <div className="flex items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--brand-border)]/50 bg-[var(--brand-subtle)]/40 p-3 text-xs text-[var(--text-secondary)]">
          <AlertCircleIcon size={14} className="shrink-0 text-[var(--brand-primary)]" />
          <span>
            Database preview mode: Solves and bookmarks are verified in local preview. Configure
            Neon Postgres &amp; Better Auth in .env.local to persist personal solves permanently.
          </span>
        </div>
      )}

      {/* Aggregate Student Learning Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Total Solved</span>
            <CheckCircleIcon size={14} className="text-[var(--status-success)]" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {metrics.totalSolved}
          </div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">Across all sheets</div>
        </Card>

        <Card className="bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>In Progress</span>
            <LayersIcon size={14} className="text-[var(--brand-primary)]" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {metrics.totalAttempted}
          </div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">Attempted problems</div>
        </Card>

        <Card className="bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Bookmarked</span>
            <BookmarkIcon size={14} className="text-[var(--status-warning)]" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {metrics.totalBookmarked}
          </div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">Saved for review</div>
        </Card>

        <Card className="bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Revision Due</span>
            <RotateCwIcon size={14} className="text-[var(--status-info)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {metrics.revisionDueCount}
            </span>
            {metrics.revisionDueCount > 0 && (
              <Badge variant="warning" size="sm">
                Due Today
              </Badge>
            )}
          </div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">Spaced reviews</div>
        </Card>
      </div>

      {/* Workspace Quick Actions */}
      <section aria-labelledby="workspace-tools-heading">
        <h2
          id="workspace-tools-heading"
          className="mb-3 text-sm font-semibold text-[var(--text-primary)]"
        >
          Workspace Tools
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Learning Insights",
              desc: "12-week heatmap & weak-topic engine",
              href: "/insights",
              icon: TargetIcon,
            },
            {
              title: "Study Planner",
              desc: "Weekly schedule capped to your hours",
              href: "/planner",
              icon: CalendarIcon,
            },
            {
              title: "Mock Interviews",
              desc: "Timed distraction-free practice",
              href: "/interviews",
              icon: TimerIcon,
            },
            {
              title: "Export Data",
              desc: "Download your progress as JSON or CSV",
              href: "/insights#data-export",
              icon: DownloadIcon,
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="focus-ring flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--brand-border)] hover:bg-[var(--bg-surface-subtle)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-subtle)] text-[var(--brand-accent)]">
                    <Icon size={16} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {tool.title}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{tool.desc}</div>
                  </div>
                </div>
                <ArrowRightIcon size={14} className="shrink-0 text-[var(--text-muted)]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Resume Preparation Module */}
      <section aria-labelledby="resume-heading">
        <h2 id="resume-heading" className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          Resume Preparation
        </h2>
        {recentProgress ? (
          <Card className="border-[var(--brand-border)] bg-[var(--brand-subtle)]/40 p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <Badge variant={recentProgress.problem.difficulty} size="sm">
                    {recentProgress.problem.difficulty.toUpperCase()}
                  </Badge>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {recentProgress.problem.topic}
                  </span>
                  {recentProgress.progress.solve_status && (
                    <Badge variant="success" size="sm">
                      {recentProgress.progress.solve_status.replace(/_/g, " ")}
                    </Badge>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  {recentProgress.problem.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {recentProgress.progress.solve_count > 0
                    ? `Solved ${recentProgress.progress.solve_count} time${recentProgress.progress.solve_count > 1 ? "s" : ""} · Last active ${new Date(recentProgress.progress.updated_at).toLocaleDateString()}`
                    : `Attempted · Last active ${new Date(recentProgress.progress.updated_at).toLocaleDateString()}`}
                </p>
              </div>
              <div>
                <Link href={`/problems/${recentProgress.problem.slug}`}>
                  <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                    Continue Problem
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="bg-[var(--bg-surface)] p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs text-[var(--brand-primary)]">
                  Start Your Journey
                </span>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Begin with Two Sum (Blind 75 Essentials)
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Kickstart your structured preparation with foundational hash table algorithms.
                </p>
              </div>
              <Link href="/problems/two-sum">
                <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                  Start Practice
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </section>

      {/* Curated Roadmaps Progress */}
      <section aria-labelledby="roadmaps-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="roadmaps-heading" className="text-sm font-semibold text-[var(--text-primary)]">
            Curated Practice Sheets
          </h2>
          <Link href="/sheets" className="text-xs text-[var(--brand-primary)] hover:underline">
            View all sheets &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sheets.map((sheet) => (
            <Card
              key={sheet.id}
              className="flex flex-col justify-between bg-[var(--bg-surface)] p-4"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span className="font-mono">{sheet.author}</span>
                  <BookOpenIcon size={14} className="text-[var(--brand-primary)]" />
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{sheet.title}</h3>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Progress</span>
                  <span className="font-mono text-[var(--text-muted)]">
                    {sheet.solvedCount} / {sheet.totalProblems} ({sheet.completionPercentage}%)
                  </span>
                </div>
                <div className="mt-1.5">
                  <Progress
                    value={sheet.solvedCount}
                    max={sheet.totalProblems}
                    variant="brand"
                    size="sm"
                  />
                </div>
              </div>
              <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                <Link href={`/sheets/${sheet.slug}`} className="w-full">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs"
                    trailingIcon={<ArrowRightIcon size={12} />}
                  >
                    Open Sheet
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Daily Revision Schedule */}
      <section aria-labelledby="dashboard-queue-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2
            id="dashboard-queue-heading"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Daily Revision Schedule
          </h2>
          <Link href="/revision" className="text-xs text-[var(--brand-primary)] hover:underline">
            Spaced repetition queue &rarr;
          </Link>
        </div>

        {dueRevisions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {dueRevisions.map((item) => (
              <Card
                key={item.problemId}
                className="flex items-center justify-between border-[var(--status-warning)]/40 bg-[var(--status-warning)]/5 p-4"
              >
                <div className="flex items-center gap-3">
                  <ClockIcon size={16} className="text-[var(--status-warning)]" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.problemTitle}
                      </span>
                      <Badge variant={item.difficulty} size="sm">
                        {item.difficulty.toUpperCase()}
                      </Badge>
                      <Badge variant="warning" size="sm">
                        Due Today
                      </Badge>
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">
                      {item.topic} · Interval: {item.intervalDays}d · Reviewed: {item.revisionCount}
                      x
                    </span>
                  </div>
                </div>
                <Link href={`/problems/${item.problemSlug}`}>
                  <Button size="sm" variant="outline">
                    Review
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CheckCircleIcon size={20} className="text-[var(--status-success)]" />}
            title="All caught up for today"
            description="You currently have no problems due for spaced revision. Solve problems from your active sheets to schedule automatic review intervals."
            action={
              <Link href="/sheets">
                <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                  Continue Preparation
                </Button>
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
