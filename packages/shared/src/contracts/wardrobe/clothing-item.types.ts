import type { z } from "zod";

import type {
  clothingCategorySchema,
  clothingItemSchema,
  createClothingItemRequestSchema,
  updateClothingItemRequestSchema,
  clothingItemsResponseSchema,
  clothingItemResponseSchema,
  clothingCategoriesResponseSchema,
} from "@/contracts/wardrobe/clothing-item.js";

export type ClothingCategory = z.infer<typeof clothingCategorySchema>;

export type ClothingItem = z.infer<typeof clothingItemSchema>;

export type CreateClothingItemRequest = z.infer<typeof createClothingItemRequestSchema>;

export type UpdateClothingItemRequest = z.infer<typeof updateClothingItemRequestSchema>;

export type ClothingItemsResponse = z.infer<typeof clothingItemsResponseSchema>;

export type ClothingItemResponse = z.infer<typeof clothingItemResponseSchema>;

export type ClothingCategoriesResponse = z.infer<typeof clothingCategoriesResponseSchema>;
