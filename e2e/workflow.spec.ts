import { test, expect } from "@playwright/test";

test.describe("Milestone 5: Student Learning Workflow & Persistence UI Verification", () => {
  test("completes interactive problem solving workflow, bookmarking, notes, and revision UI", async ({
    page,
  }) => {
    // 1. User navigates to curated sheet
    await page.goto("/sheets/blind-75");
    await expect(page).toHaveTitle(/Blind 75 Essentials — DSA Compass/i);
    await expect(
      page.getByRole("heading", { name: "Blind 75 Essentials", level: 1 })
    ).toBeVisible();

    // 2. User selects canonical problem Two Sum from sheet table
    const twoSumLink = page.getByRole("link", { name: "Two Sum", exact: false }).first();
    await expect(twoSumLink).toBeVisible();
    await twoSumLink.click();

    // 3. User lands on problem detail page with sheet context in URL
    await expect(page).toHaveURL(/\/problems\/two-sum/);
    await expect(page.getByRole("heading", { name: "Two Sum", level: 1 })).toBeVisible();

    // Verify multi-sheet membership indicator
    await expect(page.getByText(/Included in \d+ Curated Roadmaps/i)).toBeVisible();

    // 4. User marks problem as Solved Independently
    const solvedBtn = page.getByRole("button", { name: /Solved Independently/i });
    await expect(solvedBtn).toBeVisible();
    await solvedBtn.click();

    // 5. User bookmarks problem
    const bookmarkBtn = page.getByRole("button", { name: /Bookmark/i });
    await expect(bookmarkBtn).toBeVisible();
    await bookmarkBtn.click();

    // 6. User rates algorithmic confidence (button rating 4 out of 5)
    const confidenceRatingBtn = page.getByRole("button", { name: /Rate confidence 4 out of 5/i });
    await expect(confidenceRatingBtn).toBeVisible();
    await confidenceRatingBtn.click();

    // 7. User adds personal study notes
    const notesInput = page.getByLabel("Personal study notes for this problem");
    await expect(notesInput).toBeVisible();
    await notesInput.fill("E2E Test Note: Hash map complement lookup in O(N) time and O(N) space.");
    const saveNotesBtn = page.getByRole("button", { name: "Save Notes" });
    await expect(saveNotesBtn).toBeVisible();
    await saveNotesBtn.click();

    // 8. User schedules a revision interval
    const scheduleBtn = page.getByRole("button", { name: "7 Days" });
    await expect(scheduleBtn).toBeVisible();
    await scheduleBtn.click();

    // 9. User navigates to Dashboard
    await page.goto("/dashboard");
    await expect(page).toHaveTitle(/Student Dashboard/i);
    await expect(page.getByRole("heading", { name: /Welcome back/i, level: 1 })).toBeVisible();

    // Verify key metric cards are rendered
    await expect(page.getByText("Total Solved")).toBeVisible();
    await expect(page.getByText("In Progress")).toBeVisible();
    await expect(page.getByText("Bookmarked")).toBeVisible();
    await expect(page.getByText("Revision Due")).toBeVisible();

    // Verify Resume Preparation and Curated Practice Sheets sections are present
    await expect(page.getByRole("heading", { name: "Resume Preparation", level: 2 })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Curated Practice Sheets", level: 2 })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Daily Revision Schedule", level: 2 })
    ).toBeVisible();

    // 10. User visits Spaced Repetition page
    await page.goto("/revision");
    await expect(page).toHaveTitle(/Spaced Repetition & Revision/i);
    await expect(
      page.getByRole("heading", { name: "Spaced Repetition & Revision", level: 1 })
    ).toBeVisible();
    await expect(page.getByText("Stage 1")).toBeVisible();
    await expect(page.getByText("24 Hours")).toBeVisible();

    // 11. User visits Topic Mastery analytics page
    await page.goto("/progress");
    await expect(page).toHaveTitle(/Topic Mastery & Progress/i);
    await expect(
      page.getByRole("heading", { name: "Topic Mastery & Progress", level: 1 })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Algorithmic Taxonomy Breakdown", level: 2 })
    ).toBeVisible();
  });
});
