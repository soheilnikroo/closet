import type { ReviewGarment } from "@/pages/closet-page/ui/closet-review-sheet.types.js";

export type ReviewDraft = {
  mediaId: string;
  photo: string | null;
  garments: ReviewGarment[];
};
