import type { OutfitItem } from "@closet/shared";

import type { OutfitCardProps } from "@/features/outfit-card/outfit-card.types.js";

export type PieceDetailsProps = Pick<OutfitCardProps, "onReplace" | "busy"> & {
  entry: OutfitItem;
  onClose: () => void;
};
