import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  buildWorkspaceExportPayload,
  buildWorkspaceExportCsv,
  importWorkspaceExportPayload,
} from "./data-export";
import {
  setActiveStorageScope,
  getCpSolvedKey,
  getPotdHistoryKey,
  getLocalCompletedKey,
} from "./account-storage";
import { saveNotebookEntry } from "./notebook-storage";

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, val);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };
}

describe("data-export", () => {
  beforeEach(() => {
    const ls = createMockStorage();
    vi.stubGlobal("window", { localStorage: ls });
    setActiveStorageScope("user-1");
  });

  it("exports only active scope data and excludes other accounts and secrets", () => {
    window.localStorage.setItem(getLocalCompletedKey("two-sum", "user-1"), "true");
    window.localStorage.setItem(getLocalCompletedKey("valid-anagram", "user-2"), "true");
    window.localStorage.setItem("better-auth.session_token", "secret-token-value");
    window.localStorage.setItem(getCpSolvedKey("user-1"), JSON.stringify(["cp-1,quote\"test"]));
    window.localStorage.setItem(
      getPotdHistoryKey("user-1"),
      JSON.stringify({ "2026-12-23": ["potd-1"] })
    );

    saveNotebookEntry(
      {
        problemSlug: "two-sum",
        language: "typescript",
        code: "export const ok = true;",
        outcome: "practice-pass",
      },
      "user-1"
    );
    saveNotebookEntry(
      {
        problemSlug: "two-sum",
        language: "python",
        code: "# user2-private-snippet",
        outcome: "manual",
      },
      "user-2"
    );

    const payload = buildWorkspaceExportPayload();
    const json = JSON.stringify(payload);

    expect(payload.localCompletedProblemIds).toEqual(["two-sum"]);
    expect(json).not.toContain("valid-anagram");
    expect(json).not.toContain("secret-token-value");
    expect(json).not.toContain("user2-private-snippet");
    expect(payload.codeNotebook["two-sum"]).toHaveLength(1);

    const csv = buildWorkspaceExportCsv(payload);
    expect(csv).toContain("category,identifier,detail,timestamp");
    expect(csv).toContain("local_practice_complete,two-sum");
    expect(csv).toContain('"cp-1,quote""test"'); // proper RFC 4180 CSV escaping
    expect(csv).toContain("daily_challenge,potd-1");
    expect(csv).toContain("code_notebook,two-sum");
  });

  it("imports valid JSON backups non-destructively and rejects invalid payloads", () => {
    const badJson = importWorkspaceExportPayload("{not-valid");
    expect(badJson.ok).toBe(false);

    const badSchema = importWorkspaceExportPayload(
      JSON.stringify({ localCompletedProblemIds: "should-be-array" })
    );
    expect(badSchema.ok).toBe(false);

    // Seed an existing entry — must be preserved on merge
    window.localStorage.setItem(getCpSolvedKey("user-1"), JSON.stringify(["cf-4a"]));

    const importRes = importWorkspaceExportPayload(
      JSON.stringify({
        localCompletedProblemIds: ["binary-search"],
        competitivePracticeSolvedIds: ["cf-4a", "cf-71a"],
        dailyChallengeHistory: { "2026-12-27": ["potd-gfg-kadane"] },
        "better-auth.session_token": "should-be-ignored",
      })
    );
    expect(importRes.ok).toBe(true);
    expect(importRes.importedItems).toBe(3);

    const mergedCp = JSON.parse(window.localStorage.getItem(getCpSolvedKey("user-1")) || "[]");
    expect(mergedCp).toContain("cf-4a");
    expect(mergedCp).toContain("cf-71a");
    expect(window.localStorage.getItem("better-auth.session_token")).toBeNull();
  });
});
