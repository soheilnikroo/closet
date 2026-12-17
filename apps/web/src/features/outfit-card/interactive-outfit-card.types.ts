import type { OutfitCardProps } from "@/features/outfit-card/outfit-card.types.js";

export type InteractiveOutfitCardProps = Pick<
  OutfitCardProps,
  "recommendation" | "next" | "busy" | "challenge" | "swipeable" | "onAdvance" | "onRefill"
>;
