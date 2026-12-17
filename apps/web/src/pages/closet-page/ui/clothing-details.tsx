import { fitPreferenceSchema, formalitySchema } from "@closet/shared";
import { pieceGuide } from "@closet/shared/wardrobe";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import type { ClothingDetailsProps } from "@/pages/closet-page/ui/clothing-details.types.js";
import { TextField } from "@/shared/ui";

const attributes: ("size" | "material")[] = ["size", "material"];

export function ClothingDetails({ category, value, onChange }: ClothingDetailsProps) {
  const { t } = useTranslation();
  const guide = pieceGuide(category, t("garment.oneSize"));
  const id = useId();

  return (
    <>
      {attributes.map((field) => {
        const isSize = field === "size";
        const options = isSize
          ? guide.sizes
          : guide.materials.map((key) => t("deck.materials." + key));
        const label = t("experience." + field);
        const current = value[field] ?? "";
        const set = (input: string) => onChange({ ...value, [field]: input || null });
        const help = id + field;
        return (
          <div className="piece-attribute" key={field}>
            <TextField
              label={label}
              aria-describedby={help}
              autoComplete="off"
              dir="auto"
              maxLength={isSize ? 32 : 120}
              placeholder={isSize ? guide.example : t("garment.mixExample")}
              value={current}
              onChange={(event) => set(event.target.value)}
            />
            <p id={help}>{t(isSize ? "garment.sizeHint" : "garment.fabricHint")}</p>
            <div className="option-chips" role="group" aria-label={label}>
              {options.map((option) => {
                const selected = current.trim().toLowerCase() === option.toLowerCase();
                return (
                  <button
                    type="button"
                    key={option}
                    dir="auto"
                    aria-pressed={selected}
                    onClick={() => set(selected ? "" : option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <fieldset>
        <legend>{t("deck.fit")}</legend>
        <div className="option-chips">
          {fitPreferenceSchema.options.map((fit) => (
            <button
              type="button"
              key={fit}
              aria-pressed={value.fit === fit}
              onClick={() => onChange({ ...value, fit: value.fit === fit ? null : fit })}
            >
              {t("experience." + fit)}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t("experience.formality")}</legend>
        <div className="option-chips">
          {formalitySchema.options.map((level) => (
            <button
              type="button"
              key={level}
              aria-pressed={value.formality === level}
              onClick={() =>
                onChange({ ...value, formality: value.formality === level ? null : level })
              }
            >
              {t("experience." + level)}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t("experience.warmth")}</legend>
        <div className="option-chips heat-scale">
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              type="button"
              aria-label={t("garment.heat" + level)}
              aria-pressed={value.warmthLevel === level}
              onClick={() =>
                onChange({ ...value, warmthLevel: value.warmthLevel === level ? null : level })
              }
            >
              {level}
            </button>
          ))}
        </div>
        <div className="heat-legend">
          <span>{t("experience.light")}</span>
          <span>{t("experience.warm")}</span>
        </div>
      </fieldset>
    </>
  );
}
