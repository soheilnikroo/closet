import type { PieceProps } from "@/pages/collections-page/piece.types.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";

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
