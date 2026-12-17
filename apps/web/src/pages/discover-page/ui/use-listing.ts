import { shopCategorySchema } from "@closet/shared";
import { useState } from "react";

import { isClerkEnabled } from "@/shared/config";

import type { ListingProps } from "./listing.types.js";

export function useListing({ product }: ListingProps) {
  const category = shopCategorySchema.safeParse(product.categorySlug);
  const [open, setOpen] = useState(false);
  return {
    offer: product.demoOffer,
    category: isClerkEnabled() && category.success ? category.data : null,
    open,
    toggle: () => setOpen((previous) => !previous),
  };
}
