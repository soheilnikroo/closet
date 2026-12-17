import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ClosetItemSheetProps } from "@/pages/closet-page/ui/closet-item-sheet.types.js";
import { garmentName } from "@/shared/lib/garment-name.js";

export function useClosetItemSheet({ item, categories }: ClosetItemSheetProps) {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const name = garmentName(item, i18n.language);
  const category = categories.find((c) => c.id === item.categoryId);
  const categoryName = i18n.language.startsWith("fa") ? category?.nameFa : category?.name;
  const more = [
    categoryName ?? t("closet.slots." + item.slot),
    ...item.seasons.map((season) => t("closet.seasons." + season)),
    ...(item.labels ?? []),
  ];
  return { t, mode, setMode, name, category, more };
}
