import type { ClothingCategory, Season, UpdateClothingItemRequest } from "@closet/shared";

export type ManualClothingDraft = Pick<
  UpdateClothingItemRequest,
  "fit" | "formality" | "warmthLevel" | "material" | "brand" | "size"
> & {
  photoFile?: File;
  categoryId: string;
  name: string;
  primaryColor: string;
  seasons: Season[];
  labels: string[];
};
export type ClosetAddSheetProps = {
  open: boolean;
  busy: boolean;
  error: string | null;
  categories: ClothingCategory[];
  presetCategory: ClothingCategory | null;
  openManual: boolean;
  onClose: () => void;
  onUpload: (files: FileList | null) => void;
  onSample: () => void;
  onCreate: (draft: ManualClothingDraft) => void;
};
