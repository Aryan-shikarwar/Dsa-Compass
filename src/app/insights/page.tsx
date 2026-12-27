import React from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { InsightsClient } from "@/components/insights/insights-client";
import { getTopicMastery, getRevisionQueue } from "@/lib/db/catalog";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";
import { detectWeakTopics } from "@/lib/learning/weak-topics";

export const metadata: Metadata = {
  title: "Learning Insights & Weak Topics — DSA Compass",
  description:
    "Activity heatmap, rule-based weak topic detection, difficulty distribution, and workspace data export.",
};

export default async function InsightsPage() {
  const [topicMastery, revisionQueue] = await Promise.all([
    getTopicMastery(),
    getRevisionQueue(),
  ]);

  const overdueByTopic = new Map<string, number>();
  for (const r of revisionQueue) {
    if (r.isDue) {
      overdueByTopic.set(r.topic, (overdueByTopic.get(r.topic) ?? 0) + 1);
    }
  }

  const weakTopics = detectWeakTopics(
    topicMastery.map((t) => ({
      topic: t.topic,
      totalProblems: t.totalCount,
      solvedCount: t.solvedCount,
      attemptedCount: 0,
      averageConfidence: null,
      overdueRevisions: overdueByTopic.get(t.topic) ?? 0,
      daysSinceLastPractice: null,
    }))
  );

  const difficultyCounts = {
    easy: SEED_CANONICAL_PROBLEMS.filter((p) => p.difficulty === "easy").length,
    medium: SEED_CANONICAL_PROBLEMS.filter((p) => p.difficulty === "medium").length,
    hard: SEED_CANONICAL_PROBLEMS.filter((p) => p.difficulty === "hard").length,
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Learning Intelligence"
        title="Insights & Weak Topic Detection"
        description="Honest metrics from your recorded progress and local practice history, plus deterministic topic recommendations and data export."
        badge={
          <Badge variant="brand" size="sm">
            Real Data · Zero Fake Stats
          </Badge>
        }
      />

      <InsightsClient
        weakTopics={weakTopics}
        topicMastery={topicMastery}
        difficultyCounts={difficultyCounts}
      />
    </div>
  );
}
