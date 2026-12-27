import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { TrendingUpIcon, ArrowRightIcon, CheckCircleIcon } from "@/components/ui/icons";
import { getTopicMastery, getStudentOverviewMetrics } from "@/lib/db/catalog";

export const metadata: Metadata = {
  title: "Topic Mastery & Progress — DSA Compass",
  description:
    "Track algorithmic proficiency across data structures and patterns with unified cross-sheet progress.",
};

export default async function ProgressPage() {
  const [topicMastery, metrics] = await Promise.all([
    getTopicMastery(),
    getStudentOverviewMetrics(),
  ]);

  const activeTopics = topicMastery.filter((t) => t.solvedCount > 0);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Student Analytics"
        title="Topic Mastery & Progress"
        description="Track true algorithmic proficiency across categories. Your completion statistics are unified regardless of which sheet you study from."
        badge={
          <Badge variant={metrics.totalSolved > 0 ? "success" : "info"} size="sm" dot>
            {metrics.totalSolved > 0
              ? `${metrics.totalSolved} Problems Solved`
              : "No solves recorded"}
          </Badge>
        }
      />

      {metrics.totalSolved > 0 ? (
        <Card className="border-[var(--brand-border)] bg-[var(--brand-subtle)]/30 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-xs text-[var(--brand-primary)]">
                Mastery Overview
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {metrics.totalSolved} Canonical Questions Solved across {activeTopics.length} Topics
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Your progress is synced across Blind 75, NeetCode 150, Striver SDE, and Love Babbar
                450 sheets.
              </p>
            </div>
            <Link href="/problems">
              <Button size="sm" variant="outline" trailingIcon={<ArrowRightIcon size={12} />}>
                Catalog
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={<TrendingUpIcon size={20} className="text-[var(--text-muted)]" />}
          title="No historical progress recorded"
          description="Progress metrics reflect verified solves linked to your student account. Sign in and complete problems to see topic-wise velocity and weakness analysis."
          action={
            <Link href="/sheets">
              <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                Start with Blind 75
              </Button>
            </Link>
          }
        />
      )}

      {/* Algorithmic Taxonomy Breakdown */}
      <section aria-labelledby="topic-targets-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="topic-targets-heading"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Algorithmic Taxonomy Breakdown
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            {topicMastery.length} Curated Topic Classifications
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {topicMastery.map((item) => (
            <Card key={item.topic} className="bg-[var(--bg-surface)] p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{item.topic}</span>
                <span className="font-mono text-[var(--text-muted)]">
                  {item.solvedCount} / {item.totalCount} ({item.percentage}%)
                </span>
              </div>
              <Progress
                value={item.solvedCount}
                max={item.totalCount}
                variant={item.percentage === 100 ? "easy" : "brand"}
                size="sm"
              />
              <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>{item.totalCount} canonical questions</span>
                {item.solvedCount > 0 && (
                  <span className="flex items-center gap-1 text-[var(--status-success)]">
                    <CheckCircleIcon size={12} />
                    {item.solvedCount} verified
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
