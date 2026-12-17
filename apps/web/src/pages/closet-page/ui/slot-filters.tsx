import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CLOSET_SLOTS, MANUAL_SEASONS } from "@/pages/closet-page/closet-page.constants.js";
import type { SlotFiltersProps, Filters } from "@/pages/closet-page/ui/slot-filters.types.js";
import { clothingColor } from "@/shared/lib/clothing-color.js";
import { BottomSheet, Button } from "@/shared/ui";

export function SlotFilters({ items, filters, onApply }: SlotFiltersProps) {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState<Filters | null>(null);
  const active = Object.values(filters).filter(Boolean).length;
  function choices<K extends keyof Filters>(
    key: K,
    label: string,
    values: readonly NonNullable<Filters[K]>[],
    name: (v: NonNullable<Filters[K]>) => string,
  ) {
    if (!values.length) {
      return null;
    }
    return (
      <fieldset>
        <legend>{label}</legend>
        <div className="option-chips">
          {values.map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={draft?.[key] === value}
              onClick={() =>
                setDraft({ ...draft, [key]: draft?.[key] === value ? undefined : value })
              }
            >
              {key === "color" && <i style={{ backgroundColor: clothingColor(value) }} />}
              <bdi>{name(value)}</bdi>
            </button>
          ))}
        </div>
      </fieldset>
    );
  }
  return (
    <>
      <button
        className="category-choice"
        aria-haspopup="dialog"
        type="button"
        aria-expanded={!!draft}
        onClick={() => setDraft(filters)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7h6m4 0h8M3 17h11m4 0h3" />
          <circle cx="11" cy="7" r="2" />
          <circle cx="16" cy="17" r="2" />
        </svg>
        {t("studio.filters")}
        {active > 0 && " · " + active.toLocaleString(i18n.language)}
      </button>
      <BottomSheet title={t("studio.filters")} open={!!draft} onClose={() => setDraft(null)}>
        <div className="closet-facets">
          {choices("slot", t("studio.category"), CLOSET_SLOTS, (slot) => t("closet.slots." + slot))}
          {choices(
            "color",
            t("deck.colour"),
            [...new Set(items.flatMap((item) => [item.primaryColor, ...item.colors]))],
            (color) => t("closet.colors." + color, color),
          )}
          {choices("season", t("studio.season"), MANUAL_SEASONS, (season) =>
            t("closet.seasons." + season),
          )}
          {choices(
            "brand",
            t("experience.brand"),
            [...new Set(items.flatMap((item) => (item.brand ? [item.brand] : [])))].toSorted(),
            (brand) => brand,
          )}
          {choices("sort", t("studio.order"), ["new", "az", "unused"], (sort) =>
            t("studio." + sort),
          )}
        </div>
        <div className="garment-footer">
          <Button variant="text" onClick={() => setDraft({})}>
            {t("studio.reset")}
          </Button>
          <Button
            fullWidth
            onClick={() => {
              onApply(draft ?? {});
              setDraft(null);
            }}
          >
            {t("garment.apply")}
          </Button>
        </div>
      </BottomSheet>
    </>
  );
}
