import { type ClothingItem, type WeatherSnapshot } from "@closet/shared";

import { type OutfitCandidate } from "@/modules/styling/outfit-generator/index.js";

export function missingClothesMessage(
  items: ClothingItem[],
  locale: "en-GB" | "fa-IR",
): string | null {
  const slots = new Set(items.filter((item) => item.status === "active").map((item) => item.slot));
  const labels =
    locale === "fa-IR"
      ? {
          top: "یک بالاتنه مثل پیراهن یا تی‌شرت",
          bottom: "یک پایین‌تنه مثل شلوار یا دامن",
          shoes: "یک جفت کفش",
        }
      : {
          top: "a top (shirt or T-shirt)",
          bottom: "a bottom (trousers, jeans or a skirt)",
          shoes: "a pair of shoes",
        };
  if (!slots.has("one_piece") && !slots.has("top") && !slots.has("bottom")) {
    const shoes = slots.has("shoes");
    if (locale === "fa-IR") {
      return `یک لباس یک‌تکه یا یک بالاتنه و یک پایین‌تنه${shoes ? "" : " به همراه یک جفت کفش"} به کمدتان اضافه کنید.`;
    }
    return `Add a top and a bottom or a one-piece${shoes ? "" : " plus a pair of shoes"} to your closet.`;
  }
  const missing = (["top", "bottom", "shoes"] satisfies (keyof typeof labels)[])
    .filter((slot) => !slots.has(slot) && (slot === "shoes" || !slots.has("one_piece")))
    .map((slot) => labels[slot]);
  if (!missing.length) {
    return null;
  }
  return locale === "fa-IR"
    ? `برای پیشنهاد یک ست کامل، ${missing.join(" و ")} به کمدت اضافه کن.`
    : `Add ${missing.join(" and ")} to your closet so we can put together an outfit.`;
}

export function templateExplanation(
  candidate: OutfitCandidate,
  weather: WeatherSnapshot | null,
  occasionName: string | null,
  locale: "en-GB" | "fa-IR",
): string {
  const names = [
    candidate.top.name,
    candidate.bottom?.name,
    candidate.shoes.name,
    candidate.outerwear?.name,
    candidate.accessory?.name,
  ].filter(Boolean);

  if (locale === "fa-IR") {
    const weatherBit = weather ? ` مناسب برای حدود ${Math.round(weather.feelsLike)} درجه.` : "";
    const occasionBit = occasionName ? ` مناسب ${occasionName}.` : "";
    return `ترکیبی از ${names.join("، ")}.${occasionBit}${weatherBit}`;
  }

  const weatherBit = weather ? ` Works around ${Math.round(weather.feelsLike)}°.` : "";
  const occasionBit = occasionName ? ` Suited to ${occasionName}.` : "";
  return `A combination of ${names.join(", ")}.${occasionBit}${weatherBit}`;
}
