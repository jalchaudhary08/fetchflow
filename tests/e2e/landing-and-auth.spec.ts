import { expect, test } from "@playwright/test";

test.describe("FetchFlow Public Pages & Auth Guards", () => {
  test("landing page renders the current product overview and target audiences", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /One Portal Instead of Endless Threads/i })).toBeVisible();
    await expect(page.getByText(/Chartered Accountants/i)).toBeVisible();
  });


  test("public legal and contact pages render", async ({ page }) => {
    for (const [path, heading] of [
      ["/privacy", "Privacy Policy"],
      ["/terms", "Terms of Service"],
      ["/refunds", "Refund & Cancellation Policy"],
      ["/contact", "Contact FetchFlow"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: /send message/i })).toBeVisible();
  });

  test("unauthenticated access to /dashboard redirects to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("health endpoint responds with JSON", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(data).toHaveProperty("ok", true);
  });
});