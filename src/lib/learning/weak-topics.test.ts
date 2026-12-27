import { describe, it, expect } from "vitest";
import { detectWeakTopics } from "./weak-topics";

describe("detectWeakTopics", () => {
  it("labels topics with zero attempts or <2 solves/attempts as Insufficient Data", () => {
    const results = detectWeakTopics([
      {
        topic: "Arrays & Hashing",
        totalProblems: 10,
        solvedCount: 0,
        attemptedCount: 0,
        averageConfidence: null,
        overdueRevisions: 0,
        daysSinceLastPractice: null,
      },
      {
        topic: "Graphs",
        totalProblems: 5,
        solvedCount: 1,
        attemptedCount: 1,
        averageConfidence: 5,
        overdueRevisions: 0,
        daysSinceLastPractice: 1,
      },
    ]);

    expect(results).toHaveLength(2);
    expect(results[0]?.masteryLabel).toBe("Insufficient Data");
    expect(results[0]?.priorityScore).toBeNull();
    expect(results[0]?.confidenceScore).toBeNull();
    expect(results[0]?.minimumEvidenceMet).toBe(false);
    expect(results[1]?.masteryLabel).toBe("Insufficient Data");
    expect(results[1]?.priorityScore).toBeNull();
  });

  it("scores overdue revisions, low confidence, and stale recency accurately", () => {
    const results = detectWeakTopics([
      {
        topic: "Dynamic Programming",
        totalProblems: 8,
        solvedCount: 2,
        attemptedCount: 4,
        averageConfidence: 2,
        overdueRevisions: 2,
        daysSinceLastPractice: 30,
      },
      {
        topic: "Binary Search",
        totalProblems: 4,
        solvedCount: 4,
        attemptedCount: 4,
        averageConfidence: 4.5,
        overdueRevisions: 0,
        daysSinceLastPractice: 2,
      },
    ]);

    expect(results[0]?.topic).toBe("Dynamic Programming");
    expect(results[0]?.masteryLabel).toBe("Needs Attention");
    expect(results[0]?.priorityScore).toBeGreaterThanOrEqual(55);
    expect(results[0]?.reasons.some((r) => r.includes("overdue"))).toBe(true);
    expect(results[0]?.reasons.some((r) => r.includes("confidence"))).toBe(true);
    expect(results[0]?.reasons.some((r) => r.includes("Not practiced"))).toBe(true);

    expect(results[1]?.topic).toBe("Binary Search");
    expect(results[1]?.masteryLabel).toBe("Strong");
    expect(results[1]?.priorityScore).toBeLessThan(20);
  });

  it("refuses to mark a topic Strong if overdue revisions exist or solved < 3", () => {
    const [smallTopic, overdueTopic] = detectWeakTopics([
      {
        topic: "Bit Manipulation",
        totalProblems: 2,
        solvedCount: 2,
        attemptedCount: 2,
        averageConfidence: 5,
        overdueRevisions: 0,
        daysSinceLastPractice: 0,
      },
      {
        topic: "Trees",
        totalProblems: 4,
        solvedCount: 4,
        attemptedCount: 4,
        averageConfidence: 4.8,
        overdueRevisions: 1,
        daysSinceLastPractice: 1,
      },
    ]);

    expect(smallTopic?.masteryLabel).not.toBe("Strong");
    expect(overdueTopic?.masteryLabel).not.toBe("Strong");
  });
});
