import { test, expect } from "@playwright/test";

test.describe("DSA Compass Shell & Navigation", () => {
  test("renders the home page with correct title and header landmarks", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    // Title and main landmarks
    await expect(page).toHaveTitle(/DSA Compass/i);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();

    // Verify skip to main content accessibility link
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeAttached();
  });

  test("navigates across core application shell routes", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const sidebar = page.locator('aside[aria-label="Workspace sidebar"]');
    await expect(sidebar).toBeVisible();

    // Navigate to Roadmaps (/sheets)
    await sidebar.getByRole("link", { name: /Roadmaps/i }).click();
    await expect(page).toHaveURL(/\/sheets/);
    await expect(page.getByRole("heading", { name: "Curated DSA Sheets", level: 1 })).toBeVisible();

    // Navigate to Problem Catalogue (/problems)
    await sidebar.getByRole("link", { name: /Problem Catalogue/i }).click();
    await expect(page).toHaveURL(/\/problems/);
    await expect(
      page.getByRole("heading", { name: "Canonical Problem Catalog", level: 1 })
    ).toBeVisible();

    // Navigate to Revision
    await sidebar.getByRole("link", { name: /^Revision$/i }).click();
    await expect(page).toHaveURL(/\/revision/);
    await expect(
      page.getByRole("heading", { name: "Spaced Repetition & Revision", level: 1 })
    ).toBeVisible();

    // Expand Insights section & navigate to Progress
    await sidebar.getByRole("button", { name: /Insights/i }).click();
    await sidebar.getByRole("link", { name: /^Progress$/i }).click();
    await expect(page).toHaveURL(/\/progress/);
    await expect(
      page.getByRole("heading", { name: "Topic Mastery & Progress", level: 1 })
    ).toBeVisible();
  });

  test("supports mobile navigation drawer at 375px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    // Check that desktop nav is hidden and hamburger button is visible
    const menuButton = page.locator('button[aria-label="Open navigation menu"]');
    await expect(menuButton).toBeVisible();

    // Open mobile menu
    await menuButton.click();
    await expect(page.locator("#mobile-navigation")).toBeVisible();

    // Navigate to Roadmaps from mobile drawer
    await page.locator('#mobile-navigation a:has-text("Roadmaps")').click();
    await expect(page).toHaveURL(/\/sheets/);
  });

  test("renders accessible authentication screens and form controls", async ({ page }) => {
    // Test Sign In view
    await page.goto("/login");
    await expect(page).toHaveTitle(/Sign In — DSA Compass/i);
    await expect(
      page.getByRole("heading", { name: "Sign In to DSA Compass", level: 2 })
    ).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();

    // Test Sign Up view
    await page.goto("/signup");
    await expect(page).toHaveTitle(/Create Account — DSA Compass/i);
    await expect(
      page.getByRole("heading", { name: "Create Your DSA Compass Account", level: 2 })
    ).toBeVisible();
    await expect(page.getByLabel("Username")).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
  });

  test("renders student dashboard workspace", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveTitle(/Student Dashboard/i);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Welcome back/i);
  });

  test("renders sheet detail page with ordered problems and filters", async ({ page }) => {
    await page.goto("/sheets/blind-75");
    await expect(page).toHaveTitle(/Blind 75 Essentials — DSA Compass/i);
    await expect(
      page.getByRole("heading", { name: "Blind 75 Essentials", level: 1 })
    ).toBeVisible();

    // Verify completion progress banner and problem table
    await expect(page.getByText(/Curated Roadmap Progress/i)).toBeVisible();
    await expect(page.locator("table")).toBeVisible();
    await expect(page.getByText("Two Sum")).toBeVisible();

    // Test in-sheet search filter
    const searchInput = page.locator("#sheet-problem-search");
    await searchInput.fill("Two Sum");
    await expect(page.getByText("Two Sum")).toBeVisible();
  });

  test("renders canonical problem detail with multi-sheet memberships and solver", async ({
    page,
  }) => {
    await page.goto("/problems/two-sum");
    await expect(page).toHaveTitle(/Two Sum \(EASY\) — DSA Compass/i);
    await expect(page.getByRole("heading", { name: "Two Sum", level: 1 })).toBeVisible();

    // Verify multi-sheet membership card
    await expect(page.getByText(/Included in \d+ Curated Roadmaps/i)).toBeVisible();

    // Verify solver controls
    await expect(page.getByText(/Solve Status/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Bookmark/i })).toBeVisible();
    await expect(page.getByText(/Algorithmic Confidence/i)).toBeVisible();
    await expect(page.getByText(/Spaced Revision Queue/i)).toBeVisible();

    // Verify external practice link
    await expect(page.getByRole("link", { name: /Practice on LeetCode/i })).toBeVisible();
  });
});
