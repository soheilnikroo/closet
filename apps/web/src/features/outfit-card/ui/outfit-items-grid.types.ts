import type { OutfitItem } from "@closet/shared";

export type OutfitItemsGridProps = {
  items: OutfitItem[];
  busy?: boolean;
  onInspect: (entry: OutfitItem) => void;
  showNames?: boolean;
};
