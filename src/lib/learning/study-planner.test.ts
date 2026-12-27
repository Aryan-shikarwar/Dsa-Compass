import { describe, it, expect } from "vitest";
import { generateStudyPlan } from "./study-planner";

describe("generateStudyPlan", () => {
  it("respects dailyMinutes cap and schedules only on preferredDays", () => {
    // 2026-12-21 is a Monday (day 1)
    const plan = generateStudyPlan(
      {
        targetDate: "2027-01-21",
        dailyMinutes: 50,
        preferredDays: [1, 3, 5], // Mon, Wed, Fri
        priorityTopics: ["Arrays & Hashing"],
        skillLevel: "beginner",
        targetProblems: 8,
      },
      null,
      "2026-12-21"
    );

    expect(plan.tasks).toHaveLength(8);

    const minutesByDay = new Map<string, number>();
    for (const task of plan.tasks) {
      const [y, m, d] = task.dateKey.split("-").map(Number);
      const dow = new Date(y!, m! - 1, d!, 12, 0, 0).getDay();
      expect([1, 3, 5]).toContain(dow);
      minutesByDay.set(task.dateKey, (minutesByDay.get(task.dateKey) ?? 0) + task.estimatedMinutes);
    }

    // A single hard problem (60m) may sit alone on its day, otherwise daily total <= 50m
    for (const [, total] of minutesByDay) {
      const tasksOnDay = plan.tasks.filter((t) => t.estimatedMinutes > 50);
      if (tasksOnDay.length === 0) {
        expect(total).toBeLessThanOrEqual(50);
      }
    }
  });

  it("preserves completed task statuses when regenerating a plan", () => {
    const first = generateStudyPlan(
      {
        targetDate: "2027-01-21",
        dailyMinutes: 60,
        preferredDays: [1, 2, 3, 4, 5],
        priorityTopics: [],
        skillLevel: "beginner",
        targetProblems: 5,
      },
      null,
      "2026-12-21"
    );

    const completedSlug = first.tasks[0]!.problemSlug;
    first.tasks[0]!.completed = true;

    const regenerated = generateStudyPlan(
      {
        targetDate: "2027-02-01",
        dailyMinutes: 90,
        preferredDays: [1, 2, 3, 4, 5],
        priorityTopics: [],
        skillLevel: "beginner",
        targetProblems: 6,
      },
      first,
      "2026-12-21"
    );

    const match = regenerated.tasks.find((t) => t.problemSlug === completedSlug);
    expect(match?.completed).toBe(true);
    expect(regenerated.tasks.filter((t) => t.completed)).toHaveLength(1);
  });

  it("clamps invalid dailyMinutes into safe [20, 240] range", () => {
    const low = generateStudyPlan(
      {
        targetDate: "2027-01-10",
        dailyMinutes: 5,
        preferredDays: [],
        priorityTopics: [],
        skillLevel: "intermediate",
        targetProblems: 3,
      },
      null,
      "2026-12-21"
    );
    expect(low.config.dailyMinutes).toBe(20);
    expect(low.config.preferredDays).toEqual([1, 2, 3, 4, 5]);
  });

  it("flags impossible target dates and includes a reason on every generated task", () => {
    const impossible = generateStudyPlan(
      {
        targetDate: "2026-12-22",
        dailyMinutes: 30,
        preferredDays: [1, 2, 3, 4, 5],
        priorityTopics: ["Arrays & Hashing"],
        skillLevel: "beginner",
        targetProblems: 10,
      },
      null,
      "2026-12-21"
    );
    expect(impossible.feasibility.isRealistic).toBe(false);
    expect(impossible.feasibility.warning).toContain("available before");
    for (const task of impossible.tasks) {
      expect(task.reason.length).toBeGreaterThan(10);
    }
  });
});
