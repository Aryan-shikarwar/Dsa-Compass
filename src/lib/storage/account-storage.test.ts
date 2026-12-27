import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getActiveStorageScope,
  setActiveStorageScope,
  getCodeDraftKey,
  getLocalCompletedKey,
  getCpSolvedKey,
  getPotdHistoryKey,
  getScopedKey,
  LEGACY_KEYS,
  countUnmigratedGuestKeys,
  migrateGuestStorageToUser,
  safeSetStorageItem,
} from "./account-storage";
import {
  getCpSolvedSnapshot,
  markCpProblemSolved,
} from "@/lib/data/competitive-rating";
import {
  getPotdHistorySnapshot,
  markPotdItemSolved,
} from "@/lib/potd/streak";

describe("Account-Scoped Storage Isolation", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("isolates code drafts, completion flags, CP score, and POTD history across accounts", () => {
    // User A
    setActiveStorageScope("alice-123");
    expect(getActiveStorageScope()).toBe("user:alice-123");
    localStorage.setItem(getCodeDraftKey("two-sum", "javascript"), "alice draft");
    localStorage.setItem(getLocalCompletedKey("two-sum"), "true");
    markCpProblemSolved("cf-4a");
    markPotdItemSolved("potd-lc-two-sum", "2026-12-23");

    // Switch to User B — must see empty isolated state
    setActiveStorageScope("bob-456");
    expect(localStorage.getItem(getCodeDraftKey("two-sum", "javascript"))).toBeNull();
    expect(localStorage.getItem(getLocalCompletedKey("two-sum"))).toBeNull();
    expect(getCpSolvedSnapshot()).toBe("[]");
    expect(getPotdHistorySnapshot()).toBe("{}");

    // Switch back to User A — data remains intact
    setActiveStorageScope("alice-123");
    expect(localStorage.getItem(getCodeDraftKey("two-sum", "javascript"))).toBe("alice draft");
    expect(localStorage.getItem(getLocalCompletedKey("two-sum"))).toBe("true");
    expect(JSON.parse(getCpSolvedSnapshot())).toEqual(["cf-4a"]);
    expect(JSON.parse(getPotdHistorySnapshot())).toEqual({ "2026-12-23": ["potd-lc-two-sum"] });
  });

  it("migrates guest progress non-destructively without overwriting existing account records", () => {
    // Guest solves problem and writes draft
    setActiveStorageScope(null);
    localStorage.setItem(getCodeDraftKey("two-sum", "javascript"), "guest draft");
    localStorage.setItem(getCpSolvedKey(), JSON.stringify(["cf-71a"]));

    // Target user already has a draft for two-sum (must NOT be overwritten)
    localStorage.setItem(getCodeDraftKey("two-sum", "javascript", "alice-123"), "existing alice");

    const res = migrateGuestStorageToUser("alice-123");
    expect(res.migratedKeys).toBeGreaterThanOrEqual(1);

    // Existing account draft preserved
    expect(localStorage.getItem(getCodeDraftKey("two-sum", "javascript", "alice-123"))).toBe(
      "existing alice"
    );
    // Missing CP key migrated
    expect(JSON.parse(localStorage.getItem(getCpSolvedKey("alice-123")) || "[]")).toEqual([
      "cf-71a",
    ]);
    // Original guest data NOT silently deleted
    expect(localStorage.getItem(getCodeDraftKey("two-sum", "javascript", null))).toBe(
      "guest draft"
    );
    expect(JSON.parse(localStorage.getItem(getCpSolvedKey(null)) || "[]")).toEqual(["cf-71a"]);
    expect(getPotdHistoryKey("alice-123")).not.toBe(getPotdHistoryKey("bob-456"));
  });

  it("migrates notebook entries and study plans non-destructively and handles quota errors", () => {
    setActiveStorageScope(null);
    localStorage.setItem(
      getScopedKey(LEGACY_KEYS.codeNotebook, null),
      JSON.stringify({ "two-sum": [{ id: "g1", code: "guest notebook" }] })
    );
    localStorage.setItem(
      getScopedKey(LEGACY_KEYS.studyPlan, null),
      JSON.stringify({ tasks: [{ id: "t1", completed: true }] })
    );

    expect(countUnmigratedGuestKeys("charlie-789")).toBe(2);

    const res = migrateGuestStorageToUser("charlie-789");
    expect(res.migratedKeys).toBe(2);
    expect(res.failedKeys).toBe(0);
    expect(localStorage.getItem(getScopedKey(LEGACY_KEYS.codeNotebook, "charlie-789"))).toContain(
      "guest notebook"
    );
    expect(localStorage.getItem(getScopedKey(LEGACY_KEYS.studyPlan, "charlie-789"))).toContain(
      "t1"
    );
    // Guest records preserved
    expect(localStorage.getItem(getScopedKey(LEGACY_KEYS.codeNotebook, null))).toContain(
      "guest notebook"
    );
    expect(countUnmigratedGuestKeys("charlie-789")).toBe(0);

    // Simulate quota exceeded on write
    const quotaError = new Error("Quota exceeded");
    quotaError.name = "QuotaExceededError";
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw quotaError;
    });
    const writeRes = safeSetStorageItem("test-key", "value");
    expect(writeRes).toEqual({ ok: false, error: "quota_exceeded" });

    localStorage.removeItem("unused");
    spy.mockRestore();
  });

  it("switches cleanly to guest scope on sign-out and isolates from previous account", () => {
    setActiveStorageScope("alice-123");
    localStorage.setItem(getCodeDraftKey("two-sum", "python"), "alice py");
    setActiveStorageScope(null);
    expect(getActiveStorageScope()).toBe("guest");
    expect(localStorage.getItem(getCodeDraftKey("two-sum", "python"))).toBeNull();
  });
});
