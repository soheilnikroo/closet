import type { Recommendation } from "@closet/shared";

export type CollectionPickerProps = {
  recommendation: Recommendation;
  action: "like" | "save";
  onClose: () => void;
  onSaved: (name: string, id: string) => void;
};
