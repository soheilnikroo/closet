import { shopCategorySchema } from "@closet/shared";
import { useState } from "react";

import type { ListingProps } from "@/pages/discover-page/ui/listing.types.js";
import { isClerkEnabled } from "@/shared/config";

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
