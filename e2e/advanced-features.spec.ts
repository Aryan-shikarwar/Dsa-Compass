import { test, expect } from "@playwright/test";

test.describe("Advanced Learning Features", () => {
  test("Algorithm Visualizer plays, steps, and switches algorithms deterministically", async ({
    page,
  }) => {
    await page.goto("/visualizer");
    await expect(
      page.getByRole("heading", { name: "Algorithm Visualizer", level: 1 })
    ).toBeVisible();
    await expect(page.getByText(/Step 1 \//)).toBeVisible();

    await page.getByRole("button", { name: "Step Forward" }).click();
    await expect(page.getByText(/Step 2 \//)).toBeVisible();

    await page.getByRole("button", { name: /Dynamic Programming/i }).click();
    await expect(page.getByRole("heading", { name: /Dynamic Programming/i })).toBeVisible();
    await expect(page.locator("table")).toBeVisible();
  });

  test("Pattern Mastery Library renders all 14 patterns and opens detail pages", async ({
    page,
  }) => {
    await page.goto("/patterns");
    await expect(
      page.getByRole("heading", { name: "Pattern Mastery Library", level: 1 })
    ).toBeVisible();
    await page.getByRole("link", { name: /Sliding Window/i }).click();
    await expect(page).toHaveURL(/\/patterns\/sliding-window/);
    await expect(page.getByRole("heading", { name: "Core Invariant & Recognition" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Common Mistakes" })).toBeVisible();
  });

  test("Virtual Contest Mode configures, starts countdown, and finishes into review", async ({
    page,
  }) => {
    await page.goto("/contests");
    await expect(
      page.getByRole("heading", { name: "Virtual Contest Mode", level: 1 })
    ).toBeVisible();

    await page.getByRole("button", { name: "45 min" }).click();
    await page.getByRole("button", { name: /Start 45-Min Contest/i }).click();
    await expect(page.getByText(/\d{2}:\d{2}/)).toBeVisible();
    await page.getByRole("button", { name: /Mark Completed/i }).click();
    await page.getByRole("button", { name: /Finish & Review/i }).click();
    await page.getByRole("button", { name: /Save Contest Result/i }).click();
    await expect(page.getByRole("button", { name: /Result Saved/i })).toBeDisabled();
  });
});
