import {
  fitPreferenceSchema,
  formalitySchema,
  type UpdateClothingItemRequest,
} from "@closet/shared";
import { useTranslation } from "react-i18next";

import { TextField } from "@/shared/ui";
import { SelectField } from "@/shared/ui/select-field/select-field.js";

type Details = Pick<
  UpdateClothingItemRequest,
  "fit" | "formality" | "warmthLevel" | "material" | "brand" | "size"
>;
export function ClothingDetails({
  value,
  onChange,
}: {
  value: Details;
  onChange: (value: Details) => void;
}) {
  const { t } = useTranslation();
  return (
    <details className="clothing-details">
      <summary className="md-state-layer min-h-12 cursor-pointer py-3 text-sm font-semibold text-primary">
        {t("experience.moreDetails")}
      </summary>
      <div className="space-y-4 pt-3">
        <p className="text-sm text-on-surface-variant">{t("experience.detailsHint")}</p>
        <SelectField
          label={t("experience.fit")}
          value={value.fit ?? ""}
          onValueChange={(selectedValue) =>
            onChange({
              ...value,
              fit: selectedValue ? fitPreferenceSchema.parse(selectedValue) : null,
            })
          }
        >
          <option value="">{t("experience.unspecified")}</option>
          {fitPreferenceSchema.options.map((fit) => (
            <option key={fit} value={fit}>
              {t(`experience.${fit}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t("experience.formality")}
          value={value.formality ?? ""}
          onValueChange={(selectedValue) =>
            onChange({
              ...value,
              formality: selectedValue ? formalitySchema.parse(selectedValue) : null,
            })
          }
        >
          <option value="">{t("experience.unspecified")}</option>
          {formalitySchema.options.map((level) => (
            <option key={level} value={level}>
              {t(`experience.${level}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t("experience.warmth")}
          value={value.warmthLevel ?? ""}
          onValueChange={(selectedValue) =>
            onChange({ ...value, warmthLevel: selectedValue ? Number(selectedValue) : null })
          }
        >
          <option value="">{t("experience.unspecified")}</option>
          <option value="1">{t("experience.light")}</option>
          <option value="3">{t("experience.medium")}</option>
          <option value="5">{t("experience.warm")}</option>
        </SelectField>
        <TextField
          label={t("experience.material")}
          value={value.material ?? ""}
          onChange={(e) => onChange({ ...value, material: e.target.value || null })}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label={t("experience.brand")}
            value={value.brand ?? ""}
            onChange={(e) => onChange({ ...value, brand: e.target.value || null })}
          />
          <TextField
            label={t("experience.size")}
            value={value.size ?? ""}
            onChange={(e) => onChange({ ...value, size: e.target.value || null })}
          />
        </div>
      </div>
    </details>
  );
}
