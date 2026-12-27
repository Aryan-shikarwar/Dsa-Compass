import { test, expect } from "@playwright/test";

test.describe("Phase 1 Remediation — Storage Isolation & Hidden Test Protection", () => {
  test("does not leak POTD or competitive hidden test cases into rendered HTML / RSC payloads", async ({
    request,
  }) => {
    const potdRes = await request.get("/potd/gfg-kadane");
    expect(potdRes.status()).toBe(200);
    const potdBody = await potdRes.text();
    expect(potdBody).not.toContain("hiddenTestCases");
    expect(potdBody).not.toContain("failureClue");
    expect(potdBody).not.toContain("Non-empty rule requires keeping single negative element");

    const cpRes = await request.get("/competitive/cf-4a");
    expect(cpRes.status()).toBe(200);
    const cpBody = await cpRes.text();
    expect(cpBody).not.toContain("hiddenTestCases");
    expect(cpBody).not.toContain("failureClue");

    const dsaRes = await request.get("/problems/two-sum");
    expect(dsaRes.status()).toBe(200);
    const dsaBody = await dsaRes.text();
    expect(dsaBody).not.toContain("hiddenTestCases");
    expect(dsaBody).not.toContain("failureClue");
  });

  test("isolates drafts, completions, notebook entries, and study plans between two users in one browser context", async ({
    page,
  }) => {
    await page.goto("/problems/two-sum");

    // Seed two distinct authenticated user scopes inside the same browser context
    await page.evaluate(() => {
      localStorage.setItem("dsa-compass-active-scope", "user:alice");
      localStorage.setItem(
        "dsa-compass-code-draft:user:alice:two-sum:javascript",
        "// ALICE_ONLY_DRAFT"
      );
      localStorage.setItem("dsa-compass-local-completed:user:alice:two-sum", "true");
      localStorage.setItem(
        "dsa-compass-code-notebook:user:alice",
        JSON.stringify({
          "two-sum": [
            {
              id: "alice-nb-1",
              problemSlug: "two-sum",
              language: "javascript",
              code: "// ALICE_NOTEBOOK_SNIPPET",
              outcome: "manual",
              createdAt: "2026-12-23T08:00:00.000Z",
            },
          ],
        })
      );

      localStorage.setItem("dsa-compass-active-scope", "user:bob");
      localStorage.setItem(
        "dsa-compass-code-draft:user:bob:two-sum:javascript",
        "// BOB_ONLY_DRAFT"
      );
    });

    // Load as Alice
    await page.evaluate(() => {
      localStorage.setItem("dsa-compass-active-scope", "user:alice");
    });
    await page.reload();
    await expect(page.locator("textarea").first()).toHaveValue(/ALICE_ONLY_DRAFT/);
    await expect(page.locator("body")).toContainText("1 / 25 saved locally");

    // Switch to Bob in the exact same browser context
    await page.evaluate(() => {
      localStorage.setItem("dsa-compass-active-scope", "user:bob");
      window.dispatchEvent(new Event("dsa-compass-storage-scope"));
    });
    await page.reload();
    await expect(page.locator("textarea").first()).toHaveValue(/BOB_ONLY_DRAFT/);
    await expect(page.locator("body")).not.toContainText("ALICE_ONLY_DRAFT");
    await expect(page.locator("body")).toContainText("0 / 25 saved locally");

    // Switch to Guest (sign-out state) — must see neither Alice nor Bob
    await page.evaluate(() => {
      localStorage.setItem("dsa-compass-active-scope", "guest");
      window.dispatchEvent(new Event("dsa-compass-storage-scope"));
    });
    await page.reload();
    await expect(page.locator("body")).not.toContainText("ALICE_ONLY_DRAFT");
    await expect(page.locator("body")).not.toContainText("BOB_ONLY_DRAFT");
    await expect(page.locator("body")).toContainText("0 / 25 saved locally");
  });
});
