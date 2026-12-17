import { type ClothingItem, type WeatherSnapshot } from "@closet/shared";
import { garmentName } from "@closet/shared/wardrobe";

import { stylingCopy } from "@/locales/styling.js";
import { formatNote } from "@/locales/styling.utils.js";
import { type OutfitCandidate } from "@/modules/styling/outfit-generator/index.js";

export function missingClothesMessage(
  items: ClothingItem[],
  locale: "en-GB" | "fa-IR",
): string | null {
  const slots = new Set(items.filter((item) => item.status === "active").map((item) => item.slot));
  const copy = stylingCopy[locale];
  const hasShoes = slots.has("shoes");
  const needsSeparates = !slots.has("one_piece");
  const hasTop = slots.has("top");
  const hasBottom = slots.has("bottom");
  if (needsSeparates && !hasTop && !hasBottom) {
    return hasShoes ? copy.basics : copy.basicsWithShoes;
  }
  const missing: string[] = [];
  if (needsSeparates && !hasTop) {
    missing.push(copy.labels.top);
  }
  if (needsSeparates && !hasBottom) {
    missing.push(copy.labels.bottom);
  }
  if (!hasShoes) {
    missing.push(copy.labels.shoes);
  }
  if (missing.length === 0) {
    return null;
  }
  return formatNote(copy.missing, { pieces: missing.join(copy.joiner) });
}

export function templateExplanation(
  candidate: OutfitCandidate,
  weather: WeatherSnapshot | null,
  occasionName: string | null,
  locale: "en-GB" | "fa-IR",
): string {
  const copy = stylingCopy[locale];
  const pieces = [
    candidate.top,
    candidate.bottom,
    candidate.shoes,
    candidate.outerwear,
    candidate.accessory,
  ]
    .filter((piece) => piece !== undefined)
    .map((piece) => garmentName(piece, locale))
    .join(copy.separator);
  const sentences = [formatNote(copy.summary, { pieces })];
  if (occasionName) {
    sentences.push(formatNote(copy.occasion, { occasion: occasionName }));
  }
  if (weather) {
    const degrees = Math.round(weather.feelsLike).toLocaleString(locale);
    sentences.push(formatNote(copy.weather, { degrees }));
  }
  return sentences.join(" ");
}
