import type { Filters } from "@closet/shared/wardrobe";
export type ClosetFiltersProps = {
  filters: Filters;
  setFilters: (next: Filters) => void;
  close: () => void;
  brands: string[];
};
