import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

test.skip(process.env["CLOSET_LIVE_E2E"] !== "1", "Run with pnpm check:mock");
test.beforeEach(async ({ page }) => {
  // Exercise the real API without changing anyone's interactive demo account.
  const authorization = "Bearer mock:e2e-" + randomUUID();
  await page.route("**/v1/**", (route) => {
    if (route.request().headers()["authorization"]?.startsWith("Bearer mock:local-")) {
      return route.continue();
    }
    return route.continue({ headers: { ...route.request().headers(), authorization } });
  });
  await page.setViewportSize({ width: 375, height: 812 });
});

test("seed, swap, preview, log wear and save the actual outfit", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("Try a ready-made closet").click();
  await expect(page).toHaveURL(/\/today/);
  const pieces = page.locator(".outfit-flatlay").first().locator("li");
  await expect(pieces.first()).toBeVisible();
  const before = await pieces.first().textContent();
  await pieces.first().getByRole("button").click();
  const details = page.getByRole("dialog", { name: before ?? "" });
  await expect(details).toBeVisible();
  await expect(details.getByText("Cotton")).toBeVisible();
  await expect(details.locator(".piece-photo img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(pieces.first()).toHaveText(before ?? "");
  await pieces.first().getByRole("button").click();
  await button("Swap this piece").click();
  await expect(page.getByText("Piece swapped")).toBeVisible();
  await expect(pieces.first()).not.toHaveText(before ?? "");
  await button("Undo").click();
  await expect(pieces.first()).toHaveText(before ?? "");
  await pieces.first().getByRole("button").click();
  await button("Swap this piece").click();
  await expect(pieces.first()).not.toHaveText(before ?? "");
  const after = await pieces.first().textContent();
  await page.mouse.click(8, 108);
  await button("Preview this look").click();
  await expect(page.getByRole("img", { name: "Illustrated outfit on a mannequin" })).toBeVisible();
  await page.keyboard.press("Escape");
  await button("Wearing this").click();
  await expect(button("Logged today")).toBeVisible();
  const progress = String(await pieces.count()) + "/6";
  await expect(page.getByText(progress)).toBeVisible();
  await button("Add to collection").click();
  await page.getByRole("button", { name: /New collection/ }).click();
  await page.getByLabel("Collection name").fill("Weekend");
  await button("Create & save outfit").click();
  await expect(page.getByText("Saved to Weekend")).toBeVisible();
  await page.getByRole("link", { name: "View", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Weekend" })).toBeVisible();
  await expect(pieces.first()).toHaveText(after ?? "");
  await page.goto("/today");
  await button("Show outfit controls").click();
  await expect(page.getByText(progress)).toBeVisible();
  await button("Style me").click();
  await expect(page.getByRole("heading", { name: "Where are you going?" })).toBeVisible();
  await button("Work").click();
  await button("Minimal").click();
  await expect(page.locator(".look-deck")).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await pieces.first().getByRole("button").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(button("Swap this piece")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/Look 1 of/)).toBeVisible();
  await button("Why this works").click();
  await expect(page.locator(".why-look p")).toBeVisible();
  await button("Dislike").click();
  await expect(page.locator(".why-look p")).toHaveCount(0);
  await expect(page.getByText(/Look 2 of/)).toBeVisible();
});

test("empty wardrobe, manual add, rename, delete and photo review", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("Get started").click();
  await page.getByLabel("Display name").fill("Alex");
  await button("Create account").click();
  await button("Skip").click();
  await expect(page.getByText("Which city do you live in?")).toBeVisible();
  await button("Skip").click();
  await button("Add clothes later").click();
  await expect(page).toHaveURL(/\/today/);
  await button("Add clothing").click();
  await button("Shirt").click();
  await button("Blue").click();
  await button("Continue").click();
  await page.getByLabel("Name", { exact: true }).fill("Blue work shirt");
  await button("Nike").click();
  await page.getByText("Optional details").click();
  await button("M").click();
  await button("Linen").click();
  const manualPhoto = page.waitForEvent("filechooser");
  await button("Add photo").click();
  await expect(page.locator("input[capture=environment]")).toHaveCount(1);
  await button("Choose from gallery").click();
  await (await manualPhoto).setFiles("public/catalog/piece-8.webp");
  await expect(page.locator(".garment-mini img")).toBeVisible();
  await button("Save to closet").click();
  await expect(page.locator(".piece-grid .piece-badge")).toHaveText("Nike");
  await page.getByRole("button", { name: /Blue work shirt/ }).click();
  await expect(page.getByRole("dialog", { name: "Blue work shirt" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveCount(0);
  await button("Edit piece").click();
  await button("Green").click();
  await button("Cancel").click();
  await expect(page.getByRole("dialog").getByText("Blue", { exact: true })).toBeVisible();
  await button("Edit piece").click();
  await button("Green").click();
  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("Nike");
  await page.getByLabel("Brand", { exact: true }).fill("My custom label");
  const replacement = page.waitForEvent("filechooser");
  await button("Change photo").click();
  await expect(page.locator("input[capture=environment]")).toHaveCount(1);
  await button("Choose from gallery").click();
  await (await replacement).setFiles("public/catalog/piece-0.webp");
  await page.getByLabel("Name", { exact: true }).fill("Office shirt");
  await page.getByText("Optional details").click();
  await button("Spring").click();
  await button("Fitted").click();
  await expect(page.getByRole("textbox", { name: "Size", exact: true })).toHaveValue("M");
  const fabric = page.getByRole("textbox", { name: "Material", exact: true });
  await expect(fabric).toHaveValue("Linen");
  await fabric.fill("80% cotton, 20% linen");
  await page.getByLabel("Label", { exact: true }).fill("Workday");
  await button("Save").click();
  await expect(page.getByRole("button", { name: /Office shirt/ })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /Office shirt/ }).click();
  const detail = page.getByRole("dialog");
  await expect(detail.locator(".piece-photo img")).toBeVisible();
  await expect(detail.getByText("My custom label")).toBeVisible();
  await Promise.all(
    ["Green", "Spring", "Fitted", "M", "Workday", "80% cotton, 20% linen"].map((field) =>
      expect(detail.getByText(field, { exact: true })).toBeVisible(),
    ),
  );
  await button("Delete").click();
  await button("Confirm delete").click();
  await expect(page.getByText("Your closet awaits")).toBeVisible();
  await button("Add clothing").click();
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: /From a photo/ }).click();
  await expect(page.locator("input[capture=environment]")).toHaveCount(1);
  await button("Choose from gallery").click();
  await (await chooser).setFiles("public/catalog/piece-0.webp");
  await expect(page.getByRole("dialog", { name: "Keep what you see" })).toBeVisible();
  await expect(page.locator(".review-photo img")).toBeVisible();
  await page.locator(".correct-piece").first().click();
  await page.getByRole("button", { name: /Change category/ }).click();
  await button("Shirt").click();
  await button("White").click();
  await page.getByLabel("Name", { exact: true }).fill("My photo shirt");
  await page.getByText("Optional details").click();
  await button("XL").click();
  await button("Silk").click();
  await button("Apply changes").click();
  await expect(page.getByText("My photo shirt")).toBeVisible();
  await button("Save to closet").click();
  await expect(page.locator(".piece-grid")).toContainText("My photo shirt");
  await expect(page.locator(".piece-grid img").first()).toBeVisible();
  await button("My photo shirt").click();
  await expect(detail.getByText("XL", { exact: true })).toBeVisible();
  await expect(detail.getByText("Silk", { exact: true })).toBeVisible();
});

test("discover saves, prefilled add, preferences and RTL", async ({ page }) => {
  await page.goto("/discover");
  await page.getByRole("button", { name: "Save look 1" }).click();
  await expect(page.getByRole("button", { name: "Unsave look 1" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Unsave look 1" })).toBeVisible();
  await page.getByRole("button", { name: "Pieces", exact: true }).click();
  await page.getByRole("button", { name: "Save idea", exact: true }).first().click();
  await expect(page.getByRole("button", { name: "Saved", exact: true })).toBeVisible();
  await page.locator(".piece-idea button").first().click();
  await page.getByRole("button", { name: "I own something similar" }).first().click();
  await expect(page.getByRole("heading", { name: "What color is it?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "You", exact: true }).click();
  await page.getByRole("button", { name: /What feels like you/ }).click();
  await page.getByRole("combobox", { name: /Favourite fit/ }).click();
  await page.getByRole("option", { name: "Oversized" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Your preferences are saved.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /What feels like you/ }).click();
  await expect(page.getByRole("combobox", { name: /Favourite fit/ })).toContainText("Oversized");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Location & language/ }).click();
  await page.getByRole("combobox", { name: /Language/ }).click();
  await page.getByRole("option", { name: "فارسی" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("onboarding collects feedback on a first look and supports Persian search", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("Get started").click();
  await page.getByLabel("Display name").fill("Alex");
  await button("Create account").click();
  await button("Casual").click();
  await button("Continue").click();
  await button("Tehran").click();
  await button("Continue").click();
  await button("Use sample catalog").click();
  await expect(page.getByText("Your first outfit")).toBeVisible();
  await page.locator(".setup-step .outfit-piece button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(button("Swap this piece")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await button("Not for me").click();
  await expect(page).toHaveURL(/\/today/);
  await expect(page.locator(".outfit-flatlay").first()).toBeVisible();
  await page.goto("/");
  await button("فارسی").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.goto("/closet");
  await page.getByRole("searchbox").fill("کتانی سفید");
  await expect(page.locator(".piece-grid button")).toHaveCount(1);
  await expect(page.locator(".piece-grid")).toContainText("کتانی سفید");
});

test("gestures save and skip without swapping the touched piece", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try a ready-made closet" }).click();
  const card = page.locator(".drag-area");
  const first = card.locator("li button").first();
  await expect(first).toBeVisible();
  const initial = await card.locator("li").allTextContents();
  const reveal = page.getByRole("button", { name: "Show outfit controls" });
  await expect(reveal).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(card).toHaveCSS("height", "812px");
  await expect(page.getByRole("button", { name: "Like", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Dislike", exact: true })).toBeVisible();
  await reveal.click();
  await expect(page.locator(".look-tools")).toHaveCSS("opacity", "1");
  await expect(reveal).toBeVisible({ timeout: 8000 });
  const swaps: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/replace")) {
      swaps.push(request.url());
    }
  });
  async function drag(distance: number) {
    const bounds = await first.boundingBox();
    if (!bounds) {
      throw new Error("Missing outfit");
    }
    const x = bounds.x + bounds.width * 0.68;
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y + 3, { steps: 10 });
    const surface = page.locator(".look-surface:has(.drag-area)");
    await expect(surface).toHaveCSS("opacity", "1");
    await expect(surface).toHaveCSS("mix-blend-mode", "normal");
    await expect(surface).toHaveCSS("background-image", /radial-gradient/);
    const positive = page.locator(".swipe-cue.positive");
    const negative = page.locator(".swipe-cue.negative");
    if (Math.abs(distance) >= 50) {
      await expect(distance > 0 ? positive : negative).toHaveCSS("opacity", "1");
      await expect(distance > 0 ? negative : positive).toHaveCSS("opacity", "0");
    }
    await page.mouse.up();
  }
  await drag(36);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(card.locator("li")).toHaveText(initial);
  await drag(54);
  await expect(page.getByText("Saved to Favourites")).toBeVisible();
  await expect(card.locator("li")).not.toHaveText(initial);
  const second = await card.locator("li").allTextContents();
  const feedback = page.waitForResponse(
    (r) => r.url().endsWith("/feedback") && r.request().method() === "POST",
  );
  await drag(-55);
  expect((await feedback).ok()).toBeTruthy();
  await expect(card.locator("li")).not.toHaveText(second);
  expect(swaps).toHaveLength(0);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await expect(page.locator(".closet-nav")).toBeVisible();
  await page.getByRole("link", { name: /Favourites/ }).click();
  await expect(card.locator("li")).toHaveText(initial);
});

test("resume setup, edit a profile and switch between separate local closets", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("Sign in").click();
  await page.getByRole("link", { name: "Create account" }).click();
  await page.getByLabel("Display name").fill("Alex");
  await button("Create account").click();
  await button("Women’s").click();
  await button("Classic").click();
  await button("Continue").click();
  await button("Tehran").click();
  await button("Continue").click();
  await expect(button("Use sample catalog")).toBeVisible();
  await page.reload();
  await button("Back").click();
  await expect(button("Tehran")).toHaveAttribute("aria-pressed", "true");
  await button("Back").click();
  await expect(button("Women’s")).toHaveAttribute("aria-pressed", "true");
  await expect(button("Classic")).toHaveAttribute("aria-pressed", "true");
  await button("Continue").click();
  await button("Continue").click();
  await button("Use sample catalog").click();
  await button("Like").click();
  await button("Open menu").click();
  await page.getByRole("link", { name: "You", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Alex" })).toBeVisible();
  await page.getByRole("button", { name: /What feels like you/ }).click();
  await expect(button("Women’s")).toHaveAttribute("aria-pressed", "true");
  await button("Men’s").click();
  await button("Save").click();
  await expect(page.getByText("Your preferences are saved.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /What feels like you/ }).click();
  await expect(button("Men’s")).toHaveAttribute("aria-pressed", "true");
  await button("Cancel").click();
  await button("Edit profile").click();
  await page.getByLabel("Display name").fill("Ari");
  await button("Save").click();
  await expect(page.getByRole("heading", { name: "Ari" })).toBeVisible();
  await button("Sign out").click();
  await page.getByRole("link", { name: "Create account" }).click();
  await page.getByLabel("Display name").fill("Sam");
  await button("Create account").click();
  await button("Skip").click();
  await button("Skip").click();
  await button("Add clothes later").click();
  await expect(button("Add clothing")).toBeVisible();
  await page.getByRole("link", { name: "You", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sam" })).toBeVisible();
  await button("Sign out").click();
  await button("Ari").click();
  await expect(page.locator(".look-deck")).toBeVisible();
  await page.reload();
  await expect(page.locator(".look-deck")).toBeVisible();
});

test("create and reopen a manual outfit from Saved", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("Try a ready-made closet").click();
  await expect(page.locator(".drag-area").first()).toBeVisible();
  await page.goto("/collections");
  await button("Create outfit").click();
  await button("White oversized shirt").click();
  await button("Navy crew tee").click();
  await expect(button("Continue")).toBeDisabled();
  await button("Indigo slim jeans").click();
  await button("Continue").click();
  await page.getByLabel("Outfit name").fill("Weekend set");
  await button("Save outfit").click();
  await expect(page.getByText("Weekend set").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Weekend set" })).toBeVisible();
  await expect(page.locator(".outfit-piece")).toHaveCount(2);
});
test("responsive backdrop, combined filters and shop pieces", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("Try a ready-made closet").click();
  await expect(page.locator(".drag-area").first()).toBeVisible();
  await page.goto("/closet");
  await button("Filters").click();
  await button("Tops").click();
  await button("White").click();
  await button("Apply changes").click();
  await page.getByRole("searchbox").fill("shirt white");
  await expect(page.locator(".piece-grid button")).toHaveCount(1);
  await page.locator(".piece-grid button").click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  async function checkBackdrop(width: number, height: number) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".sheet-layer > button:visible")).toHaveCSS("width", width + "px");
    await expect(page.locator(".sheet-layer > button:visible")).toHaveCSS("height", height + "px");
    await expect
      .poll(() => panel.evaluate((node) => node.scrollWidth <= node.clientWidth))
      .toBe(true);
  }
  await checkBackdrop(320, 600);
  await checkBackdrop(844, 390);
  await checkBackdrop(1280, 800);
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Discover", exact: true }).click();
  await button("Explore look 1").click();
  const total = await page.locator(".shop-total bdi").innerText();
  await page.getByText("Shop details", { exact: true }).first().click();
  await expect(page.getByText("Seller").first()).toBeVisible();
  await button("Use mine").click();
  await expect(page.locator(".shop-total bdi")).not.toHaveText(total);
  await page.keyboard.press("Escape");
  await button("Pieces").click();
  await expect(button("Pieces")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("searchbox").fill("North Loom");
  await expect(page.locator(".piece-idea")).toHaveCount(2);
  await page.getByRole("link", { name: "Discover", exact: true }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("North Loom");
  await expect(page.locator(".piece-idea")).toHaveCount(2);
});

test("category preference, Persian search and single-season card on a narrow phone", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/");
  await button("Get started").click();
  await page.getByLabel("Display name").fill("Mina");
  await button("Create account").click();
  await button("Men’s").click();
  await button("Continue").click();
  await button("Skip").click();
  await button("Add clothes later").click();
  await button("Add clothing").click();
  await expect(button("Men’s")).toHaveAttribute("aria-pressed", "true");
  await button("One-pieces & sets").click();
  await expect(button("Tuxedo")).toBeVisible();
  await expect(button("Dress")).toHaveCount(0);
  await button("All").click();
  await expect(button("Dress")).toBeVisible();
  await button("Women’s").click();
  await expect(button("Suit")).toBeVisible();
  await expect(button("Tuxedo")).toHaveCount(0);
  const search = page.getByLabel("Search clothing types");
  await search.fill("مانتو");
  await expect(button("Manteau")).toBeVisible();
  await search.fill("پیراهن زنانه");
  await button("Dress").click();
  await button("Red").click();
  await button("Continue").click();
  await page.getByLabel("Name", { exact: true }).fill("Weekend dress");
  await page.getByText("Optional details", { exact: true }).click();
  await button("Summer").click();
  await button("Save to closet").click();
  await expect(page.locator(".piece-grid .piece-seasons")).toHaveAttribute("aria-label", "Summer");
  await expect(page.locator(".piece-grid .piece-seasons svg")).toHaveCount(1);
  await expect(page.locator(".piece-grid .piece-kind svg")).toHaveCount(1);
  await expect(page.locator(".piece-grid .piece-badge i")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".piece-grid")).toContainText("Weekend dress");
  await button("Add clothing").click();
  await page.getByRole("button", { name: /^Add it myself/ }).click();
  await expect(button("Men’s")).toHaveAttribute("aria-pressed", "true");
  await expect(button("Shirt")).toBeVisible();
});

test("closet cards stay in place through a press, detail view and dismissal", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try a ready-made closet" }).click();
  await expect(page.locator(".drag-area")).toBeVisible();
  await page.goto("/closet");
  const cards = page.locator(".wardrobe-piece");
  const first = cards.first();
  await expect(cards.nth(6)).toBeVisible();
  const positions = () =>
    cards.evaluateAll((nodes) =>
      nodes.slice(0, 7).map((el) => el.getBoundingClientRect().toJSON()),
    );
  async function checkLayout(viewport: { width: number; height: number }) {
    await page.setViewportSize(viewport);
    await first.hover();
    const before = await positions();
    await page.mouse.down();
    expect(await positions()).toEqual(before);
    await page.mouse.up();
    const panel = page.getByRole("dialog");
    await expect(panel).toBeVisible();
    expect(await positions()).toEqual(before);
    if (viewport.width === 375) {
      await expect(panel).toHaveCSS("opacity", "1");
      const handle = panel.locator(":scope > [aria-hidden=true]").first();
      await handle.hover();
      const bounds = await handle.boundingBox();
      if (!bounds) {
        throw new Error("Missing drag handle");
      }
      await page.mouse.down();
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 105, { steps: 8 });
      await page.mouse.up();
    } else {
      await page.keyboard.press("Escape");
    }
    await expect(page.locator(".sheet-layer")).toHaveCount(0);
    expect(await positions()).toEqual(before);
    await expect(first).toBeFocused();
  }
  await checkLayout({ width: 375, height: 812 });
  await checkLayout({ width: 1280, height: 780 });
});

test("a delayed or failed skip preserves the deck and a refill remains interactive", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try a ready-made closet" }).click();
  const skip = page.getByRole("button", { name: "Dislike", exact: true });
  const active = page.locator(".look-surface:has(.drag-area)");
  const preview = page.locator(".look-surface:has(.look-preview)");
  await expect(skip).toBeEnabled();
  const first = await active.getAttribute("data-look");
  const queued = await preview.getAttribute("data-look");
  if (!first || !queued) {
    throw new Error("Missing recommendations");
  }
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/feedback", async (route) => {
    if (route.request().method() !== "POST") {
      return route.fallback();
    }
    await gate;
    await route.fulfill({ status: 500, json: { error: "unavailable" } });
  });
  await skip.click();
  try {
    // The full outgoing sheet must clear the screen even while the API is slow.
    await expect
      .poll(async () => {
        const bounds = await active.boundingBox();
        return bounds && bounds.x + bounds.width;
      })
      .toBeLessThan(0);
    await expect(preview).toHaveCSS("opacity", "1");
    await expect(skip).toBeDisabled();
    await expect(active).toHaveAttribute("data-look", first);
  } finally {
    release();
  }
  await expect(skip).toBeEnabled();
  await expect(active).toHaveAttribute("data-look", first);
  await expect(active).toHaveCSS("opacity", "1");
  await page.unroute("**/feedback");
  async function skipOnce() {
    const id = await active.getAttribute("data-look");
    if (!id) {
      throw new Error("Missing active look");
    }
    await skip.click();
    await expect(active).not.toHaveAttribute("data-look", id);

    await expect(skip).toBeEnabled();
    await expect(active).toHaveCSS("opacity", "1");
    await expect(active).toHaveCSS("transform", "none");
  }
  await skipOnce();
  await expect(active).toHaveAttribute("data-look", queued);
  await skipOnce();
  await expect(preview).toHaveCount(1);
  const refill = await preview.getAttribute("data-look");
  if (!refill) {
    throw new Error("Missing next batch");
  }
  await skipOnce();
  await expect(active).toHaveAttribute("data-look", refill);
  await skipOnce();
  await active.locator("li button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
