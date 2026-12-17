import { GarmentArt } from "@/shared/ui/garment-art.js";

import type { PieceProps } from "./piece.types.js";

export function Piece({ item }: PieceProps) {
  return (
    <GarmentArt
      category={item.categorySlug}
      slot={item.slot}
      color={item.primaryColor}
      imageUrl={item.imageUrl}
      className="builder-image"
    />
  );
}
