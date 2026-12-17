import { expect, test } from "@playwright/test";

test.describe("closet foundation shell", () => {
  test("home renders and locale switches to RTL", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("button", { name: /Get started|شروع کن/ })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Loading Closet…")).toHaveCount(0);

    const switcher = page.getByRole("button", { name: /فارسی|English/ });
    await switcher.click();

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "fa-IR");
    await expect(page).toHaveTitle("کمدمن");
    await page.reload();
    await expect(page).toHaveTitle("کمدمن");
    await expect(page.locator("meta[name=apple-mobile-web-app-title]")).toHaveAttribute(
      "content",
      "کمدمن",
    );
    await expect(page.locator("meta[name=description]")).toHaveAttribute("content", /کمدمن/);
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page).toHaveTitle(/Closet/);
  });

  test("guest mode can open shell routes", async ({ page }) => {
    await page.goto("/today", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: /Today|امروز/ })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).toHaveURL(/\/today/);
  });

  test("sign-in route is reachable", async ({ page }) => {
    await page.goto("/sign-in", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/sign-in/);
    await expect(page.getByText(/local demo|نسخهٔ آزمایشی/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
