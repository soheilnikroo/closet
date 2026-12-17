import { clothingItemSchema, type ClothingItem } from "@closet/shared";

import type { ClothingCategoryRow, ClothingItemRow } from "@/infrastructure/database/index.js";

// Match by immutable sample attributes so renaming a piece keeps its artwork.
const sampleArt: Record<string, number> = {
  "shirt:white": 0,
  "t-shirt:navy": 1,
  "trousers:black": 2,
  "jeans:indigo": 3,
  "sneakers:white": 4,
  "jacket:navy": 5,
  "blazer:charcoal": 6,
  "scarf:beige": 7,
  "shirt:blue": 8,
  "trousers:olive": 9,
  "loafers:brown": 10,
  "sneakers:black": 11,
};

export function mapClothingItem(
  item: ClothingItemRow,
  category: ClothingCategoryRow,
  imageUrl: string | null,
): ClothingItem {
  const art =
    item.sourceType === "sample_catalog"
      ? sampleArt[category.slug + ":" + item.primaryColor]
      : undefined;
  return clothingItemSchema.parse({
    id: item.id,
    wardrobeId: item.wardrobeId,
    categoryId: item.categoryId,
    categorySlug: category.slug,
    slot: category.slot,
    name: item.name,
    primaryColor: item.primaryColor,
    colors: item.colors,
    pattern: item.pattern,
    styleTags: item.styleTags,
    seasons: item.seasons,
    material: item.material,
    formality: item.formality,
    fit: item.fit,
    cut: item.cut,
    length: item.length,
    warmthLevel: item.warmthLevel,
    size: item.size,
    brand: item.brand,
    labels: item.labels,
    sourceType: item.sourceType,
    status: item.status,
    imageUrl: imageUrl ?? (art === undefined ? null : "/catalog/piece-" + art + ".webp"),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    lastWornAt: item.lastWornAt?.toISOString() ?? null,
  });
}
