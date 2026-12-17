import { seasonInk } from "@closet/shared/wardrobe";

import { MANUAL_SEASONS } from "@/pages/closet-page/closet-page.constants.js";
import { ClothingDetails } from "@/pages/closet-page/ui/clothing-details.js";
import { Button, TextField } from "@/shared/ui";
import { PieceIcon } from "@/shared/ui/piece-icon.js";

import { BrandField } from "./brand-field.js";
import type { ClosetManualWizardSectionProps } from "./closet-manual-wizard.types.js";

export function GarmentOptions({ state }: ClosetManualWizardSectionProps) {
  const {
    t,
    editing,
    review,
    category,
    seasons,
    labels,
    setLabels,
    draft,
    setDraft,
    details,
    setDetails,
    addLabel,
    chooseSeason,
  } = state;
  if (!category) {
    return null;
  }
  return (
    <>
      {!editing && !review ? null : (
        <>
          <BrandField
            value={details.brand ?? ""}
            onChange={(brand) => setDetails({ ...details, brand: brand || null })}
          />
          <details className="garment-options">
            <summary>
              {t("refine.optionalDetails")}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m5 7 5 5 5-5" />
              </svg>
            </summary>
            <div className="options-content">
              <fieldset>
                <legend>{t("closet.seasonQuestion")}</legend>
                <div className="option-chips">
                  {MANUAL_SEASONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={seasons.includes(s)}
                      onClick={() => chooseSeason(s)}
                    >
                      <PieceIcon name={s} ink={seasons.includes(s) ? "white" : seasonInk[s]} />
                      {t("closet.seasons." + s)}
                    </button>
                  ))}
                </div>
              </fieldset>
              <ClothingDetails category={category} value={details} onChange={setDetails} />
              <div>
                <div className="flex items-end gap-2">
                  <TextField
                    label={t("closet.labelPlaceholder")}
                    maxLength={32}
                    placeholder={t("garment.labelExample")}
                    value={draft}
                    disabled={labels.length >= 8}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                        event.preventDefault();
                        addLabel();
                      }
                    }}
                  />
                  <Button
                    variant="tonal"
                    disabled={!draft.trim() || labels.length >= 8}
                    onClick={addLabel}
                  >
                    {t("closet.addLabel")}
                  </Button>
                </div>
                <div className="option-chips">
                  {labels.map((label) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={t("garment.removeLabel", { label })}
                      onClick={() => setLabels(labels.filter((l) => l !== label))}
                    >
                      {label} ×
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </details>
        </>
      )}
    </>
  );
}
