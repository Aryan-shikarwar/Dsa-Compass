import { test, expect } from "@playwright/test";

test.describe("Code Runner & Competitive Arena Repairs", () => {
  test("removes clean-compile checkbox, disables unavailable languages, and shows Private Judge notice", async ({
    page,
  }) => {
    await page.goto("/problems/two-sum");

    // Clean-compile bypass checkbox must NOT exist
    await expect(
      page.getByText(/Mark completed on clean compile/i)
    ).toHaveCount(0);

    // Honest private judge notice replaces empty "(0)" suite
    await expect(page.getByText(/Private Judge Evaluation/i)).toBeVisible();
    await expect(page.getByText(/Hidden Edge-Case Suite \(0\)/i)).toHaveCount(0);

    // Only JS, TS, Python 3 enabled in dropdown; C++ / Java disabled
    await page.getByRole("button", { name: "Select programming language" }).click();
    const listbox = page.getByRole("listbox", { name: "Available programming languages" });
    await expect(listbox.getByRole("option", { name: /JavaScript/i })).toBeEnabled();
    await expect(listbox.getByRole("option", { name: /TypeScript/i })).toBeEnabled();
    await expect(listbox.getByRole("option", { name: /Python 3/i })).toBeEnabled();
    await expect(listbox.getByRole("option", { name: /C\+\+17/i })).toBeDisabled();
    await expect(listbox.getByRole("option", { name: /Java 17/i })).toBeDisabled();
  });

  test("competitive workspace shows official CF rating, Practice Tier, Arena XP, timer, and reflection", async ({
    page,
  }) => {
    // Verified official CF 1200 problem (previously mislabelled 1300)
    await page.goto("/competitive/cf-489b");
    await expect(page.getByText("CF 1200").first()).toBeVisible();
    await expect(page.getByText("Practice Tier 6 / 7")).toBeVisible();
    await expect(page.getByText("DSA Compass Arena XP")).toBeVisible();
    await expect(page.getByText("Contest Practice Timer")).toBeVisible();

    // Timer Start/Pause/Reset (scope to the timer card containing Contest Practice Timer + buttons)
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Reset", exact: true }).nth(1).click();
    await expect(page.getByText("00:00")).toBeVisible();

    // Post-solve reflection persists locally
    const noteBox = page.getByPlaceholder(/Key observation, complexity/i);
    await noteBox.fill("Sort both arrays and match with two pointers in O(n log n).");
    await page.getByRole("button", { name: "Save Note" }).click();
    await expect(page.getByText(/Reflection saved locally/i)).toBeVisible();

    // Unrated CSES task must NOT display fabricated CF rating
    await page.goto("/competitive/cses-1090");
    await expect(page.getByText("Not rated").first()).toBeVisible();
    await expect(page.getByText("Practice Tier 7 / 7")).toBeVisible();
  });
});
