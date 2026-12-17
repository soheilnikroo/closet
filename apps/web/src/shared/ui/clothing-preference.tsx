import { clothingPreferences } from "@closet/shared/wardrobe";
import { useTranslation } from "react-i18next";

import type { ClothingChoicesProps } from "@/shared/ui/clothing-preference.types.js";

export function ClothingChoices({ value, choose, disabled = false }: ClothingChoicesProps) {
  const { t } = useTranslation();
  return (
    <fieldset className="clothing-select" disabled={disabled}>
      <legend>{t("studio.clothingPreference")}</legend>
      <div>
        {clothingPreferences.map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={option === value}
            onClick={() => choose(option)}
          >
            {t("studio." + option)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
