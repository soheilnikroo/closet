import type { WardrobeGap } from "@closet/shared";
import { hasOutfitBasics } from "@closet/shared/wardrobe";

import { gapLabels } from "@/locales/discover.js";
import type { DiscoverService } from "@/modules/shopping/discover-service.types.js";
import { SAMPLE_PRODUCTS } from "@/modules/shopping/sample-products.js";
import type { WardrobeService } from "@/modules/wardrobe/wardrobe-service.js";
const gapRules = [
  { categorySlug: "jacket", priority: 1, ...gapLabels.jacket },
  { categorySlug: "loafers", priority: 2, ...gapLabels.loafers },
  { categorySlug: "shirt", priority: 3, ...gapLabels.shirt },
  { categorySlug: "trousers", priority: 4, ...gapLabels.trousers },
] satisfies WardrobeGap[];

export function createDiscoverService(
  wardrobeService: Pick<WardrobeService, "listItems">,
): DiscoverService {
  return {
    async getGaps(userId) {
      const items = await wardrobeService.listItems(userId);
      const slots = new Set(items.map((item) => item.slot));
      const slugs = new Set(items.map((item) => item.categorySlug));

      const gaps = gapRules.filter((rule) => !slugs.has(rule.categorySlug));
      if (items.length < 5 || !hasOutfitBasics(slots)) {
        gaps.unshift({ categorySlug: "basics", ...gapLabels.basics, priority: 1 });
      }
      const missingCategories = new Set(gaps.map((gap) => gap.categorySlug));
      return {
        gaps: gaps.slice(0, 5),
        products: [
          ...SAMPLE_PRODUCTS.filter((product) => missingCategories.has(product.categorySlug)),
          ...SAMPLE_PRODUCTS.filter((product) => !missingCategories.has(product.categorySlug)),
        ],
        itemCount: items.length,
      };
    },
  };
}

export type { DiscoverService } from "@/modules/shopping/discover-service.types.js";
