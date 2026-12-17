import type { ClothingCategory, ClothingItem } from "@closet/shared";

import type { ManualClothingDraft } from "@/pages/closet-page/ui/closet-add-sheet.types.js";
export type ClosetItemSheetProps = {
  item: ClothingItem;
  categories: ClothingCategory[];
  busy: boolean;
  error?: string | null;
  onClose: () => void;
  onSave: (draft: ManualClothingDraft) => void;
  onDelete: () => void;
};
