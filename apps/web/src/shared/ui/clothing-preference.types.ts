import type { ClothingPreference } from "@closet/shared/wardrobe";

export type ClothingChoicesProps = {
  value: ClothingPreference;
  choose: (preference: ClothingPreference) => void;
  disabled?: boolean;
};
