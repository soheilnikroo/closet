import type { Filters } from "./wardrobe.js";
export type ClosetSearch = { query: string; filters: Filters };
export type ClosetState = ClosetSearch & {
  setQuery: (query: string) => void;
  setFilters: (filters: Filters) => void;
  clear: () => void;
};
