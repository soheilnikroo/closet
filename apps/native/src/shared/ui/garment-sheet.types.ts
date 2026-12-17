import type { ClothingItem } from "@closet/shared";
export type GarmentSheetProps = {
  item: ClothingItem;
  category?: string;
  close: () => void;
  actionLabel: string;
  onAction: () => void;
};
