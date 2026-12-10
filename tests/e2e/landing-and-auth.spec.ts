import { expect, test } from "@playwright/test";

test.describe("FetchFlow Public Pages & Auth Guards", () => {
  test("landing page renders hero, interactive sandbox, and pricing", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Interactive Portal Sandbox/i)).toBeVisible();
    await expect(page.getByText(/Starter/i).first()).toBeVisible();
  });

  test("unauthenticated access to /dashboard redirects to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("health endpoint responds with JSON", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(data).toHaveProperty("status", "ok");
  });
});