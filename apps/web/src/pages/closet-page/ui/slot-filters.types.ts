import type { ClothingItem } from "@closet/shared";
import type { Filters } from "@closet/shared/wardrobe";
export type { Filters };
export type SlotFiltersProps = {
  items: ClothingItem[];
  filters: Filters;
  onApply: (filters: Filters) => void;
};
