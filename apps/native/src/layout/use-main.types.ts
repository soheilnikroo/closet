import type {
  ClothingItem,
  ClothingCategory,
  Recommendation,
  OutfitCollection,
} from "@closet/shared";

export type WorkspaceData = {
  items: ClothingItem[];
  categories: ClothingCategory[];
  looks: Recommendation[];
  collections: OutfitCollection[];
};
