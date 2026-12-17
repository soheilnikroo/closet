import type { ShopCategory } from "@closet/shared";

export type ShopSuggestionsProps = {
  initialCategory?: ShopCategory;
  compact?: boolean;
  query?: string;
};
