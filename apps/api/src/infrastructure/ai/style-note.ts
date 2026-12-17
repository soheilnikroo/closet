import type { ClothingItem } from "@closet/shared";
import { garmentName } from "@closet/shared/wardrobe";

import { stylingCopy } from "@/locales/styling.js";
import { formatNote } from "@/locales/styling.utils.js";

export function styleNote(pieces: ClothingItem[], lang: string) {
  const copy = stylingCopy[lang.startsWith("fa") ? "fa-IR" : "en-GB"];
  const find = (slot: ClothingItem["slot"]) => pieces.find((item) => item.slot === slot);
  const base = find("one_piece") ?? find("top");
  const layer = find("outerwear");
  const shoes = find("shoes");
  const bottom = find("bottom");
  if (base && layer) {
    const outer = garmentName(layer, lang);
    if (layer.categorySlug === "blazer" && shoes?.categorySlug === "sneakers") {
      return copy.blazer;
    }
    if (base.fit === "oversized" && bottom?.fit === "fitted") {
      return copy.contrast;
    }
    if (
      ["jacket", "blazer", "cardigan", "coat", "trench", "manteau"].includes(layer.categorySlug)
    ) {
      return formatNote(copy.openLayer, { outer, base: garmentName(base, lang) });
    }
    return formatNote(copy.outerLayer, { outer });
  }
  if (shoes?.categorySlug === "loafers") {
    return copy.loafers;
  }
  if (shoes?.categorySlug === "sneakers") {
    return copy.sneakers;
  }
  if (base?.slot === "one_piece") {
    return copy.onePiece;
  }
  return copy.accessory;
}
