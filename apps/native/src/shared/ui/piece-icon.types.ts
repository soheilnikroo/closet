import type { pieceSymbols } from "@closet/shared/wardrobe";

export type PieceIconProps = {
  name: keyof typeof pieceSymbols;
  ink?: string;
};
