import { describe, it, expect } from "vitest";
import { ROADMAP_MANIFEST, getManifestSummary, getRoadmapManifestById } from "./roadmap-manifest";
import { SEED_CANONICAL_PROBLEMS } from "./seed-catalog";

describe("Authoritative Roadmap Manifest", () => {
  it("contains every required metadata field and exact problem counts", () => {
    const validProblemIds = new Set(SEED_CANONICAL_PROBLEMS.map((p) => p.id));

    expect(ROADMAP_MANIFEST.length).toBe(10);

    for (const entry of ROADMAP_MANIFEST) {
      expect(entry.roadmap_id.length).toBeGreaterThan(0);
      expect(entry.title.length).toBeGreaterThan(0);
      expect(entry.author.length).toBeGreaterThan(0);
      expect(entry.source_version.length).toBeGreaterThan(0);
      expect(entry.source_checked_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.expected_source_count).toBeGreaterThan(0);
      expect(entry.included_problem_count).toBe(entry.problem_ids.length);
      expect(["COMPLETE", "PARTIAL", "UNVERIFIED"]).toContain(entry.coverage_status);

      const seen = new Set<string>();
      for (const pid of entry.problem_ids) {
        expect(validProblemIds.has(pid), `Unknown problem_id ${pid} in ${entry.roadmap_id}`).toBe(
          true
        );
        expect(seen.has(pid), `Duplicate problem_id ${pid} in ${entry.roadmap_id}`).toBe(false);
        seen.add(pid);
      }

      if (entry.included_problem_count < entry.expected_source_count) {
        expect(entry.coverage_status).toBe("PARTIAL");
      }
    }
  });

  it("reports complete exact counts for Blind 75, NeetCode 150, Striver SDE, and Love Babbar 450", () => {
    const blind75 = getRoadmapManifestById("blind-75")!;
    expect(blind75.included_problem_count).toBe(75);
    expect(blind75.expected_source_count).toBe(75);
    expect(blind75.coverage_status).toBe("COMPLETE");

    const neetcode = getRoadmapManifestById("neetcode-150")!;
    expect(neetcode.included_problem_count).toBe(150);
    expect(neetcode.expected_source_count).toBe(150);
    expect(neetcode.coverage_status).toBe("COMPLETE");

    const striver = getRoadmapManifestById("striver-sde")!;
    expect(striver.included_problem_count).toBe(191);
    expect(striver.expected_source_count).toBe(191);
    expect(striver.coverage_status).toBe("COMPLETE");

    const lb450 = getRoadmapManifestById("love-babbar-450")!;
    expect(lb450.included_problem_count).toBe(450);
    expect(lb450.expected_source_count).toBe(450);
    expect(lb450.coverage_status).toBe("COMPLETE");

    const summary = getManifestSummary();
    expect(summary.totalCanonicalProblems).toBe(450);
    expect(summary.totalRoadmaps).toBe(10);
    expect(summary.completeCount).toBe(10);
    expect(summary.partialCount).toBe(0);
  });
});
