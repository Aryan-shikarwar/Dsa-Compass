import { test, expect } from "@playwright/test";

test.describe("Premium Platform Features", () => {
  test("BranchedMenu Insights section expands and navigates to Learning Insights", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const sidebar = page.locator('aside[aria-label="Workspace sidebar"]');
    const insightsBtn = sidebar.getByRole("button", { name: /Insights/i });
    await expect(insightsBtn).toBeVisible();
    await insightsBtn.click();

    await expect(sidebar.getByRole("link", { name: "Learning Insights" })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Study Planner" })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Progress" })).toBeVisible();

    await sidebar.getByRole("link", { name: "Learning Insights" }).click();
    await expect(page).toHaveURL(/\/insights/);
    await expect(
      page.getByRole("heading", { name: "Insights & Weak Topic Detection", level: 1 })
    ).toBeVisible();
  });

  test("ThemeToggle cycles theme and persists across reload", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const html = page.locator("html");
    const themeBtn = page.locator('header button[aria-label^="Theme:"]').first();
    await expect(themeBtn).toBeVisible();

    // Default system -> click -> light -> click -> dark
    await themeBtn.click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await themeBtn.click();
    await expect(html).toHaveAttribute("data-theme", "dark");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "dark");
  });

  test("Insights page renders heatmap, weak topics, and export controls without overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const res = await page.goto("/insights");
    expect(res?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: "Insights & Weak Topic Detection", level: 1 })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Export JSON/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Export CSV/i })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });

  test("Study Planner generates a schedule and persists completed tasks", async ({ page }) => {
    await page.goto("/planner");
    await expect(
      page.getByRole("heading", { name: "Personal Study Planner", level: 1 })
    ).toBeVisible();

    await page.getByRole("button", { name: /Generate Study Plan/i }).click();
    await expect(page.getByText(/0 \/ \d+ tasks completed/i)).toBeVisible();

    // Toggle first task button inside the schedule board
    const firstTaskBtn = page.locator("div.flex.flex-col.gap-2 button").first();
    await expect(firstTaskBtn).toBeVisible();
    await firstTaskBtn.click();
    await expect(page.getByText(/1 \/ \d+ tasks completed/i)).toBeVisible();

    await page.reload();
    await expect(page.getByText(/1 \/ \d+ tasks completed/i)).toBeVisible();
  });

  test("Timed Mock Interview starts countdown and finishes into review", async ({ page }) => {
    await page.goto("/interviews");
    await expect(
      page.getByRole("heading", { name: "Timed Mock Interview Mode", level: 1 })
    ).toBeVisible();

    await page.getByRole("button", { name: /Start Timed Session/i }).click();
    await expect(page.getByText(/\d{2}:\d{2}/)).toBeVisible();
    await page.getByRole("button", { name: /Finish & Review/i }).click();
    await expect(page.getByText(/Session Complete/i)).toBeVisible();
  });

  test("Code Notebook renders on problem workspace page", async ({ page }) => {
    await page.goto("/problems/two-sum");
    await expect(page.getByText(/Code Notebook/i).first()).toBeVisible();
  });
});
