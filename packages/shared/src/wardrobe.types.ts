import type { ClothingItem, ClothingCategory, Season, StyleProfile } from "./index.js";

export type Filters = {
  slot?: ClothingItem["slot"];
  color?: string;
  season?: Season;
  brand?: string;
  sort?: "new" | "az" | "unused";
};

export type ClothingPreference = NonNullable<StyleProfile["clothingPreference"]>;

export type CategoryGroup = ClothingCategory["slot"] | "popular";
