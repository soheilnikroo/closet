import type { ClothingItem } from "@closet/shared";

import { candidatePieces } from "@/modules/styling/outfit-generator/candidate.utils.js";
import { outfitSignature, scoreOutfit } from "@/modules/styling/outfit-generator/score.js";
import {
  type GeneratorInput,
  type OutfitCandidate,
} from "@/modules/styling/outfit-generator/types.js";

function bySlot(items: ClothingItem[], slot: ClothingItem["slot"]): ClothingItem[] {
  return items.filter((item) => item.slot === slot && item.status === "active");
}

export function generateOutfitCandidates(input: GeneratorInput): OutfitCandidate[] {
  const available = input.items.filter((item) => !input.excludeItemIds.has(item.id));
  const tops = bySlot(available, "top");
  const bottoms = bySlot(available, "bottom");
  const shoes = bySlot(available, "shoes");
  const outerwear = bySlot(available, "outerwear");
  const accessories = bySlot(available, "accessory");

  const onePieces = bySlot(available, "one_piece");
  const hasSeparates = tops.length > 0 && bottoms.length > 0;
  const hasBase = onePieces.length > 0 || hasSeparates;
  if (!hasBase || shoes.length === 0) {
    return [];
  }

  const needsOuterwear = Boolean(input.weather && input.weather.feelsLike <= 14);
  const outerOptions =
    needsOuterwear && outerwear.length > 0 ? outerwear : [undefined, ...outerwear.slice(0, 2)];
  const accessoryOptions = [undefined, ...accessories.slice(0, 2)];
  const candidates: OutfitCandidate[] = [];

  for (const top of [...tops, ...onePieces]) {
    for (const bottom of top.slot === "one_piece" ? [undefined] : bottoms) {
      for (const shoe of shoes) {
        for (const outer of outerOptions) {
          for (const accessory of accessoryOptions) {
            const ids = [top.id, bottom?.id, shoe.id, outer?.id, accessory?.id].filter(
              (id): id is string => Boolean(id),
            );
            if (
              input.requiredItemIds &&
              ![...input.requiredItemIds].every((id) => ids.includes(id))
            ) {
              continue;
            }
            const signature = outfitSignature(ids);
            candidates.push(
              scoreOutfit({
                top,
                bottom,
                shoes: shoe,
                outerwear: outer,
                accessory,
                styleProfile: input.styleProfile,
                weather: input.weather,
                occasionFormality: input.occasionFormality,
                preferredStyles: input.preferredStyles,
                signature,
                recentOutfitSignatures: input.recentOutfitSignatures,
                dislikedItemIds: input.dislikedItemIds,
              }),
            );
          }
        }
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  const unique: OutfitCandidate[] = [];
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const key = outfitSignature(candidatePieces(candidate).map((piece) => piece.id));
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(candidate);
    if (unique.length >= 12) {
      break;
    }
  }

  return unique;
}
