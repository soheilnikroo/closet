import type { ClothingItem } from "@closet/shared";
export type GarmentTileProps = {
  item: ClothingItem;
  label: string;
  columns: number;
  open: (item: ClothingItem) => void;
};
