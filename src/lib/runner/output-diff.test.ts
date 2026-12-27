import { describe, it, expect } from "vitest";
import { diffOutputStrings } from "./output-diff";
import { CLIENT_PROBLEM_TESTCASES } from "@/lib/data/problem-testcases";
import { SERVER_PROBLEM_TESTCASES } from "@/lib/data/problem-testcases-server";
import { SEED_CORE_PROBLEMS } from "@/lib/data/seed-catalog";
import { __runServerReferenceSuiteForTests } from "./sandbox";

describe("diffOutputStrings", () => {
  it("highlights the replaced digit when expected is 525 and actual is 625", () => {
    const res = diffOutputStrings("525", "625");
    expect(res.actualSegments).toEqual([
      { text: "6", kind: "wrong" },
      { text: "25", kind: "match" },
    ]);
    expect(res.expectedSegments).toEqual([
      { text: "5", kind: "missing" },
      { text: "25", kind: "match" },
    ]);
    expect(res.wrongCount).toBe(1);
    expect(res.missingCount).toBe(1);
  });

  it("highlights an extra inserted digit cleanly", () => {
    const res = diffOutputStrings("525", "5625");
    expect(res.actualSegments).toEqual([
      { text: "5", kind: "match" },
      { text: "6", kind: "wrong" },
      { text: "25", kind: "match" },
    ]);
    expect(res.expectedSegments).toEqual([{ text: "525", kind: "match" }]);
    expect(res.wrongCount).toBe(1);
    expect(res.missingCount).toBe(0);
  });

  it("marks missing characters in expected output", () => {
    const res = diffOutputStrings("525", "55");
    expect(res.expectedSegments).toEqual([
      { text: "5", kind: "match" },
      { text: "2", kind: "missing" },
      { text: "5", kind: "match" },
    ]);
    expect(res.actualSegments).toEqual([{ text: "55", kind: "match" }]);
    expect(res.missingCount).toBe(1);
  });

  it("highlights mismatched elements inside JSON array output", () => {
    const res = diffOutputStrings("[0,1]", "[0,2]");
    expect(res.actualSegments.some((s) => s.kind === "wrong" && s.text === "2")).toBe(true);
    expect(res.expectedSegments.some((s) => s.kind === "missing" && s.text === "1")).toBe(true);
  });

  it("returns only match segments when outputs are identical", () => {
    const res = diffOutputStrings("525", "525");
    expect(res.wrongCount).toBe(0);
    expect(res.missingCount).toBe(0);
    expect(res.actualSegments).toEqual([{ text: "525", kind: "match" }]);
  });
});

describe("Canonical Problem Test Suite Coverage & Uniqueness", () => {
  it("keeps 3–4 visible cases, at least 6 hidden cases, and 100% unique args on server; zero hidden cases on client", () => {
    expect(SEED_CORE_PROBLEMS.length).toBe(50);
    for (const prob of SEED_CORE_PROBLEMS) {
      const clientCfg = CLIENT_PROBLEM_TESTCASES[prob.slug];
      expect(clientCfg, `Missing client config for ${prob.slug}`).toBeDefined();
      expect(clientCfg!.hiddenTestCases, `Client bundle leaked hidden cases for ${prob.slug}`).toEqual([]);

      const cfg = SERVER_PROBLEM_TESTCASES[prob.slug];
      expect(cfg, `Missing server config for ${prob.slug}`).toBeDefined();
      expect(cfg!.visibleTestCases.length, `${prob.slug} visible count`).toBeGreaterThanOrEqual(3);
      expect(cfg!.visibleTestCases.length, `${prob.slug} visible count`).toBeLessThanOrEqual(4);
      expect(cfg!.hiddenTestCases.length, `${prob.slug} hidden count`).toBeGreaterThanOrEqual(6);

      const seen = new Set<string>();
      for (const tc of [...cfg!.visibleTestCases, ...cfg!.hiddenTestCases]) {
        const sig = JSON.stringify(tc.args);
        expect(seen.has(sig), `Duplicate test case args in ${prob.slug}: ${sig}`).toBe(false);
        seen.add(sig);
      }
    }
  });

  it("returns inputDisplay, expectedDisplay, and actualDisplay for failing hidden tests", () => {
    const cfg = SERVER_PROBLEM_TESTCASES["two-sum"]!;
    const res = __runServerReferenceSuiteForTests(
      `function twoSum(nums, target) { return [0, 1]; }`,
      cfg
    );
    const failedHidden = res.hiddenResults.find((r) => !r.passed);
    expect(failedHidden).toBeDefined();
    expect(failedHidden!.inputDisplay).toBeTruthy();
    expect(failedHidden!.expectedDisplay).toBeTruthy();
    expect(failedHidden!.actualDisplay).toBe("[0,1]");

    const passedHidden = res.hiddenResults.find((r) => r.passed);
    if (passedHidden) {
      expect(passedHidden.inputDisplay).toBeUndefined();
      expect(passedHidden.actualDisplay).toBeUndefined();
    }
  });
});
