import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { RotateCwIcon, ClockIcon, ArrowRightIcon, CheckCircleIcon } from "@/components/ui/icons";
import { getRevisionQueue } from "@/lib/db/catalog";

export const metadata: Metadata = {
  title: "Spaced Repetition & Revision — DSA Compass",
  description:
    "Review scheduled algorithmic questions at 1d, 3d, 7d, and 21d intervals to solidify patterns.",
};

export default async function RevisionPage() {
  const queue = await getRevisionQueue();
  const dueItems = queue.filter((item) => item.isDue);
  const upcomingItems = queue.filter((item) => !item.isDue);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Retention Engine"
        title="Spaced Repetition & Revision"
        description="Never forget algorithmic patterns. DSA Compass schedules recurring reviews at proven intervals (1d, 3d, 7d, 21d, 60d) to ensure interview readiness."
        badge={
          <Badge variant={dueItems.length > 0 ? "warning" : "success"} size="sm" dot>
            {dueItems.length > 0 ? `${dueItems.length} Problem(s) Due` : "Queue Up to Date"}
          </Badge>
        }
      />

      {/* Spaced Repetition Interval Guide */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { step: "Stage 1", interval: "24 Hours", purpose: "Short-term pattern consolidation" },
          { step: "Stage 2", interval: "3 Days", purpose: "Edge case & constraint recall" },
          { step: "Stage 3", interval: "7 Days", purpose: "Space/time complexity derivation" },
          { step: "Stage 4", interval: "21 Days", purpose: "Long-term interview retention" },
          { step: "Stage 5", interval: "60 Days", purpose: "Permanent mastery check-in" },
        ].map((item) => (
          <Card key={item.step} className="bg-[var(--bg-surface)] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium text-[var(--brand-primary)]">
                {item.step}
              </span>
              <ClockIcon size={14} className="text-[var(--text-muted)]" />
            </div>
            <h3 className="mb-1 text-sm font-bold text-[var(--text-primary)]">{item.interval}</h3>
            <p className="text-xs text-[var(--text-secondary)]">{item.purpose}</p>
          </Card>
        ))}
      </div>

      {/* Due Today Section */}
      <section aria-labelledby="due-queue-heading">
        <h2
          id="due-queue-heading"
          className="mb-4 text-sm font-semibold text-[var(--text-primary)]"
        >
          Due for Review Today ({dueItems.length})
        </h2>

        {dueItems.length > 0 ? (
          <div className="flex flex-col gap-3">
            {dueItems.map((item) => (
              <Card
                key={item.problemId}
                className="flex flex-col justify-between gap-4 border-[var(--status-warning)]/40 bg-[var(--status-warning)]/5 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <RotateCwIcon size={18} className="shrink-0 text-[var(--status-warning)]" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        {item.problemTitle}
                      </span>
                      <Badge variant={item.difficulty} size="sm">
                        {item.difficulty.toUpperCase()}
                      </Badge>
                      <Badge variant="warning" size="sm">
                        Due Now
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span>{item.topic}</span>
                      <span>&bull;</span>
                      <span>Target interval: {item.intervalDays} days</span>
                      <span>&bull;</span>
                      <span>Completed reviews: {item.revisionCount}</span>
                      {item.confidence && (
                        <>
                          <span>&bull;</span>
                          <span>Confidence: {item.confidence}/5</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <Link href={`/problems/${item.problemSlug}`}>
                  <Button size="sm" trailingIcon={<ArrowRightIcon size={12} />}>
                    Review Now
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CheckCircleIcon size={20} className="text-[var(--status-success)]" />}
            title="No problems due for review"
            description="Your revision queue is currently clear. Once you mark problems as solved or flag them for review, the spaced repetition scheduler will populate this list automatically."
            action={
              <Link href="/sheets">
                <Button size="sm" trailingIcon={<ArrowRightIcon size={14} />}>
                  Browse Practice Sheets
                </Button>
              </Link>
            }
          />
        )}
      </section>

      {/* Upcoming Scheduled Reviews Section */}
      {upcomingItems.length > 0 && (
        <section aria-labelledby="upcoming-queue-heading">
          <h2
            id="upcoming-queue-heading"
            className="mb-4 text-sm font-semibold text-[var(--text-primary)]"
          >
            Upcoming Scheduled Reviews ({upcomingItems.length})
          </h2>
          <div className="flex flex-col gap-3">
            {upcomingItems.map((item) => (
              <Card
                key={item.problemId}
                className="flex flex-col justify-between gap-3 bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.problemTitle}
                    </span>
                    <Badge variant={item.difficulty} size="sm">
                      {item.difficulty.toUpperCase()}
                    </Badge>
                    <Badge variant="neutral" size="sm">
                      {new Date(item.nextRevisionAt).toLocaleDateString()}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-muted)]">
                    {item.topic} &bull; Next interval: {item.intervalDays}d &bull; Reviews:{" "}
                    {item.revisionCount}
                  </div>
                </div>
                <Link href={`/problems/${item.problemSlug}`}>
                  <Button variant="outline" size="sm">
                    Open Problem
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
