import { describe, it, expect } from "vitest";
import { calculatePotdStreak } from "./streak";

describe("POTD Streak Calculation", () => {
  it("calculates active consecutive streak anchored at today or yesterday", () => {
    const history = {
      "2026-12-20": ["potd-lc-two-sum"],
      "2026-12-21": ["potd-lc-valid-anagram"],
      "2026-12-22": ["potd-cf-cf-4a"],
    };

    // Alive from yesterday even if not solved today yet
    const beforeToday = calculatePotdStreak(history, "2026-12-23");
    expect(beforeToday.currentStreak).toBe(3);
    expect(beforeToday.bestStreak).toBe(3);
    expect(beforeToday.isStreakAliveToday).toBe(false);

    // Resets if a full day is missed
    const missedDay = calculatePotdStreak(history, "2026-12-24");
    expect(missedDay.currentStreak).toBe(0);
    expect(missedDay.bestStreak).toBe(3);
  });

  it("tracks historical best streak separately from current streak", () => {
    const history = {
      "2026-12-01": ["a"],
      "2026-12-02": ["b"],
      "2026-12-03": ["c"],
      "2026-12-04": ["d"],
      "2026-12-22": ["e"],
      "2026-12-23": ["f"],
    };

    const stats = calculatePotdStreak(history, "2026-12-23");
    expect(stats.currentStreak).toBe(2);
    expect(stats.bestStreak).toBe(4);
    expect(stats.totalDaysActive).toBe(6);
    expect(stats.isStreakAliveToday).toBe(true);
  });

  it("handles leap days, year rollovers, DST transitions, and duplicate same-day IDs", () => {
    const history = {
      "2024-02-28": ["potd-lc-two-sum"],
      "2024-02-29": ["potd-lc-two-sum"],
      "2024-03-01": ["potd-lc-two-sum"],
      "2026-03-07": ["a"],
      "2026-03-08": ["b", "b"], // US DST spring-forward date
      "2026-03-09": ["c"],
      "2026-10-31": ["x"],
      "2026-11-01": ["y"], // US DST fall-back date
      "2026-11-02": ["z"],
      "2026-12-31": ["m"],
      "2027-01-01": ["n"],
    };

    expect(calculatePotdStreak(history, "2024-03-01").currentStreak).toBe(3);
    expect(calculatePotdStreak(history, "2026-03-09").currentStreak).toBe(3);
    expect(calculatePotdStreak(history, "2026-11-02").currentStreak).toBe(3);
    expect(calculatePotdStreak(history, "2027-01-01").currentStreak).toBe(2);
    expect(calculatePotdStreak(history, "2027-01-01").bestStreak).toBe(3);
    expect(calculatePotdStreak(history, "2027-01-02").currentStreak).toBe(2);
    expect(calculatePotdStreak(history, "2027-01-03").currentStreak).toBe(0);
  });
});
