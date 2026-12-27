import { COMPETITIVE_PROBLEMS } from "./competitive-catalog";
import { VISIBLE_TESTCASES_PART_1 } from "./problem-testcases-visible-part1";
import { VISIBLE_TESTCASES_PART_2 } from "./problem-testcases-visible-part2";
import { EXTRA_POTD_PROBLEMS } from "./potd-extras";
import { SEED_CANONICAL_PROBLEMS } from "./seed-catalog";
import { getLocalDateKey, markPotdItemSolved } from "@/lib/potd/streak";

export type PotdPlatformId = "leetcode" | "geeksforgeeks" | "codeforces" | "codechef";

export interface PotdPlatformMeta {
  id: PotdPlatformId;
  label: string;
  shortLabel: string;
  badgeTone: "medium" | "easy" | "info" | "brand";
}

export const POTD_PLATFORMS: Record<PotdPlatformId, PotdPlatformMeta> = {
  leetcode: {
    id: "leetcode",
    label: "Curated Daily Pick (LeetCode)",
    shortLabel: "LeetCode",
    badgeTone: "medium",
  },
  geeksforgeeks: {
    id: "geeksforgeeks",
    label: "Curated Daily Pick (GeeksforGeeks)",
    shortLabel: "GeeksforGeeks",
    badgeTone: "easy",
  },
  codeforces: {
    id: "codeforces",
    label: "Curated Daily Pick (Codeforces)",
    shortLabel: "Codeforces",
    badgeTone: "info",
  },
  codechef: {
    id: "codechef",
    label: "Curated Daily Pick (CodeChef)",
    shortLabel: "CodeChef",
    badgeTone: "brand",
  },
};

export interface DailyPotdItem {
  id: string;
  platform: PotdPlatformId;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  internalHref: string;
  externalUrl: string;
  /** Target slug matched when auto-completing via ProblemTerminal */
  targetSlug: string;
}

const LEETCODE_RUNNABLE_POOL = SEED_CANONICAL_PROBLEMS.filter(
  (p) =>
    Boolean(VISIBLE_TESTCASES_PART_1[p.slug] ?? VISIBLE_TESTCASES_PART_2[p.slug]) &&
    p.platform === "leetcode"
);

const CODEFORCES_POOL = COMPETITIVE_PROBLEMS;
const GFG_POOL = EXTRA_POTD_PROBLEMS.filter((p) => p.platform === "geeksforgeeks");
const CODECHEF_POOL = EXTRA_POTD_PROBLEMS.filter((p) => p.platform === "codechef");

function hashDateSeed(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Generates the deterministic 4-platform Problems of the Day for any local YYYY-MM-DD date.
 */
export function getDailyPotdItems(dateKey: string = getLocalDateKey()): DailyPotdItem[] {
  const seed = hashDateSeed(dateKey);
  const items: DailyPotdItem[] = [];

  if (LEETCODE_RUNNABLE_POOL.length > 0) {
    const lc = LEETCODE_RUNNABLE_POOL[seed % LEETCODE_RUNNABLE_POOL.length]!;
    items.push({
      id: `potd-lc-${lc.slug}`,
      platform: "leetcode",
      title: lc.title,
      difficulty: lc.difficulty,
      topic: lc.subtopic ? `${lc.topic} · ${lc.subtopic}` : lc.topic,
      internalHref: `/problems/${lc.slug}`,
      externalUrl: lc.external_url,
      targetSlug: lc.slug,
    });
  }

  if (GFG_POOL.length > 0) {
    const gfg = GFG_POOL[(seed + 1) % GFG_POOL.length]!;
    items.push({
      id: `potd-gfg-${gfg.id}`,
      platform: "geeksforgeeks",
      title: gfg.title,
      difficulty: gfg.difficulty,
      topic: gfg.topic,
      internalHref: `/potd/${gfg.id}`,
      externalUrl: gfg.externalUrl,
      targetSlug: gfg.id,
    });
  }

  if (CODEFORCES_POOL.length > 0) {
    const cf = CODEFORCES_POOL[(seed * 3 + 7) % CODEFORCES_POOL.length]!;
    items.push({
      id: `potd-cf-${cf.id}`,
      platform: "codeforces",
      title: `${cf.code} · ${cf.title}`,
      difficulty:
        cf.rating !== null
          ? cf.rating >= 1300
            ? "hard"
            : cf.rating >= 1000
              ? "medium"
              : "easy"
          : "medium",
      topic: `${cf.platform === "cses" ? "CSES (Not rated)" : `CF ${cf.rating}`} · ${cf.tags.join(", ")}`,
      internalHref: `/competitive/${cf.id}`,
      externalUrl: cf.url,
      targetSlug: cf.id,
    });
  }

  if (CODECHEF_POOL.length > 0) {
    const cc = CODECHEF_POOL[(seed + 2) % CODECHEF_POOL.length]!;
    items.push({
      id: `potd-cc-${cc.id}`,
      platform: "codechef",
      title: cc.title,
      difficulty: cc.difficulty,
      topic: cc.topic,
      internalHref: `/potd/${cc.id}`,
      externalUrl: cc.externalUrl,
      targetSlug: cc.id,
    });
  }

  return items;
}

/**
 * If a solved problem slug matches any of today's multi-platform POTD entries,
 * records completion in today's POTD streak history automatically.
 */
export function recordPotdCompletionIfDailyMatch(targetSlug: string): boolean {
  const todayKey = getLocalDateKey();
  const todays = getDailyPotdItems(todayKey);
  const match = todays.find((item) => item.targetSlug === targetSlug);
  if (!match) return false;
  markPotdItemSolved(match.id, todayKey);
  return true;
}
