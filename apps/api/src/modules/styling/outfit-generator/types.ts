import type { ClothingItem, StyleProfile, WeatherSnapshot } from "@closet/shared";

export type OutfitCandidate = {
  // A one-piece is the base garment and replaces both separates.
  top: ClothingItem;
  bottom?: ClothingItem;
  shoes: ClothingItem;
  outerwear?: ClothingItem;
  accessory?: ClothingItem;
  score: number;
  breakdown: Record<string, number>;
};

export type GeneratorInput = {
  items: ClothingItem[];
  styleProfile: StyleProfile;
  weather: WeatherSnapshot | null;
  occasionFormality: number;
  preferredStyles: ClothingItem["styleTags"][number][] | string[];
  excludeItemIds: Set<string>;
  requiredItemIds?: Set<string>;
  recentOutfitSignatures: Set<string>;
  dislikedItemIds: Set<string>;
};
