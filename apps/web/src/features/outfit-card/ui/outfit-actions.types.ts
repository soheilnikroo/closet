import type { OutfitCardProps } from "@/features/outfit-card/outfit-card.types.js";
export type OutfitActionsProps = Pick<
  OutfitCardProps,
  "busy" | "onLike" | "onDislike" | "challenge" | "recommendation" | "onTryOn"
>;
