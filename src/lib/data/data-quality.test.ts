import { describe, it, expect } from "vitest";
import {
  SEED_SHEETS,
  SEED_CANONICAL_PROBLEMS,
  getSeedSheetProblemMappings,
} from "./seed-catalog";
import { COMPETITIVE_PROBLEMS } from "./competitive-catalog";
import { EXTRA_POTD_PROBLEMS } from "./potd-extras";
import { getProblemHint } from "./problem-hints";
import { getProblemEdgeCases } from "./problem-edge-cases";
import { getCreatorVideoLinksForProblem } from "./youtube-links";
import { getServerProblemRunnerConfig } from "./problem-testcases-server";
import { getProblemRunnerConfig } from "./problem-testcases";

describe("Comprehensive Catalog Data Quality Audit", () => {
  it("has zero duplicate canonical problem IDs, slugs, or invalid external URLs", () => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    const allowedDiff = new Set(["easy", "medium", "hard"]);

    for (const p of SEED_CANONICAL_PROBLEMS) {
      expect(ids.has(p.id), `Duplicate problem id: ${p.id}`).toBe(false);
      expect(slugs.has(p.slug), `Duplicate problem slug: ${p.slug}`).toBe(false);
      ids.add(p.id);
      slugs.add(p.slug);

      expect(allowedDiff.has(p.difficulty), `Invalid difficulty on ${p.slug}`).toBe(true);
      expect(p.external_url.startsWith("https://"), `Non-HTTPS URL on ${p.slug}`).toBe(true);
      expect(p.title.trim().length).toBeGreaterThan(0);
      expect(p.topic.trim().length).toBeGreaterThan(0);
    }
  });

  it("has zero duplicate sheets, duplicate junction mappings, or broken references", () => {
    const sheetIds = new Set<string>();
    const sheetSlugs = new Set<string>();
    const probIds = new Set(SEED_CANONICAL_PROBLEMS.map((p) => p.id));

    for (const s of SEED_SHEETS) {
      expect(sheetIds.has(s.id), `Duplicate sheet id: ${s.id}`).toBe(false);
      expect(sheetSlugs.has(s.slug), `Duplicate sheet slug: ${s.slug}`).toBe(false);
      sheetIds.add(s.id);
      sheetSlugs.add(s.slug);
      if (s.source_url) {
        expect(s.source_url.startsWith("https://"), `Non-HTTPS source_url on ${s.slug}`).toBe(true);
      }
    }

    const mappings = getSeedSheetProblemMappings();
    const pairKeys = new Set<string>();
    for (const m of mappings) {
      expect(sheetIds.has(m.sheet_id), `Broken sheet_id: ${m.sheet_id}`).toBe(true);
      expect(probIds.has(m.problem_id), `Broken problem_id: ${m.problem_id}`).toBe(true);
      const key = `${m.sheet_id}::${m.problem_id}`;
      expect(pairKeys.has(key), `Duplicate mapping: ${key}`).toBe(false);
      pairKeys.add(key);
    }
  });

  it("validates strict Level B requirements, visible-runner NeetCode 150/Blind 75 problems, and honest Level A external flags", () => {
    const seenYtUrls = new Map<string, string>();
    let fullSuiteCount = 0;
    let visibleRunnerCount = 0;
    let externalOnlyCount = 0;

    for (const p of SEED_CANONICAL_PROBLEMS) {
      if (p.hasHiddenJudgeTests) {
        fullSuiteCount++;
        const hint = getProblemHint(p.slug);
        expect(hint, `Missing hint for ${p.slug}`).not.toBeNull();
        expect(hint!.mentalModel.trim().length).toBeGreaterThan(10);
        expect(hint!.steps.length).toBeGreaterThanOrEqual(2);

        const edges = getProblemEdgeCases(p.slug);
        expect(edges, `Missing edge cases for ${p.slug}`).not.toBeNull();
        expect(edges!.summary.trim().length).toBeGreaterThan(10);
        expect(edges!.pitfalls.length).toBeGreaterThanOrEqual(1);

        const runner = getServerProblemRunnerConfig(p.slug);
        expect(runner, `Missing server runner for ${p.slug}`).not.toBeNull();
        expect(runner!.visibleTestCases.length).toBeGreaterThanOrEqual(3);
        expect(runner!.hiddenTestCases.length).toBeGreaterThanOrEqual(6);

        const videos = getCreatorVideoLinksForProblem(p.title, p.slug);
        expect(videos.length, `Missing video for ${p.slug}`).toBeGreaterThanOrEqual(1);
        for (const v of videos) {
          expect(v.url.startsWith("https://www.youtube.com/watch?v="), `Bad video URL on ${p.slug}`).toBe(
            true
          );
          const prev = seenYtUrls.get(v.url);
          expect(prev, `Duplicate YouTube URL ${v.url} shared by ${prev} and ${p.slug}`).toBeUndefined();
          seenYtUrls.set(v.url, p.slug);
        }
      } else if (p.hasInAppRunner) {
        visibleRunnerCount++;
        const runner = getProblemRunnerConfig(p.slug);
        expect(runner, `Missing client runner for ${p.slug}`).not.toBeNull();
        expect(runner!.visibleTestCases.length).toBeGreaterThanOrEqual(3);
        expect(runner!.hiddenTestCases).toEqual([]);
        expect(p.hasVisibleTests).toBe(true);
        expect(p.hasVerifiedHints).toBe(false);
        expect(p.hasEdgeCaseGuide).toBe(false);
      } else {
        externalOnlyCount++;
        expect(p.hasVisibleTests).toBe(false);
        expect(p.hasHiddenJudgeTests).toBe(false);
        expect(p.hasVerifiedHints).toBe(false);
        expect(p.hasEdgeCaseGuide).toBe(false);
        expect(p.external_url.startsWith("https://")).toBe(true);
      }
    }

    expect(fullSuiteCount).toBe(50);
    expect(visibleRunnerCount).toBe(101);
    expect(externalOnlyCount).toBe(299);
  });

  it("has unique IDs and valid HTTPS URLs across competitive and extra POTD catalogs", () => {
    const cpIds = new Set<string>();
    for (const cp of COMPETITIVE_PROBLEMS) {
      expect(cpIds.has(cp.id), `Duplicate CP id: ${cp.id}`).toBe(false);
      cpIds.add(cp.id);
      expect(cp.url.startsWith("https://")).toBe(true);
    }

    const potdIds = new Set<string>();
    for (const ex of EXTRA_POTD_PROBLEMS) {
      expect(potdIds.has(ex.id), `Duplicate POTD id: ${ex.id}`).toBe(false);
      potdIds.add(ex.id);
      expect(ex.externalUrl.startsWith("https://")).toBe(true);
    }
  });
});
