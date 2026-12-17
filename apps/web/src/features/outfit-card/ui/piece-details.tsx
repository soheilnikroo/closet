import { useTranslation } from "react-i18next";

import type { PieceDetailsProps } from "@/features/outfit-card/ui/piece-details.types.js";
import { garmentName } from "@/shared/lib/garment-name.js";
import { BottomSheet, Button } from "@/shared/ui";
import { GarmentSummary } from "@/shared/ui/garment-summary.js";

export function PieceDetails({ entry, onClose, onReplace, busy }: PieceDetailsProps) {
  const { t, i18n } = useTranslation();
  const item = entry.item;
  const name = item ? garmentName(item, i18n.language) : t("closet.slots." + entry.role);
  return (
    <BottomSheet open title={name} onClose={onClose}>
      <div className="piece-details">
        <GarmentSummary item={item} slot={entry.role} />
        {onReplace && (
          <Button
            fullWidth
            size="lg"
            disabled={busy}
            onClick={() => {
              onClose();
              onReplace(entry);
            }}
          >
            <svg
              aria-hidden="true"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            >
              <path d="M4 8h16l-4-4M20 16H4l4 4" />
            </svg>
            {t("deck.swap")}
          </Button>
        )}
      </div>
    </BottomSheet>
  );
}
