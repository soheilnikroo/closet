import { pieceSymbols } from "@closet/shared/wardrobe";
import { fromByteArray } from "base64-js";
import { Image } from "expo-image";

import type { PieceIconProps } from "@/shared/ui/piece-icon.types";
import { green } from "@/shared/ui/theme";

export function PieceIcon({ name, ink = green }: PieceIconProps) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="' +
    pieceSymbols[name] +
    '" stroke="' +
    ink +
    '" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return (
    <Image
      accessible={false}
      style={{ width: 17, height: 17 }}
      source={{ uri: "data:image/svg+xml;base64," + fromByteArray(new TextEncoder().encode(svg)) }}
    />
  );
}
