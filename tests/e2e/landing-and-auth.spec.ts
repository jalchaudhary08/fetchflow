import { expect, test } from "@playwright/test";

test.describe("FetchFlow Public Pages & Auth Guards", () => {
  test("landing page renders the product overview and target audiences", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /From first request to final approval/i })).toBeVisible();
    await expect(page.getByText(/Chartered accountants/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Create your workspace/i }).first()).toBeVisible();
  });

  test("all public product and legal pages render", async ({ page }) => {
    for (const [path, heading] of [
      ["/features", /Everything around a document request/i],
      ["/how-it-works", /A clear path from request to approval/i],
      ["/pricing", /A plan for every workflow/i],
      ["/privacy", /Privacy Policy/i],
      ["/terms", /Terms of Service/i],
      ["/refunds", /Refund & Cancellation Policy/i],
      ["/contact", /Contact FetchFlow/i],
    ] as const) {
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
