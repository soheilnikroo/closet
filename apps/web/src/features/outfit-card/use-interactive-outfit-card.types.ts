import type { Recommendation } from "@closet/shared";

export type OutfitSwap = {
  source: string;
  current: Recommendation;
  previous: Recommendation;
};
