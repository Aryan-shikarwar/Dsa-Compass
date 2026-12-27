import {
  SEED_SHEETS,
  SEED_CANONICAL_PROBLEMS,
  getSeedSheetProblemMappings,
} from "./seed-catalog";

export type RoadmapCoverageStatus = "COMPLETE" | "PARTIAL" | "UNVERIFIED";

export interface RoadmapManifestEntry {
  roadmap_id: string;
  title: string;
  author: string;
  is_official_list: boolean;
  official_source_url: string | null;
  source_version: string;
  source_checked_at: string;
  expected_source_count: number;
  included_problem_count: number;
  coverage_status: RoadmapCoverageStatus;
  problem_ids: string[];
  notes: string;
}

const SOURCE_CHECKED_AT = "2026-12-27";

interface RoadmapSourceMeta {
  is_official_list: boolean;
  source_version: string;
  expected_source_count: number;
  coverage_override?: RoadmapCoverageStatus;
  notes: string;
}

/**
 * Explicit source metadata for each roadmap so coverage claims match
 * the actual canonical records mapped in `seed-catalog.ts`.
 */
const ROADMAP_SOURCE_METADATA: Record<string, RoadmapSourceMeta> = {
  "blind-75": {
    is_official_list: true,
    source_version: "blind-75-canonical",
    expected_source_count: 75,
    notes: "Complete 75/75 Blind 75 roadmap — all 75 solvable in-app with visible practice test suites (46 also include server-side hidden suites, hints, and video links).",
  },
  "neetcode-150": {
    is_official_list: true,
    source_version: "neetcode-150-v2",
    expected_source_count: 150,
    notes: "Complete 150/150 NeetCode 150 roadmap — all 150 solvable in-app with visible practice test suites (50 also include server-side hidden suites, hints, and video links).",
  },
  "neetcode-core-patterns": {
    is_official_list: false,
    source_version: "dsa-compass-sprint-v1",
    expected_source_count: 20,
    notes: "Custom 20-problem sprint curated from NeetCode pattern categories (not an official NeetCode list).",
  },
  "striver-sde": {
    is_official_list: true,
    source_version: "striver-sde-191",
    expected_source_count: 191,
    notes: "Complete 191/191 Striver SDE Sheet roadmap mapped to canonical records (50 full in-app runner, 141 external practice).",
  },
  "striver-a2z": {
    is_official_list: false,
    source_version: "dsa-compass-a2z-subset-v1",
    expected_source_count: 25,
    notes: "Complete 25-problem foundational subset inspired by Striver's A2Z curriculum.",
  },
  "love-babbar-450": {
    is_official_list: true,
    source_version: "love-babbar-450",
    expected_source_count: 450,
    notes: "Complete 450/450 Love Babbar 450 DSA roadmap mapped to canonical records (50 full in-app runner, 400 external practice).",
  },
  "faang-top-interview": {
    is_official_list: false,
    source_version: "dsa-compass-career-v1",
    expected_source_count: 30,
    notes: "Complete custom 30-problem track targeting recurring interview patterns.",
  },
  "backend-systems-prep": {
    is_official_list: false,
    source_version: "dsa-compass-backend-v1",
    expected_source_count: 20,
    notes: "Complete custom 20-problem track focused on backend and systems-style coding patterns.",
  },
  "startup-fullstack-sprint": {
    is_official_list: false,
    source_version: "dsa-compass-startup-v1",
    expected_source_count: 18,
    notes: "Complete custom 18-problem 2-week sprint track.",
  },
  "campus-placement-essentials": {
    is_official_list: false,
    source_version: "dsa-compass-campus-v1",
    expected_source_count: 22,
    notes: "Custom DSA Compass track containing all 22 planned OA foundation problems.",
  },
};

function buildRoadmapManifest(): RoadmapManifestEntry[] {
  const mappings = getSeedSheetProblemMappings();
  const validProblemIds = new Set(SEED_CANONICAL_PROBLEMS.map((p) => p.id));

  return SEED_SHEETS.map((sheet) => {
    const meta = ROADMAP_SOURCE_METADATA[sheet.slug];
    const seen = new Set<string>();
    const problemIds = mappings
      .filter((m) => m.sheet_id === sheet.id && validProblemIds.has(m.problem_id))
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((m) => m.problem_id)
      .filter((pid) => {
        if (seen.has(pid)) return false;
        seen.add(pid);
        return true;
      });

    const expected = meta?.expected_source_count ?? sheet.totalTargetCount;
    const included = problemIds.length;
    const coverageStatus: RoadmapCoverageStatus =
      meta?.coverage_override ??
      (included === expected && expected > 0
        ? "COMPLETE"
        : included < expected
          ? "PARTIAL"
          : "UNVERIFIED");

    return {
      roadmap_id: sheet.slug,
      title: sheet.title,
      author: sheet.author,
      is_official_list: meta?.is_official_list ?? false,
      official_source_url: sheet.source_url,
      source_version: meta?.source_version ?? "unversioned",
      source_checked_at: SOURCE_CHECKED_AT,
      expected_source_count: expected,
      included_problem_count: included,
      coverage_status: coverageStatus,
      problem_ids: problemIds,
      notes: meta?.notes ?? "No source metadata note recorded.",
    };
  });
}

/**
 * Single authoritative roadmap manifest.
 * All homepage counts, sheet counts, progress denominators, and catalog relationships
 * must derive from this manifest instead of hardcoded numbers.
 */
export const ROADMAP_MANIFEST: RoadmapManifestEntry[] = buildRoadmapManifest();

export function getRoadmapManifestById(roadmapId: string): RoadmapManifestEntry | null {
  return ROADMAP_MANIFEST.find((r) => r.roadmap_id === roadmapId) ?? null;
}

export function getManifestSummary() {
  const completeCount = ROADMAP_MANIFEST.filter((r) => r.coverage_status === "COMPLETE").length;
  const partialCount = ROADMAP_MANIFEST.filter((r) => r.coverage_status === "PARTIAL").length;
  const unverifiedCount = ROADMAP_MANIFEST.filter((r) => r.coverage_status === "UNVERIFIED").length;
  return {
    totalRoadmaps: ROADMAP_MANIFEST.length,
    totalCanonicalProblems: SEED_CANONICAL_PROBLEMS.length,
    completeCount,
    partialCount,
    unverifiedCount,
    sourceCheckedAt: SOURCE_CHECKED_AT,
  };
}
