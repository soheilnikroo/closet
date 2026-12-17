import type { ClothingCategory } from "@closet/shared";

export type Category = Pick<ClothingCategory, "slug" | "name" | "nameFa" | "slot" | "audience">;
