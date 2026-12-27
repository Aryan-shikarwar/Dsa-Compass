import { describe, it, expect } from "vitest";
import { PATTERN_LIBRARY, getPatternBySlug } from "./pattern-library";
import { SEED_CANONICAL_PROBLEMS } from "./seed-catalog";

describe("Pattern Mastery Library", () => {
  it("contains all 14 required patterns with complete educational fields and valid links", () => {
    expect(PATTERN_LIBRARY).toHaveLength(14);
    const validProbSlugs = new Set(SEED_CANONICAL_PROBLEMS.map((p) => p.slug));
    const validPatternSlugs = new Set(PATTERN_LIBRARY.map((p) => p.slug));

    for (const p of PATTERN_LIBRARY) {
      expect(p.whatItIs.length).toBeGreaterThan(15);
      expect(p.whenToRecognize.length).toBeGreaterThan(10);
      expect(p.prerequisites.length).toBeGreaterThanOrEqual(1);
      expect(p.coreInvariant.length).toBeGreaterThan(15);
      expect(p.stepByStep.length).toBeGreaterThanOrEqual(3);
      expect(p.commonMistakes.length).toBeGreaterThanOrEqual(2);
      expect(p.timeComplexity.length).toBeGreaterThan(0);
      expect(p.spaceComplexity.length).toBeGreaterThan(0);
      expect(p.representativeSlugs.length).toBeGreaterThanOrEqual(1);

      for (const s of p.representativeSlugs) {
        expect(validProbSlugs.has(s), `Broken problem slug ${s} in ${p.slug}`).toBe(true);
      }
      for (const rel of p.relatedSlugs) {
        expect(validPatternSlugs.has(rel), `Broken related pattern ${rel} in ${p.slug}`).toBe(true);
      }
      expect(getPatternBySlug(p.slug)?.name).toBe(p.name);
    }
  });
});
