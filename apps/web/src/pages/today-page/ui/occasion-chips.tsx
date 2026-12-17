import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { OccasionChipsProps } from "@/pages/today-page/ui/occasion-chips.types.js";
import { localeLabel } from "@/shared/lib";
import { BottomSheet, Button } from "@/shared/ui";

export function OccasionChips({
  occasions,
  disabled,
  selectedOccasion,
  language,
  onSelect,
}: OccasionChipsProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const current = occasions.find((entry) => entry.slug === (selectedOccasion ?? "everyday"));
  return (
    <>
      <button
        className="occasion-choice"
        type="button"
        disabled={disabled || !occasions.length}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {current ? localeLabel(language, current.name, current.nameFa) : t("deck.occasion")}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <BottomSheet title={t("deck.occasion")} open={open} onClose={() => setOpen(false)}>
        <div className="choice-grid">
          {occasions.map((entry) => (
            <Button
              key={entry.id}
              variant={entry.id === current?.id ? "filled" : "tonal"}
              aria-pressed={entry.id === current?.id}
              onClick={() => {
                setOpen(false);
                onSelect(entry.slug);
              }}
            >
              {localeLabel(language, entry.name, entry.nameFa)}
            </Button>
          ))}
        </div>
      </BottomSheet>
    </>
  );
}
