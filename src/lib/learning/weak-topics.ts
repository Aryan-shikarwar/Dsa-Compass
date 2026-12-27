import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

export const MIN_TOPIC_EVIDENCE_ATTEMPTS = 2;

export interface TopicSignalInput {
  topic: string;
  totalProblems: number;
  solvedCount: number;
  attemptedCount: number;
  averageConfidence: number | null; // 1–5
  overdueRevisions: number;
  daysSinceLastPractice: number | null;
  lastPracticeDate?: string | null;
  dataSource?: "measured" | "self-reported" | "none";
}

export interface WeakTopicRecommendation {
  topic: string;
  /** Null when minimum learning evidence (<2 attempts/solves and 0 overdue reviews) is not met. */
  priorityScore: number | null;
  /** Null when no confidence ratings exist or evidence is insufficient. */
  confidenceScore: number | null;
  minimumEvidenceMet: boolean;
  attemptedProblems: number;
  distinctProblems: number;
  completionRate: number | null;
  averageConfidence: number | null;
  overdueRevisions: number;
  lastPracticeDate: string | null;
  dataSource: "measured" | "self-reported" | "none";
  masteryLabel: "Insufficient Data" | "Needs Attention" | "Developing" | "Strong";
  reasons: string[];
  recommendedProblems: Array<{
    slug: string;
    title: string;
    difficulty: "easy" | "medium" | "hard";
  }>;
}

/**
 * Deterministic, evidence-gated Weak Topic Detection Engine.
 * Never outputs a fake Priority 35/100 or confidence score when there is
 * insufficient learning evidence (<2 attempted/solved problems and 0 overdue reviews).
 */
export function detectWeakTopics(inputs: TopicSignalInput[]): WeakTopicRecommendation[] {
  const results: WeakTopicRecommendation[] = [];

  for (const input of inputs) {
    const distinctEvidence = Math.max(input.solvedCount, input.attemptedCount);
    const hasAnyActivity =
      input.solvedCount > 0 || input.attemptedCount > 0 || input.overdueRevisions > 0;
    const minimumEvidenceMet =
      distinctEvidence >= MIN_TOPIC_EVIDENCE_ATTEMPTS || input.overdueRevisions > 0;

    const topicProblems = SEED_CANONICAL_PROBLEMS.filter((p) => p.topic === input.topic);
    const diffOrder = { easy: 0, medium: 1, hard: 2 };
    const recommendedProblems = [...topicProblems]
      .sort((a, b) => diffOrder[a.difficulty] - diffOrder[b.difficulty])
      .slice(0, 3)
      .map((p) => ({ slug: p.slug, title: p.title, difficulty: p.difficulty }));

    const completionRate =
      hasAnyActivity && input.totalProblems > 0
        ? Math.round((input.solvedCount / input.totalProblems) * 100)
        : null;

    const dataSource: WeakTopicRecommendation["dataSource"] =
      input.dataSource ?? (hasAnyActivity ? "self-reported" : "none");

    if (!minimumEvidenceMet) {
      results.push({
        topic: input.topic,
        priorityScore: null,
        confidenceScore: null,
        minimumEvidenceMet: false,
        attemptedProblems: input.attemptedCount,
        distinctProblems: distinctEvidence,
        completionRate,
        averageConfidence: input.averageConfidence,
        overdueRevisions: input.overdueRevisions,
        lastPracticeDate: input.lastPracticeDate ?? null,
        dataSource,
        masteryLabel: "Insufficient Data",
        reasons: [
          hasAnyActivity
            ? `Only ${distinctEvidence}/${MIN_TOPIC_EVIDENCE_ATTEMPTS} required attempts recorded — complete more problems before scoring.`
            : `No attempts recorded yet (0/${MIN_TOPIC_EVIDENCE_ATTEMPTS} minimum evidence required).`,
        ],
        recommendedProblems,
      });
      continue;
    }

    const incompleteRatio =
      input.totalProblems > 0 ? Math.max(0, 1 - input.solvedCount / input.totalProblems) : 0;
    const incompletePts = Math.round(incompleteRatio * 35);

    const confidencePts =
      input.averageConfidence !== null
        ? Math.round(Math.max(0, (5 - input.averageConfidence) / 4) * 30)
        : 0;

    const overduePts = Math.min(20, input.overdueRevisions * 10);

    const recencyPts =
      input.daysSinceLastPractice !== null && input.daysSinceLastPractice >= 14
        ? Math.min(15, Math.round(((input.daysSinceLastPractice - 14) / 30) * 15) + 5)
        : 0;

    const priorityScore = Math.min(100, incompletePts + confidencePts + overduePts + recencyPts);

    const reasons: string[] = [];
    if (input.overdueRevisions > 0) {
      reasons.push(
        `${input.overdueRevisions} overdue spaced-repetition review${input.overdueRevisions > 1 ? "s" : ""} (+${overduePts} pts).`
      );
    }
    if (input.averageConfidence !== null && input.averageConfidence < 3.5) {
      reasons.push(
        `Low average confidence (${input.averageConfidence.toFixed(1)}/5) (+${confidencePts} pts).`
      );
    }
    if (input.daysSinceLastPractice !== null && input.daysSinceLastPractice >= 14) {
      reasons.push(
        `Not practiced in ${input.daysSinceLastPractice} days (+${recencyPts} pts).`
      );
    }
    if (input.totalProblems > 0 && input.solvedCount < input.totalProblems) {
      reasons.push(
        `${input.solvedCount}/${input.totalProblems} canonical problems completed (+${incompletePts} pts).`
      );
    }
    if (reasons.length === 0) {
      reasons.push("Consistent completion and confidence with no overdue reviews.");
    }

    let masteryLabel: WeakTopicRecommendation["masteryLabel"];
    if (priorityScore >= 55) {
      masteryLabel = "Needs Attention";
    } else if (
      input.solvedCount >= Math.max(3, Math.ceil(input.totalProblems * 0.75)) &&
      (input.averageConfidence === null || input.averageConfidence >= 4) &&
      input.overdueRevisions === 0
    ) {
      masteryLabel = "Strong";
    } else {
      masteryLabel = "Developing";
    }

    results.push({
      topic: input.topic,
      priorityScore,
      confidenceScore: input.averageConfidence,
      minimumEvidenceMet: true,
      attemptedProblems: input.attemptedCount,
      distinctProblems: distinctEvidence,
      completionRate,
      averageConfidence: input.averageConfidence,
      overdueRevisions: input.overdueRevisions,
      lastPracticeDate: input.lastPracticeDate ?? null,
      dataSource,
      masteryLabel,
      reasons,
      recommendedProblems,
    });
  }

  return results.sort((a, b) => {
    const rank = {
      "Needs Attention": 0,
      Developing: 1,
      "Insufficient Data": 2,
      Strong: 3,
    };
    if (rank[a.masteryLabel] !== rank[b.masteryLabel]) {
      return rank[a.masteryLabel] - rank[b.masteryLabel];
    }
    return (b.priorityScore ?? -1) - (a.priorityScore ?? -1);
  });
}
