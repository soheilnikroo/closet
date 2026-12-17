import type { OutfitCollection } from "@closet/shared";

export type OutfitBuilderProps = {
  collections: OutfitCollection[];
  target?: string;
  onClose: () => void;
  onSaved: (id: string) => void;
};
