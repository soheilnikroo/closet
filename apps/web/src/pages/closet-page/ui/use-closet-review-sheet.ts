import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ManualClothingDraft } from "@/pages/closet-page/ui/closet-add-sheet.types.js";
import type { ClosetReviewSheetProps } from "@/pages/closet-page/ui/closet-review-sheet.types.js";

export function useClosetReviewSheet({ garments, categories, onCorrect }: ClosetReviewSheetProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState<string | null>(null);
  const current = garments.find((g) => g.tempId === editing);
  function correct(draft: ManualClothingDraft) {
    if (!current) {
      return;
    }
    const type = categories.find((c) => c.id === draft.categoryId);
    if (!type) {
      return;
    }
    const same = type.slug === current.categorySlug;
    onCorrect({
      ...current,
      name: draft.name,
      categorySlug: type.slug,
      primaryColor: draft.primaryColor,
      colors: current.primaryColor === draft.primaryColor ? current.colors : [draft.primaryColor],
      size: draft.size ?? null,
      brand: draft.brand ?? null,
      labels: draft.labels,
      material: draft.material ?? null,
      fit: draft.fit ?? null,
      formality: draft.formality ?? null,
      warmthLevel: draft.warmthLevel ?? null,
      seasons: draft.seasons,
      ...(same ? {} : { pattern: null, styleTags: [] }),
      accepted: true,
    });
    setEditing(null);
  }
  return { t, setEditing, current, correct };
}
