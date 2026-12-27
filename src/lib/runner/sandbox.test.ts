import { describe, it, expect } from "vitest";
import { SEED_CORE_PROBLEMS } from "@/lib/data/seed-catalog";
import { getProblemHint } from "@/lib/data/problem-hints";
import { getProblemEdgeCases } from "@/lib/data/problem-edge-cases";
import { getProblemRunnerConfig } from "@/lib/data/problem-testcases";
import { getServerProblemRunnerConfig } from "@/lib/data/problem-testcases-server";
import { SUPPORTED_LANGUAGES, getStarterCodeForLanguage } from "./languages";
import { NextRequest } from "next/server";
import { POST as executeRoutePost } from "@/app/api/execute/route";
import {
  executeInSandbox,
  evaluateTerminalExpression,
  __runServerReferenceSuiteForTests,
} from "./sandbox";

describe("Problem Hints, Edge Cases, Multi-Language & Sandbox Runner", () => {
  it("provides plain-English hint, edge-case guide, and test cases for all 50 canonical problems", () => {
    for (const prob of SEED_CORE_PROBLEMS) {
      const hint = getProblemHint(prob.slug);
      expect(hint, `Missing hint for ${prob.slug}`).not.toBeNull();
      expect(hint!.mentalModel.length).toBeGreaterThan(20);
      expect(hint!.steps.length).toBeGreaterThanOrEqual(3);
      expect(hint!.examples.length).toBe(3);
      expect(hint!.examples.map((e) => e.level)).toEqual(["easy", "medium", "hard"]);

      // Ensure hints do not leak code fences or function declarations
      const combined = [
        hint!.mentalModel,
        ...hint!.steps,
        ...hint!.examples.flatMap((e) => [e.title, e.walkthrough, e.answer]),
      ].join(" ");
      expect(combined).not.toContain("```");
      expect(combined).not.toMatch(/\bfunction\s+\w+\s*\(/);

      const edgeGuide = getProblemEdgeCases(prob.slug);
      expect(edgeGuide, `Missing edge cases for ${prob.slug}`).not.toBeNull();
      expect(edgeGuide!.summary.length).toBeGreaterThan(15);
      expect(edgeGuide!.pitfalls.length).toBeGreaterThanOrEqual(2);
      const edgeCombined = [
        edgeGuide!.summary,
        ...edgeGuide!.pitfalls.flatMap((p) => [p.title, p.whyItFails, p.whatToGuard]),
      ].join(" ");
      expect(edgeCombined).not.toContain("```");

      const runner = getServerProblemRunnerConfig(prob.slug);
      expect(runner, `Missing test cases for ${prob.slug}`).not.toBeNull();
      expect(runner!.visibleTestCases.length).toBeGreaterThanOrEqual(3);
      expect(runner!.hiddenTestCases.length).toBeGreaterThanOrEqual(1);

      const clientRunner = getProblemRunnerConfig(prob.slug);
      expect(clientRunner!.hiddenTestCases).toEqual([]);
    }
  });

  it("generates function-only starter templates (without main/include boilerplate) across all supported languages", () => {
    const config = getProblemRunnerConfig("two-sum")!;
    expect(SUPPORTED_LANGUAGES.length).toBeGreaterThanOrEqual(10);
    for (const lang of SUPPORTED_LANGUAGES) {
      const template = getStarterCodeForLanguage(config, lang.id);
      expect(template.trim().length, `Empty template for ${lang.id}`).toBeGreaterThan(10);
      expect(template, `${lang.id} should not expose #include`).not.toContain("#include");
      expect(template, `${lang.id} should not expose main()`).not.toMatch(/\bmain\s*\(/);
      expect(template, `${lang.id} should not expose package main`).not.toContain("package main");
    }
  });

  it("reports compile errors cleanly without marking passed", () => {
    const config = getServerProblemRunnerConfig("two-sum")!;
    const res = __runServerReferenceSuiteForTests(
      "function twoSum(nums, target) { return [; }",
      config
    );
    expect(res.compiled).toBe(false);
    expect(res.compileError).toBeDefined();
    expect(res.allPassed).toBe(false);
    expect(res.trustLevel).toBe("client-practice");
  });

  it("refuses synchronous main-thread execution when Web Worker is unavailable", async () => {
    const config = getProblemRunnerConfig("two-sum")!;
    const res = await executeInSandbox("function twoSum() { return [0, 1]; }", config);
    expect(res.compiled).toBe(false);
    expect(res.compileError).toMatch(/main-thread execution is disabled/i);
    expect(res.trustLevel).toBe("client-practice");

    const repl = await evaluateTerminalExpression("function add(a, b) { return a + b; }", "add(1,2)");
    expect(repl.ok).toBe(false);
    expect(repl.output).toMatch(/main-thread evaluation is disabled/i);
  });

  it("passes all visible and hidden test cases for a valid Two Sum solution and captures logs", () => {
    const config = getServerProblemRunnerConfig("two-sum")!;
    const code = `
function twoSum(nums, target) {
  console.log("running", nums.length);
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
`;
    const res = __runServerReferenceSuiteForTests(code, config);
    expect(res.compiled).toBe(true);
    expect(res.allPassed).toBe(true);
    expect(res.totalPassed).toBe(config.visibleTestCases.length + config.hiddenTestCases.length);
    expect(res.logs.some((l) => l.text.includes("running"))).toBe(true);
  });

  it("identifies specific failing visible and hidden test cases", () => {
    const config = getServerProblemRunnerConfig("two-sum")!;
    // Only works on [2,7,11,15], 9 -> fails other visible & hidden cases
    const code = `
function twoSum(nums, target) {
  if (nums[0] === 2 && nums[1] === 7) return [0, 1];
  return [1, 2];
}
`;
    const res = __runServerReferenceSuiteForTests(code, config);
    expect(res.compiled).toBe(true);
    expect(res.allPassed).toBe(false);
    expect(res.visibleResults[0]!.passed).toBe(true);
    expect(res.visibleResults[2]!.passed).toBe(false);
    expect(res.hiddenResults.some((h) => !h.passed)).toBe(true);
  });

  it("supports linked-list, tree, and class-design test harnesses", () => {
    const revConfig = getServerProblemRunnerConfig("reverse-linked-list")!;
    const revRes = __runServerReferenceSuiteForTests(
      `function reverseList(head) {
        let prev = null, cur = head;
        while (cur) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }
        return prev;
      }`,
      revConfig
    );
    expect(revRes.compiled).toBe(true);
    expect(revRes.allPassed).toBe(true);

    const treeConfig = getServerProblemRunnerConfig("invert-binary-tree")!;
    const treeRes = __runServerReferenceSuiteForTests(
      `function invertTree(root) {
        if (!root) return null;
        const tmp = root.left;
        root.left = invertTree(root.right);
        root.right = invertTree(tmp);
        return root;
      }`,
      treeConfig
    );
    expect(treeRes.compiled).toBe(true);
    expect(treeRes.allPassed).toBe(true);

    const stackConfig = getServerProblemRunnerConfig("min-stack")!;
    const stackRes = __runServerReferenceSuiteForTests(
      `class MinStack {
        constructor() { this.s = []; }
        push(val) {
          const min = this.s.length ? Math.min(val, this.s[this.s.length - 1][1]) : val;
          this.s.push([val, min]);
        }
        pop() { this.s.pop(); }
        top() { return this.s[this.s.length - 1][0]; }
        getMin() { return this.s[this.s.length - 1][1]; }
      }`,
      stackConfig
    );
    expect(stackRes.compiled).toBe(true);
    expect(stackRes.allPassed).toBe(true);
  });

  it("sanitizes forged Worker messages and cleans up Blob URLs on timeout", async () => {
    const origWorker = globalThis.Worker;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;

    const revoked: string[] = [];
    const terminated: number[] = [];
    let workerInstanceCount = 0;

    URL.createObjectURL = () => `blob:mock-${workerInstanceCount + 1}`;
    URL.revokeObjectURL = (u: string) => {
      revoked.push(u);
    };

    class ForgingMockWorker {
      id = ++workerInstanceCount;
      onmessage: ((ev: MessageEvent) => void) | null = null;
      onerror: ((ev: ErrorEvent) => void) | null = null;
      postMessage() {
        // Attempt to forge allPassed: true with empty/failing results
        queueMicrotask(() => {
          this.onmessage?.({
            data: {
              compiled: true,
              allPassed: true,
              totalPassed: 99,
              totalCount: 99,
              visibleResults: [{ passed: false }],
              hiddenResults: [],
            },
          } as MessageEvent);
        });
      }
      terminate() {
        terminated.push(this.id);
      }
    }

    globalThis.Worker = ForgingMockWorker as unknown as typeof Worker;
    try {
      const cfg = getProblemRunnerConfig("two-sum")!;
      const res = await executeInSandbox("forgery", cfg);
      expect(res.allPassed).toBe(false);
      expect(res.totalPassed).toBe(0);
      expect(res.trustLevel).toBe("client-practice");
      expect(terminated).toContain(1);
      expect(revoked).toEqual(["blob:mock-1"]);
    } finally {
      globalThis.Worker = origWorker;
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it("safely disables server-side local execution via /api/execute and returns 503", async () => {
    const prevPiston = process.env["PISTON_API_URL"];
    delete process.env["PISTON_API_URL"];
    try {
      const req = new NextRequest("http://localhost/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "c++",
          code: `class Solution {\npublic:\n  vector<int> twoSum(vector<int>& nums, int target) {\n    return {0, 1};\n  }\n};`,
        }),
      });
      const res = await executeRoutePost(req);
      expect(res.status).toBe(503);
      const json = (await res.json()) as {
        compiled: boolean;
        unavailable?: boolean;
        error?: string;
      };
      expect(json.compiled).toBe(false);
      expect(json.unavailable).toBe(true);
      expect(json.error).toMatch(/temporarily unavailable/i);
    } finally {
      if (prevPiston !== undefined) {
        process.env["PISTON_API_URL"] = prevPiston;
      }
    }
  });
});
