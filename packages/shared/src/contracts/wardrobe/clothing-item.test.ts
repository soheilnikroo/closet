import { describe, expect, it } from "vitest";

import {
  clothingItemSchema,
  createClothingItemRequestSchema,
  updateClothingItemRequestSchema,
} from "@/contracts/wardrobe/clothing-item.js";
import type { ClothingCategory } from "@/contracts/wardrobe/clothing-item.js";
import { resources } from "@/copy.js";
import {
  toggleOutfitPiece,
  cardDetails,
  categoryChoices,
  pieceGuide,
  materialValue,
  materialLabel,
} from "@/wardrobe.js";

const validItem = {
  id: "00000000-0000-4000-8000-000000000001",
  wardrobeId: "00000000-0000-4000-8000-000000000002",
  categoryId: "00000000-0000-4000-8000-000000000003",
  categorySlug: "shirt",
  slot: "top",
  name: "White shirt",
  primaryColor: "white",
  colors: ["white"],
  pattern: "solid",
  styleTags: ["minimal"],
  seasons: ["all_season"],
  material: "cotton",
  formality: "smart_casual",
  fit: "regular",
  cut: null,
  length: null,
  warmthLevel: 2,
  size: null,
  brand: null,
  sourceType: "manual",
  status: "active",
  imageUrl: null,
  createdAt: "2026-11-01T10:00:00.000Z",
  updatedAt: "2026-11-01T10:00:00.000Z",
  lastWornAt: null,
};

describe("clothing contracts", () => {
  it("accepts a valid clothing item", () => {
    expect(clothingItemSchema.safeParse(validItem).success).toBe(true);
  });

  it("validates create/update payloads", () => {
    expect(
      createClothingItemRequestSchema.safeParse({
        categoryId: validItem.categoryId,
        name: "Shirt",
        primaryColor: "white",
      }).success,
    ).toBe(true);

    expect(
      updateClothingItemRequestSchema.safeParse({
        status: "archived",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid slots", () => {
    expect(clothingItemSchema.safeParse({ ...validItem, slot: "hat" }).success).toBe(false);
  });
});

describe("wardrobe presentation", () => {
  it("pairs the caption with seasonal icons and avoids repeating the title", () => {
    const shirt = clothingItemSchema.parse(validItem);
    const seasons = resources["en-GB"].translation.closet.seasons;
    expect(cardDetails(shirt, "Shirt", seasons, "en-GB").caption).toBe("");
    expect(cardDetails({ ...shirt, name: "Work staple" }, "Shirt", seasons, "en-GB").caption).toBe(
      "Shirt",
    );
    expect(
      cardDetails(
        { ...shirt, brand: "COS", seasons: ["summer", "spring", "spring"] },
        "Shirt",
        seasons,
        "en-GB",
      ),
    ).toEqual({ caption: "COS", icons: ["spring", "summer"], seasonLabel: "Spring · Summer" });
    expect(
      cardDetails(
        { ...shirt, seasons: ["winter"] },
        "پیراهن",
        resources["fa-IR"].translation.closet.seasons,
        "fa-IR",
      ).seasonLabel,
    ).toBe("زمستان");
  });
  it("suggests tag sizes by category and keeps custom materials", () => {
    expect(pieceGuide({ slug: "sneakers", slot: "shoes" }, "One size").sizes).toContain("EU 42");
    expect(pieceGuide({ slug: "jeans", slot: "bottom" }, "One size").example).toBe("W30 L32");
    expect(pieceGuide({ slug: "scarf", slot: "accessory" }, "فری‌سایز").sizes).toEqual(["فری‌سایز"]);
    const labels = resources["fa-IR"].translation.deck.materials;
    expect(materialValue(materialLabel("denim", labels), labels)).toBe("denim");
    expect(materialValue(" 55% cotton / 45% linen ", labels)).toBe("55% cotton / 45% linen");
    expect(materialValue(" ", labels)).toBeNull();
  });
  it("keeps shared categories available and searches both scripts", () => {
    const top = {
      id: "1",
      name: "T-shirt",
      nameFa: "تی‌شرت",
      slug: "t-shirt",
      slot: "top",
      parentId: null,
    } satisfies ClothingCategory;
    const blouse = {
      ...top,
      id: "2",
      slug: "blouse",
      name: "Blouse",
      nameFa: "بلوز",
      audience: "women",
    } satisfies ClothingCategory;
    const categories = [top, blouse];
    expect(categoryChoices(categories, "men", "top", "")).toEqual([top]);
    expect(categoryChoices(categories, "women", "top", "")).toEqual(categories);
    expect(categoryChoices(categories, "all", "shoes", "تيشرت")).toEqual([top]);
    expect(categoryChoices(categories, "all", "popular", "T SHIRT")).toEqual([top]);
  });
  it("keeps shoes and replaces both separates when selecting a one-piece", () => {
    const shirt = clothingItemSchema.parse(validItem);
    const bottom = clothingItemSchema.parse({ ...shirt, id: shirt.wardrobeId, slot: "bottom" });
    const shoes = clothingItemSchema.parse({ ...shirt, id: shirt.categoryId, slot: "shoes" });
    const dress = clothingItemSchema.parse({
      ...shirt,
      id: "00000000-0000-4000-8000-000000000004",
      slot: "one_piece",
    });
    const set = toggleOutfitPiece([shirt, bottom, shoes], dress);
    expect(set).toEqual([shoes, dress]);
    expect(toggleOutfitPiece(set, bottom)).toEqual([shoes, bottom]);
  });
});
