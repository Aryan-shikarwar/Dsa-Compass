import { test, expect } from "@playwright/test";

const viewports = [
  { name: "Small Mobile", width: 360, height: 740 },
  { name: "Mobile", width: 390, height: 844 },
  { name: "Tablet", width: 768, height: 1024 },
  { name: "Laptop", width: 1024, height: 768 },
  { name: "Desktop", width: 1280, height: 800 },
  { name: "Wide Desktop", width: 1440, height: 900 },
];

for (const vp of viewports) {
  test.describe(`Responsive Viewport: ${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("has zero horizontal overflow on Home page", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });

    test("has zero horizontal overflow on Problems page", async ({ page }) => {
      await page.goto("/problems");
      await page.waitForLoadState("networkidle");

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });

    test("has zero horizontal overflow on Sheets page", async ({ page }) => {
      await page.goto("/sheets");
      await page.waitForLoadState("networkidle");

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });

    test("has zero horizontal overflow on Sheet Detail page", async ({ page }) => {
      await page.goto("/sheets/blind-75");
      await page.waitForLoadState("networkidle");

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });

    test("has zero horizontal overflow on Problem Detail page", async ({ page }) => {
      await page.goto("/problems/two-sum");
      await page.waitForLoadState("networkidle");

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });
  });
}
