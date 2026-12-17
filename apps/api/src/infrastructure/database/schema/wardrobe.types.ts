import type {
  wardrobesTable,
  clothingCategoriesTable,
  clothingItemsTable,
  mediaAssetsTable,
} from "@/infrastructure/database/schema/wardrobe.js";

export type WardrobeRow = typeof wardrobesTable.$inferSelect;

export type ClothingCategoryRow = typeof clothingCategoriesTable.$inferSelect;

export type ClothingItemRow = typeof clothingItemsTable.$inferSelect;

export type MediaAssetRow = typeof mediaAssetsTable.$inferSelect;
