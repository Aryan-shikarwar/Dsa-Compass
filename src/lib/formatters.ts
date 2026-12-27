export type ProblemDifficulty = "easy" | "medium" | "hard";

export interface DifficultyBadgeInfo {
  label: string;
  colorClass: string;
}

export function formatDifficulty(difficulty: ProblemDifficulty): DifficultyBadgeInfo {
  switch (difficulty) {
    case "easy":
      return { label: "Easy", colorClass: "text-emerald-600 dark:text-emerald-400" };
    case "medium":
      return { label: "Medium", colorClass: "text-amber-600 dark:text-amber-400" };
    case "hard":
      return { label: "Hard", colorClass: "text-rose-600 dark:text-rose-400" };
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
