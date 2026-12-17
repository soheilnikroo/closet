import type { ClothingItem } from "@closet/shared";

import type { OutfitCandidate } from "@/modules/styling/outfit-generator/types.js";
export const SCORE_WEIGHTS = {
  style: 0.2,
  color: 0.2,
  occasion: 0.2,
  weather: 0.15,
  fit: 0.1,
  variety: 0.1,
  feedback: 0.05,
};

export function candidatePieces(candidate: OutfitCandidate) {
  return [
    candidate.top,
    candidate.bottom,
    candidate.shoes,
    candidate.outerwear,
    candidate.accessory,
  ].filter((item): item is ClothingItem => Boolean(item));
}
