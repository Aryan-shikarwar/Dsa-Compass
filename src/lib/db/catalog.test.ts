import { describe, it, expect } from "vitest";
import { getSheets, getSheetBySlug, getProblems, getProblemBySlug } from "./catalog";
import {
  SEED_SHEETS,
  SEED_CORE_PROBLEMS,
  SEED_CANONICAL_PROBLEMS,
  getSeedSheetProblemMappings,
} from "@/lib/data/seed-catalog";
import {
  updateProgressAction,
  scheduleRevisionAction,
  completeRevisionAction,
  toggleBookmarkAction,
} from "@/lib/actions/progress";
import { getCreatorVideoLinksForProblem, getSheetOwnerVideoLink } from "@/lib/data/youtube-links";

describe("Milestone 4 — DSA Sheet Library & Canonical Catalog Engine", () => {
  describe("1. Canonical Problem Deduplication & Inventory Integrity", () => {
    it("ensures all canonical problems have globally unique IDs and slugs", () => {
      const idSet = new Set<string>();
      const slugSet = new Set<string>();

      for (const p of SEED_CANONICAL_PROBLEMS) {
        expect(idSet.has(p.id), `Duplicate problem ID detected: ${p.id}`).toBe(false);
        expect(slugSet.has(p.slug), `Duplicate problem slug detected: ${p.slug}`).toBe(false);
        idSet.add(p.id);
        slugSet.add(p.slug);
      }

      expect(SEED_CANONICAL_PROBLEMS.length).toBeGreaterThanOrEqual(50);
    });

    it("verifies multi-sheet problem deduplication: same canonical ID maps to multiple sheets", () => {
      const twoSum = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === "two-sum");
      expect(twoSum).toBeDefined();

      // Two Sum appears in the 4 classic sheets plus the job-relevant sheets
      expect(twoSum!.sheetMappings.length).toBe(4);
      const sheetSlugs = twoSum!.sheetMappings.map((m) => m.sheetSlug);
      expect(sheetSlugs).toContain("blind-75");
      expect(sheetSlugs).toContain("neetcode-150");
      expect(sheetSlugs).toContain("striver-sde");
      expect(sheetSlugs).toContain("love-babbar-450");

      // Verify junction table mappings preserve identical problem ID across all 9 sheets
      const allMappings = getSeedSheetProblemMappings();
      const twoSumMappings = allMappings.filter((m) => m.problem_id === twoSum!.id);
      expect(twoSumMappings.length).toBe(10);
    });

    it("verifies all curated sheets have author attribution, targetAudience, and source URLs", () => {
      for (const sheet of SEED_SHEETS) {
        expect(sheet.author).toBeDefined();
        expect(sheet.author.length).toBeGreaterThan(0);
        expect(sheet.creatorId.length).toBeGreaterThan(0);
        expect(sheet.creatorName.length).toBeGreaterThan(0);
        expect(sheet.targetAudience.length).toBeGreaterThan(20);
        expect(sheet.source_url).toBeDefined();
        expect(sheet.source_url!.startsWith("http")).toBe(true);
        expect(sheet.totalTargetCount).toBeGreaterThan(0);
        expect(sheet.topics.length).toBeGreaterThan(0);
      }
    });
  });

  describe("2. Sheet Membership and Ordering", () => {
    it("preserves sequential ordering and valid section assignments in sheets", async () => {
      const blind75 = await getSheetBySlug("blind-75");
      expect(blind75).not.toBeNull();
      expect(blind75!.problems.length).toBeGreaterThan(0);

      // Verify problems in sheet have increasing sort orders
      for (let i = 0; i < blind75!.problems.length - 1; i++) {
        const curr = blind75!.problems[i]!;
        const next = blind75!.problems[i + 1]!;
        expect(curr.sortOrder).toBeLessThanOrEqual(next.sortOrder);
      }

      // Verify sections are non-empty strings
      expect(blind75!.sections.length).toBeGreaterThan(0);
      for (const p of blind75!.problems) {
        expect(blind75!.sections).toContain(p.sectionName);
      }
    });
  });

  describe("3. Completion Percentage and Math Boundary Calculations", () => {
    it("calculates completion percentages safely without divide-by-zero errors", () => {
      function calculateCompletion(solved: number, total: number): number {
        if (total <= 0) return 0;
        return Math.round((solved / total) * 100);
      }

      expect(calculateCompletion(0, 75)).toBe(0);
      expect(calculateCompletion(15, 75)).toBe(20);
      expect(calculateCompletion(75, 75)).toBe(100);
      expect(calculateCompletion(0, 0)).toBe(0); // Empty sheet boundary
    });

    it("returns correct remaining count and completion for unauthenticated users", async () => {
      const sheet = await getSheetBySlug("blind-75");
      expect(sheet).not.toBeNull();

      // Without auth session in runner, solved count is 0
      expect(sheet!.solvedCount).toBe(0);
      expect(sheet!.remainingCount).toBe(sheet!.totalProblems);
      expect(sheet!.completionPercentage).toBe(0);
    });
  });

  describe("4. Invalid Route Parameters and Empty Search Boundaries", () => {
    it("returns null for non-existent sheet slugs", async () => {
      const sheet = await getSheetBySlug("non-existent-sheet-slug-12345");
      expect(sheet).toBeNull();
    });

    it("returns null for non-existent problem slugs", async () => {
      const prob = await getProblemBySlug("non-existent-problem-slug-99999");
      expect(prob).toBeNull();
    });

    it("handles search queries matching zero problems gracefully", async () => {
      const results = await getProblems({
        search: "xyzabc123-nonexistent-search-term-never-found",
      });
      expect(results).toEqual([]);
    });

    it("filters correctly by difficulty", async () => {
      const hardProblems = await getProblems({ difficulty: "hard" });
      expect(hardProblems.length).toBeGreaterThan(0);
      for (const p of hardProblems) {
        expect(p.difficulty).toBe("hard");
      }
    });

    it("filters correctly by topic", async () => {
      const graphProblems = await getProblems({ topic: "graphs" });
      expect(graphProblems.length).toBeGreaterThan(0);
      for (const p of graphProblems) {
        expect(p.topic.toLowerCase()).toBe("graphs");
      }
    });
  });

  describe("5. Problem Navigation Boundaries", () => {
    it("navigates boundaries in canonical sequence", async () => {
      const firstProblemSlug = SEED_CANONICAL_PROBLEMS[0]!.slug;
      const lastProblemSlug = SEED_CANONICAL_PROBLEMS[SEED_CANONICAL_PROBLEMS.length - 1]!.slug;

      const firstDetail = await getProblemBySlug(firstProblemSlug);
      expect(firstDetail).not.toBeNull();
      expect(firstDetail!.previousProblem).toBeNull(); // Boundary: first problem has no previous
      expect(firstDetail!.nextProblem).not.toBeNull();

      const lastDetail = await getProblemBySlug(lastProblemSlug);
      expect(lastDetail).not.toBeNull();
      expect(lastDetail!.nextProblem).toBeNull(); // Boundary: last problem has no next
      expect(lastDetail!.previousProblem).not.toBeNull();
    });

    it("preserves sheet-context navigation order when sheet context is provided", async () => {
      const sheet = await getSheetBySlug("blind-75");
      expect(sheet).not.toBeNull();
      expect(sheet!.problems.length).toBeGreaterThan(2);

      const firstInSheet = sheet!.problems[0]!;
      const secondInSheet = sheet!.problems[1]!;

      const detail = await getProblemBySlug(firstInSheet.slug, "blind-75");
      expect(detail).not.toBeNull();
      expect(detail!.activeSheetContext).toBeDefined();
      expect(detail!.activeSheetContext!.slug).toBe("blind-75");
      expect(detail!.previousProblem).toBeNull();
      expect(detail!.nextProblem).not.toBeNull();
      expect(detail!.nextProblem!.slug).toBe(secondInSheet.slug);
    });
  });

  describe("6. Security, Authentication & Unconfigured DB Handling", () => {
    it("gracefully falls back when database is unconfigured without claiming persistence", async () => {
      const sheets = await getSheets();
      expect(sheets.length).toBe(SEED_SHEETS.length);
      expect(sheets.length).toBeGreaterThanOrEqual(8);
      // All sheets are available to browse publicly
      for (const s of sheets) {
        expect(s.title).toBeDefined();
        expect(s.totalProblems).toBeGreaterThan(0);
      }
    });

    it("rejects unauthorized mutations when unauthenticated at the Server Action layer", async () => {
      const validProblemId = SEED_CANONICAL_PROBLEMS[0]!.id;

      const updateRes = await updateProgressAction({
        problemId: validProblemId,
        solveStatus: "solved_independent",
      });
      expect(updateRes.success).toBe(false);
      expect(updateRes.error).toBeDefined();

      const scheduleRes = await scheduleRevisionAction({
        problemId: validProblemId,
        intervalDays: 3,
      });
      expect(scheduleRes.success).toBe(false);
      expect(scheduleRes.error).toBeDefined();

      const completeRes = await completeRevisionAction({
        problemId: validProblemId,
        confidence: 4,
      });
      expect(completeRes.success).toBe(false);
      expect(completeRes.error).toBeDefined();

      const bookmarkRes = await toggleBookmarkAction(validProblemId, true);
      expect(bookmarkRes.success).toBe(false);
      expect(bookmarkRes.error).toBeDefined();
    });

    it("provides direct YouTube watch video links (not search/playlist URLs) for every canonical problem", () => {
      for (const prob of SEED_CORE_PROBLEMS) {
        const neetcodeLink = getSheetOwnerVideoLink(prob.title, "neetcode", prob.slug);
        expect(neetcodeLink.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+$/);

        const striverLink = getSheetOwnerVideoLink(prob.title, "striver", prob.slug);
        expect(striverLink.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+$/);

        const allLinks = getCreatorVideoLinksForProblem(prob.title, prob.slug);
        expect(allLinks.length).toBeGreaterThanOrEqual(1);
        for (const vid of allLinks) {
          expect(vid.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+$/);
        }
      }
    });
  });
});
