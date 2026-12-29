import { test, expect } from "@playwright/test";

test("login page renders the XP welcome screen", async ({ page }) => {
  test.setTimeout(15_000);
  await page.goto("/");
  await expect(page.getByText("To begin, click your user name")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: "Administrator" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Guest" })).toBeVisible();
});

test("user login page exposes registration link", async ({ page }) => {
  await page.goto("/user");
  await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
});
