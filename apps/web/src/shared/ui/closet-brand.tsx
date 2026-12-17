import { useTranslation } from "react-i18next";

import type { ClosetBrandProps } from "@/shared/ui/closet-brand.types.js";
import { ClosetMark } from "@/shared/ui/closet-mark.js";

export function ClosetBrand({ label }: ClosetBrandProps) {
  const { t } = useTranslation();
  const displayLabel = label ?? t("brand");
  return (
    <span className="closet-brand">
      <ClosetMark />
      <span>{displayLabel}</span>
    </span>
  );
}

export { ClosetMark } from "@/shared/ui/closet-mark.js";
