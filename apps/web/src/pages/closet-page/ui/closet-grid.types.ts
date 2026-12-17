import type { ClothingItem } from "@closet/shared";

export type ClosetGridProps = {
  items: ClothingItem[];
  slotLabel: (item: ClothingItem) => string;
  onOpen: (item: ClothingItem) => void;
};
