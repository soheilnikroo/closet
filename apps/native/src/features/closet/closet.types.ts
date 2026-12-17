import type { ClothingItem, ClothingCategory } from "@closet/shared";

export type Clothes = { items: ClothingItem[]; categories: ClothingCategory[] };

export type ClosetProps = Clothes & { edit: (item: ClothingItem | "new") => void };
