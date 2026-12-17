import { pieceSymbols } from "@closet/shared/wardrobe";

import type { PieceIconProps } from "@/shared/ui/piece-icon.types.js";

export function PieceIcon({ name, ink }: PieceIconProps) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke={ink ?? "currentColor"}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <path d={pieceSymbols[name]} />
    </svg>
  );
}
