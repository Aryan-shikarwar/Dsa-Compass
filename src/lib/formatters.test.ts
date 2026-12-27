import { describe, it, expect } from "vitest";
import { formatDifficulty, slugify } from "./formatters";

describe("formatDifficulty", () => {
  it("returns correct labels and color tokens for each difficulty tier", () => {
    expect(formatDifficulty("easy")).toEqual({
      label: "Easy",
      colorClass: "text-emerald-600 dark:text-emerald-400",
    });

    expect(formatDifficulty("medium")).toEqual({
      label: "Medium",
      colorClass: "text-amber-600 dark:text-amber-400",
    });

    expect(formatDifficulty("hard")).toEqual({
      label: "Hard",
      colorClass: "text-rose-600 dark:text-rose-400",
    });
  });
});

describe("slugify", () => {
  it("converts arbitrary problem titles into clean, URL-safe slugs", () => {
    expect(slugify("Two Sum")).toBe("two-sum");
    expect(slugify("LRU Cache (146)")).toBe("lru-cache-146");
    expect(slugify("  Merge k Sorted Lists  ")).toBe("merge-k-sorted-lists");
    expect(slugify("Trapping Rain Water --- Hard!")).toBe("trapping-rain-water-hard");
  });
});
