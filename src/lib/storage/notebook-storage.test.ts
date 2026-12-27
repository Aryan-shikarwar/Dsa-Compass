import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  saveNotebookEntry,
  listNotebookEntries,
  togglePreferredNotebookEntry,
  deleteNotebookEntry,
  diffCodeVersions,
  MAX_VERSIONS_PER_PROBLEM,
  MAX_CODE_CHARS_PER_VERSION,
} from "./notebook-storage";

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

describe("notebook-storage", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { localStorage: createMockStorage() });
  });

  it("rejects empty snapshots and snapshots exceeding 100 KB", () => {
    const emptyRes = saveNotebookEntry({
      problemSlug: "two-sum",
      language: "javascript",
      code: "   \n  ",
      outcome: "manual",
    });
    expect(emptyRes.ok).toBe(false);

    const bigRes = saveNotebookEntry({
      problemSlug: "two-sum",
      language: "javascript",
      code: "a".repeat(MAX_CODE_CHARS_PER_VERSION + 1),
      outcome: "manual",
    });
    expect(bigRes.ok).toBe(false);
  });

  it("caps stored entries at MAX_VERSIONS_PER_PROBLEM per problem", () => {
    for (let i = 0; i < MAX_VERSIONS_PER_PROBLEM + 5; i++) {
      const res = saveNotebookEntry(
        {
          problemSlug: "two-sum",
          language: "javascript",
          code: `// version ${i}`,
          outcome: "manual",
        },
        "user-a"
      );
      expect(res.ok).toBe(true);
    }

    const entries = listNotebookEntries("two-sum", "user-a");
    expect(entries).toHaveLength(MAX_VERSIONS_PER_PROBLEM);
    expect(entries[0]?.code).toContain(`version ${MAX_VERSIONS_PER_PROBLEM + 4}`);
  });

  it("isolates notebook entries between accounts", () => {
    saveNotebookEntry(
      {
        problemSlug: "two-sum",
        language: "python",
        code: "def solve(): pass",
        outcome: "practice-pass",
      },
      "user-a"
    );

    expect(listNotebookEntries("two-sum", "user-a")).toHaveLength(1);
    expect(listNotebookEntries("two-sum", "user-b")).toHaveLength(0);
  });

  it("toggles preferred entry exclusively and deletes entries cleanly", () => {
    const r1 = saveNotebookEntry(
      { problemSlug: "two-sum", language: "javascript", code: "v1", outcome: "manual" },
      "user-a"
    );
    const r2 = saveNotebookEntry(
      { problemSlug: "two-sum", language: "javascript", code: "v2", outcome: "manual" },
      "user-a"
    );
    if (!r1.ok || !r2.ok) throw new Error("expected ok");

    togglePreferredNotebookEntry("two-sum", r1.entry.id, "user-a");
    let entries = listNotebookEntries("two-sum", "user-a");
    expect(entries.find((e) => e.id === r1.entry.id)?.isPreferred).toBe(true);
    expect(entries.find((e) => e.id === r2.entry.id)?.isPreferred).toBe(false);

    togglePreferredNotebookEntry("two-sum", r2.entry.id, "user-a");
    entries = listNotebookEntries("two-sum", "user-a");
    expect(entries.find((e) => e.id === r1.entry.id)?.isPreferred).toBe(false);
    expect(entries.find((e) => e.id === r2.entry.id)?.isPreferred).toBe(true);

    deleteNotebookEntry("two-sum", r2.entry.id, "user-a");
    entries = listNotebookEntries("two-sum", "user-a");
    expect(entries).toHaveLength(1);
    expect(entries[0]?.id).toBe(r1.entry.id);
  });

  it("produces deterministic line-by-line diffs", () => {
    const rows = diffCodeVersions("const a = 1;\nreturn a;", "const a = 2;\nreturn a;\n// end");
    expect(rows.some((r) => r.kind === "removed" && r.text === "const a = 1;")).toBe(true);
    expect(rows.some((r) => r.kind === "added" && r.text === "const a = 2;")).toBe(true);
    expect(rows.some((r) => r.kind === "same" && r.text === "return a;")).toBe(true);
    expect(rows.some((r) => r.kind === "added" && r.text === "// end")).toBe(true);
  });
});
