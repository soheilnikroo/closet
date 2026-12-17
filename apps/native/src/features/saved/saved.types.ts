import type { ClothingItem, OutfitCollection } from "@closet/shared";

export type SavedProps = {
  items: ClothingItem[];
  collections: OutfitCollection[];
  refresh: () => Promise<void>;
};
