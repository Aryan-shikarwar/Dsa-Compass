import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { COMPETITIVE_GUIDES } from "./competitive-guides";
import { EXTRA_POTD_PROBLEMS } from "./potd-extras";
import { getProblemRunnerConfig } from "./problem-testcases";
import { getServerProblemRunnerConfig } from "./problem-testcases-server";
import { COMPETITIVE_HIDDEN_TESTCASES } from "./competitive-hidden-testcases-server";
import { POTD_HIDDEN_TESTCASES } from "./potd-hidden-testcases-server";
import { SEED_CORE_PROBLEMS } from "./seed-catalog";

describe("Hidden Test Case Client Isolation", () => {
  it("strips hiddenTestCases and failureClue from all client-importable CP and POTD guide files", () => {
    const clientDataFiles = [
      "src/lib/data/competitive-guides-tier1-3.ts",
      "src/lib/data/competitive-guides-tier4-5.ts",
      "src/lib/data/competitive-guides-tier6-7.ts",
      "src/lib/data/potd-extras.ts",
      "src/lib/data/problem-testcases-visible-part1.ts",
      "src/lib/data/problem-testcases-visible-part2.ts",
    ];

    for (const relPath of clientDataFiles) {
      const content = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
      expect(content, `${relPath} must not contain hiddenTestCases`).not.toContain(
        "hiddenTestCases"
      );
      expect(content, `${relPath} must not contain failureClue`).not.toContain("failureClue");
    }
  });

  it("ensures runtime client runner objects never expose hidden cases for canonical, CP, or POTD problems", () => {
    for (const p of SEED_CORE_PROBLEMS) {
      const client = getProblemRunnerConfig(p.slug);
      expect(client?.hiddenTestCases ?? []).toEqual([]);
      const server = getServerProblemRunnerConfig(p.slug);
      expect(server?.hiddenTestCases.length).toBeGreaterThanOrEqual(6);
    }

    for (const [id, spec] of Object.entries(COMPETITIVE_GUIDES)) {
      expect(spec.runner.hiddenTestCases).toBeUndefined();
      expect(getProblemRunnerConfig(id)?.hiddenTestCases).toEqual([]);
      expect(COMPETITIVE_HIDDEN_TESTCASES[id]?.length).toBeGreaterThanOrEqual(3);
      expect(getServerProblemRunnerConfig(id)?.hiddenTestCases.length).toBeGreaterThanOrEqual(3);
    }

    for (const potd of EXTRA_POTD_PROBLEMS) {
      expect(potd.guideSpec.runner.hiddenTestCases).toBeUndefined();
      expect(getProblemRunnerConfig(potd.id)?.hiddenTestCases).toEqual([]);
      expect(POTD_HIDDEN_TESTCASES[potd.id]?.length).toBeGreaterThanOrEqual(3);
      expect(getServerProblemRunnerConfig(potd.id)?.hiddenTestCases.length).toBeGreaterThanOrEqual(
        3
      );
    }
  });

  it("ensures PotdProblemClient source only accepts a minimal DTO without guideSpec/runner", () => {
    const clientSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/potd/potd-problem-client.tsx"),
      "utf8"
    );
    expect(clientSrc).not.toContain("ExtraPotdProblemSpec");
    expect(clientSrc).not.toContain("guideSpec");
    expect(clientSrc).not.toContain("hiddenTestCases");
  });

  it("ensures potd-catalog.ts imports only visible test suites and never server hidden suites", () => {
    const potdCatalogSrc = fs.readFileSync(
      path.join(process.cwd(), "src/lib/data/potd-catalog.ts"),
      "utf8"
    );
    expect(potdCatalogSrc).not.toContain("problem-testcases-part1");
    expect(potdCatalogSrc).not.toContain("problem-testcases-part2");
    expect(potdCatalogSrc).toContain("problem-testcases-visible-part1");
    expect(potdCatalogSrc).toContain("problem-testcases-visible-part2");
  });

  it("scans generated .next/static/chunks for hidden test leakage when built", () => {
    const chunksDir = path.join(process.cwd(), ".next/static/chunks");
    if (!fs.existsSync(chunksDir)) return;

    const files = fs.readdirSync(chunksDir).filter((f) => f.endsWith(".js"));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const content = fs.readFileSync(path.join(chunksDir, file), "utf8");
      expect(content, `Populated hiddenTestCases array leaked in ${file}`).not.toContain(
        "hiddenTestCases:[{"
      );
      expect(content, `POTD hidden clue leaked in ${file}`).not.toContain(
        "Non-empty rule requires keeping single negative element"
      );
      expect(content, `Canonical hidden clue leaked in ${file}`).not.toContain(
        "Handle negative interval coordinates"
      );
    }
  });
});
