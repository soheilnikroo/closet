import type { UpdateClothingItemRequest, ClothingCategory } from "@closet/shared";

export type Details = Pick<
  UpdateClothingItemRequest,
  "fit" | "formality" | "warmthLevel" | "material" | "brand" | "size"
>;
export type ClothingDetailsProps = {
  category: ClothingCategory;
  value: Details;
  onChange: (value: Details) => void;
};
