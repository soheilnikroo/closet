import { randomUUID } from "node:crypto";
import { resolve, sep } from "node:path";

import { test, expect } from "@playwright/test";

test.skip(process.env["CLOSET_LIVE_E2E"] !== "1", "Needs the mock API");
test.describe("Installed PWA", () => {
  test.use({ serviceWorkers: "allow" });
  test("Persian name, cached wardrobe, clothing photos and offline reload", async ({
    page,
    context,
  }) => {
    const id = "mock:local-" + randomUUID();
    await page.addInitScript((profile) => {
      localStorage.setItem(
        "closet.demo.profiles.v1",
        JSON.stringify([{ id: profile, name: "Offline test" }]),
      );
      localStorage.setItem("closet.demo.active.v1", profile);
      localStorage.setItem("closet.locale", "fa-IR");
    }, id);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("کمدمن", { exact: true }).first()).toBeVisible();
    await expect(page.locator("link[rel=manifest]").first()).toHaveAttribute(
      "href",
      "/manifest-fa.webmanifest",
    );
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    const seed = await page.request.post("/v1/demo/seed", {
      headers: { Authorization: "Bearer " + id },
    });
    expect(seed.ok()).toBeTruthy();
    await page.goto("/closet");
    await expect(page.locator(".piece-grid button")).toHaveCount(12);
    await expect(page.locator(".piece-grid img").first()).toBeVisible();
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator(".piece-grid button")).toHaveCount(12);
    await page.locator(".piece-grid button").first().click();
    await expect(page.locator(".piece-photo img")).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator(".piece-photo img")
          .evaluate((img) => img instanceof HTMLImageElement && img.naturalWidth > 0),
      )
      .toBe(true);
    await context.setOffline(false);
    await page.keyboard.press("Escape");
    await page.reload();
    await expect(page.locator(".piece-grid button")).toHaveCount(12);
  });
});
test("Expo universal UI uses the real API for setup, editing, liking and outfits", async ({
  page,
}) => {
  test.skip(process.env["CLOSET_EXPO_E2E"] !== "1", "Run pnpm check:all");
  const dir = resolve("../native/dist-test");
  const screens = new Set(["/", "/closet", "/profile", "/saved", "/discover"]);
  await page.route(
    (url) =>
      screens.has(url.pathname) ||
      url.pathname.startsWith("/_expo/") ||
      url.pathname.startsWith("/assets/"),
    async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      const file = resolve(dir, screens.has(pathname) ? "index.html" : pathname.slice(1));
      if (!file.startsWith(dir + sep)) {
        await route.abort();
        return;
      }
      await route.fulfill({ path: file });
    },
  );
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  const tab = (name: string) => page.getByRole("tab", { name, exact: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await button("فارسی").click();
  await expect(page.getByLabel("نام نمایشی")).toBeVisible();
  await expect(page.getByText(/هر کسی که از این دستگاه/)).toBeVisible();
  await button("English").click();
  await button("Try a ready-made closet").click();
  await button("Why this works").click();
  await expect(button("Why this works")).toHaveAttribute("aria-expanded", "true");
  await button("Like").click();
  await expect(button("Why this works")).toHaveAttribute("aria-expanded", "false");
  await button("Open menu").click();
  await tab("Closet").click();
  await expect(page).toHaveURL(/\/closet$/);
  await page.goBack();
  await expect(button("Open menu")).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/closet$/);
  await button("Add clothing").click();
  await button("Add it myself").click();
  await button("Men’s").click();
  await button("One-pieces & sets").click();
  await expect(button("Tuxedo")).toBeVisible();
  await expect(button("Dress")).toHaveCount(0);
  await button("Women’s").click();
  await expect(button("Dress")).toBeVisible();
  await page.getByLabel("Search clothing types").fill("مانتو");
  await expect(button("Manteau")).toBeVisible();
  await page.getByLabel("Search clothing types").fill("shirt");
  await button("Shirt").click();
  await button("Blue").click();
  await button("Continue").click();
  await page.getByLabel("Name", { exact: true }).fill("Expo shirt");
  await button("XL").click();
  await button("Linen").click();
  await button("Save to closet").click();
  await page.getByLabel("Search your closet").fill("Expo shirt");
  await button("Expo shirt").click();
  await button("Edit piece").click();
  await expect(page.getByLabel("Size", { exact: true })).toHaveValue("XL");
  await expect(page.getByLabel("Material", { exact: true })).toHaveValue("Linen");
  await button("Add photo").click();
  await expect(button("Take a photo")).toBeVisible();
  const file = page.waitForEvent("filechooser");
  await button("Choose from gallery").click();
  await (await file).setFiles(resolve("public/catalog/piece-0.webp"));
  await page.getByLabel("Brand", { exact: true }).fill("Studio West");
  const uploaded = page.waitForResponse((response) =>
    response.url().includes("/wardrobe/media?mode=attach"),
  );
  await button("Save").click();
  expect((await uploaded).ok()).toBe(true);
  const savedPhoto = button("Expo shirt").locator('img[src^="blob:"]');
  await expect(savedPhoto).toBeVisible();
  await expect
    .poll(() =>
      savedPhoto.evaluate((node) => node instanceof HTMLImageElement && node.naturalWidth > 0),
    )
    .toBe(true);
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByText(/Offline · Showing/)).toBeVisible();
  await expect(page).toHaveURL(/\/closet$/);
  await expect(button("Add clothing")).toBeDisabled();
  await page.getByLabel("Search your closet").fill("Studio West");
  await expect(button("Expo shirt")).toBeVisible();
  await expect(savedPhoto).toBeVisible();
  await expect
    .poll(() =>
      savedPhoto.evaluate((node) => node instanceof HTMLImageElement && node.naturalWidth > 0),
    )
    .toBe(true);
  await page.context().setOffline(false);
  await expect(button("Add clothing")).toBeEnabled();
  await tab("Saved").click();
  await button("Create outfit").click();
  await page.getByLabel("Outfit name").fill("Native set");
  await button("White oversized shirt").click();
  await button("Indigo slim jeans").click();
  await button("Save outfit").click();
  await expect(page.getByText("Native set", { exact: true })).toBeVisible();
  await tab("Discover").click();
  await button("Explore look 1").click();
  await expect(button("Use mine")).toBeVisible();
  await button("Close").click();
  await tab("You").click();
  await button("Sign out").click();
  await page.getByLabel("Display name").fill("New tester");
  await button("Get started").click();
  await button("Women’s").click();
  await button("Minimal").click();
  await button("Continue").click();
  await button("Tehran").click();
  await button("Continue").click();
  await button("Add clothes later").click();
  await expect(button("Add clothing")).toBeVisible();
});
