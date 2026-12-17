import { useTranslation } from "react-i18next";

import type { OutfitItemsGridProps } from "@/features/outfit-card/ui/outfit-items-grid.types.js";
import { garmentName } from "@/shared/lib/garment-name.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";

export function OutfitItemsGrid({ items, busy, onInspect, showNames }: OutfitItemsGridProps) {
  const { t, i18n } = useTranslation();
  return (
    <ul className="outfit-flatlay grid grid-cols-2 gap-3">
      {items.map((entry) => {
        const name = entry.item
          ? garmentName(entry.item, i18n.language)
          : t("closet.slots." + entry.role);
        const art = (
          <GarmentArt
            slot={entry.role}
            category={entry.item?.categorySlug}
            color={entry.item?.primaryColor}
            imageUrl={entry.item?.imageUrl}
            className="garment-drawing"
          />
        );
        return (
          <li key={entry.clothingItemId} data-piece={entry.role} className="outfit-piece min-w-0">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={t("deck.inspect", { name })}
              disabled={busy}
              onClick={() => onInspect(entry)}
            >
              {art}
              <span className={showNames ? "line-clamp-1 text-center text-xs" : "sr-only"}>
                {name}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
