import { expect, test } from "@playwright/test";

test("login screen shows mock login buttons", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByText("Mock User で入る")).toBeVisible();
  await expect(page.getByText("Mock Admin で入る")).toBeVisible();
});
