import type { ClothingItem, Recommendation } from "@closet/shared";

export type DeckDecision = "like" | "dislike";
export type DeckProps = {
  look: Recommendation;
  next?: Recommendation;
  disabled: boolean;
  onPick: (item: ClothingItem) => void;
  advance: (action: DeckDecision, startExit: () => Promise<void>, recover: () => void) => void;
};
