import type { ClothingCategory, ClothingItem } from "@closet/shared";

import type { ClosetAddSheetProps } from "@/pages/closet-page/ui/closet-add-sheet.types.js";
import type { ReviewGarment } from "@/pages/closet-page/ui/closet-review-sheet.types.js";

export type ClosetManualWizardProps = Pick<
  ClosetAddSheetProps,
  "categories" | "busy" | "onCreate"
> & {
  initialCategory: ClothingCategory | null;
  item?: ClothingItem;
  detection?: ReviewGarment & { photo?: string | null };
  onBack: () => void;
};

import type { useClosetManualWizard } from "@/pages/closet-page/ui/use-closet-manual-wizard.js";
export type ClosetManualWizardSectionProps = { state: ReturnType<typeof useClosetManualWizard> };
