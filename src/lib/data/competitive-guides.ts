import { COMPETITIVE_GUIDES_TIER_1_3 } from "./competitive-guides-tier1-3";
import { COMPETITIVE_GUIDES_TIER_4_5 } from "./competitive-guides-tier4-5";
import { COMPETITIVE_GUIDES_TIER_6_7 } from "./competitive-guides-tier6-7";
import type { CompetitiveProblemGuideSpec } from "./competitive-guides-types";

export type { CompetitiveProblemGuideSpec } from "./competitive-guides-types";

export const COMPETITIVE_GUIDES: Record<string, CompetitiveProblemGuideSpec> = {
  ...COMPETITIVE_GUIDES_TIER_1_3,
  ...COMPETITIVE_GUIDES_TIER_4_5,
  ...COMPETITIVE_GUIDES_TIER_6_7,
};

export function getCompetitiveProblemGuide(problemId: string): CompetitiveProblemGuideSpec | null {
  return COMPETITIVE_GUIDES[problemId] ?? null;
}
