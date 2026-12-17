import type { ClothingItem, StyleProfile, WeatherSnapshot } from "@closet/shared";

export type ScoreInput = {
  top: ClothingItem;
  bottom?: ClothingItem;
  shoes: ClothingItem;
  outerwear?: ClothingItem;
  accessory?: ClothingItem;
  styleProfile: StyleProfile;
  weather: WeatherSnapshot | null;
  occasionFormality: number;
  preferredStyles: string[];
  signature: string;
  recentOutfitSignatures: Set<string>;
  dislikedItemIds: Set<string>;
};
