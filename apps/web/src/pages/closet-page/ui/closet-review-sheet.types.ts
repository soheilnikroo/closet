import type { ClothingCategory, ConfirmMediaRequest } from "@closet/shared";

export type ReviewGarment = ConfirmMediaRequest["garments"][number];

export type ClosetReviewSheetProps = {
  open: boolean;
  error?: string | null;
  title: string;
  hint: string;
  confirmLabel: string;
  busy: boolean;
  photo?: string | null;
  garments: ReviewGarment[];
  categories: ClothingCategory[];
  onCorrect: (garment: ReviewGarment) => void;
  onClose: () => void;
  onToggle: (tempId: string) => void;
  onConfirm: () => void;
};
