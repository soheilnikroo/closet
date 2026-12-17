import type { ClosetManualWizardSectionProps } from "@/pages/closet-page/ui/closet-manual-wizard.types.js";
import { clothingColor } from "@/shared/lib/clothing-color.js";

export function GarmentSwatches({ state }: ClosetManualWizardSectionProps) {
  const { t, editing, review, color, setColor, colorName, colorOptions } = state;

  return (
    <>
      {!review && (
        <>
          <div className="colour-heading">
            <h3>{t(editing ? "closet.colorQuestion" : "deck.colour")}</h3>
            <span aria-live="polite">{colorName}</span>
          </div>
          <div className="garment-swatches">
            {colorOptions.map((swatch) => (
              <button
                key={swatch}
                type="button"
                title={t("closet.colors." + swatch.toLowerCase(), swatch)}
                aria-label={t("closet.colors." + swatch.toLowerCase(), swatch)}
                aria-pressed={color === swatch}
                onClick={() => setColor(swatch)}
              >
                <span style={{ backgroundColor: clothingColor(swatch) }}>
                  {color === swatch && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 10 3 3 7-7" />
                    </svg>
                  )}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
