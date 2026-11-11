import type { Recommendation } from "@closet/shared";

import type { OutfitCardProps } from "@/features/outfit-card/outfit-card.types.js";
export type ChatRecommendationsProps = Omit<OutfitCardProps, "recommendation"> & {
  recommendations: Recommendation[];
};
