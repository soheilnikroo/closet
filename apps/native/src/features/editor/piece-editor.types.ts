import type { ClothingItem, ClothingCategory } from "@closet/shared";

export type PieceEditorProps = {
  item?: ClothingItem;
  categories: ClothingCategory[];
  saved: () => Promise<void>;
  close: () => void;
};

import type { usePieceEditor } from "@/features/editor/use-piece-editor";
export type PieceEditorSectionProps = { state: ReturnType<typeof usePieceEditor> };
