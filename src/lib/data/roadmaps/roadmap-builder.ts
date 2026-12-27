import type { PlatformType, ProblemDifficulty } from "@/types/database";

export interface ProblemCapabilities {
  hasInAppRunner: boolean;
  hasVisibleTests: boolean;
  hasHiddenJudgeTests: boolean;
  hasVerifiedHints: boolean;
  hasEdgeCaseGuide: boolean;
  hasVideoLink: boolean;
  sourceVerified: boolean;
}

export interface CompactRoadmapProblem {
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topic: string;
  sectionName: string;
  platform?: PlatformType;
  externalUrl?: string;
}

/**
 * Generates a deterministic RFC-4122-compatible UUID from a canonical identity string
 * so repeated roadmap imports never create duplicate UUIDs and always pass UUID validation.
 */
export function deterministicProblemUuid(canonicalKey: string): string {
  // Four independent 32-bit FNV-1a-style lanes to avoid browser/node crypto differences
  const seeds = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35];
  const parts = seeds.map((seed, lane) => {
    let h = seed >>> 0;
    const input = `${lane}:${canonicalKey}`;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  });
  const hex = parts.join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `a${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join("-");
}

export function resolveExternalUrl(entry: CompactRoadmapProblem): string {
  if (entry.externalUrl && entry.externalUrl.startsWith("https://")) {
    return entry.externalUrl;
  }
  const platform = entry.platform ?? "leetcode";
  if (platform === "geeksforgeeks") {
    return `https://www.geeksforgeeks.org/problems/${entry.slug}/1`;
  }
  return `https://leetcode.com/problems/${entry.slug}/`;
}

export const LEVEL_A_CAPABILITIES: ProblemCapabilities = {
  hasInAppRunner: false,
  hasVisibleTests: false,
  hasHiddenJudgeTests: false,
  hasVerifiedHints: false,
  hasEdgeCaseGuide: false,
  hasVideoLink: false,
  sourceVerified: true,
};

export const LEVEL_B_CAPABILITIES: ProblemCapabilities = {
  hasInAppRunner: true,
  hasVisibleTests: true,
  hasHiddenJudgeTests: true,
  hasVerifiedHints: true,
  hasEdgeCaseGuide: true,
  hasVideoLink: true,
  sourceVerified: true,
};

/**
 * Compact tuple shorthand to keep large curated datasets readable and diff-friendly.
 * Format: [slug, title, difficulty, sectionName, platform?, externalUrl?]
 */
export type CompactTuple = [
  slug: string,
  title: string,
  difficulty: "e" | "m" | "h",
  sectionName: string,
  platform?: PlatformType,
  externalUrl?: string,
];

const DIFF_MAP: Record<"e" | "m" | "h", ProblemDifficulty> = {
  e: "easy",
  m: "medium",
  h: "hard",
};

export function expandTuples(tuples: CompactTuple[]): CompactRoadmapProblem[] {
  return tuples.map(([slug, title, d, sectionName, platform, externalUrl]) => ({
    slug,
    title,
    difficulty: DIFF_MAP[d],
    topic: sectionName,
    sectionName,
    platform: platform ?? "leetcode",
    externalUrl,
  }));
}
