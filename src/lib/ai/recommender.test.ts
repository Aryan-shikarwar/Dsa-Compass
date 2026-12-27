import { describe, it, expect } from "vitest";
import { generateAiRecommendation } from "./recommender";

describe("AI Study Advisor Recommender", () => {
  it("recommends beginner-friendly Striver A2Z and easy starters for beginners", () => {
    const res = generateAiRecommendation({ level: "beginner", goal: "balanced" });
    expect(res.primarySheet.slug).toBe("striver-a2z");
    expect(res.starterProblems.length).toBe(3);
    expect(res.starterProblems[0]!.difficulty).toBe("easy");
  });

  it("recommends NeetCode 150 for intermediate learners choosing NeetCode style", () => {
    const res = generateAiRecommendation({ level: "intermediate", goal: "neetcode" });
    expect(res.primarySheet.slug).toBe("neetcode-150");
    expect(res.starterProblems.length).toBe(3);
  });

  it("parses free-text preferences for backend/trees and adapts recommendations", () => {
    const res = generateAiRecommendation({
      level: "advanced",
      goal: "balanced",
      freeText: "I have a backend systems interview and struggle with trees",
    });
    expect(res.primarySheet.slug).toBe("backend-systems-prep");
    expect(res.starterProblems.length).toBe(3);
    expect(res.starterProblems.every((p) => p.topic === "Trees")).toBe(true);
  });
});
