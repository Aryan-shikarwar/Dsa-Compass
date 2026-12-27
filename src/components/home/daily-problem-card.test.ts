import { describe, expect, it } from "vitest";
import { DAILY_HERO_SNIPPETS, getDailySnippetIndex } from "./daily-problem-card";
import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

describe("DailyProblemCard rotation", () => {
  it("contains only valid canonical problem slugs with solutions", () => {
    const slugs = new Set(SEED_CANONICAL_PROBLEMS.map((p) => p.slug));
    for (const s of DAILY_HERO_SNIPPETS) {
      expect(slugs.has(s.slug), `Invalid slug ${s.slug}`).toBe(true);
      expect(s.lines.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("deterministically maps date keys across multiple problems across consecutive days", () => {
    const picks = new Set<number>();
    for (let d = 1; d <= 15; d++) {
      const key = `2026-12-${String(d).padStart(2, "0")}`;
      const idx = getDailySnippetIndex(key, DAILY_HERO_SNIPPETS.length);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(DAILY_HERO_SNIPPETS.length);
      expect(getDailySnippetIndex(key, DAILY_HERO_SNIPPETS.length)).toBe(idx);
      picks.add(idx);
    }
    expect(picks.size).toBeGreaterThanOrEqual(5);
  });
});
