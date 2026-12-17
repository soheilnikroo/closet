import type { OutfitCardProps } from "@/features/outfit-card/outfit-card.types.js";

export type Choice = "like" | "dislike";

export type Props = Pick<OutfitCardProps, "onLike" | "onDislike" | "onAdvance" | "onRefill"> & {
  enabled: boolean;
  id: string;
};

export type SwipeOrigin = { id: number; left: number; top: number };
