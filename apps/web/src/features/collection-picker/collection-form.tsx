import { useTranslation } from "react-i18next";

import type { CollectionFormProps } from "@/features/collection-picker/collection-form.types.js";
import { useCollectionForm } from "@/features/collection-picker/use-collection-form.js";
import { Button, TextField } from "@/shared/ui";
import { SelectField } from "@/shared/ui/select-field/select-field.js";

export function CollectionForm({ initial, busy, submitLabel, onSubmit }: CollectionFormProps) {
  const { t } = useTranslation();
  const { value, setValue, error, submit, chooseSeason, seasons, colors } = useCollectionForm(
    initial,
    onSubmit,
  );
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <TextField
        label={t("collections.name")}
        autoComplete="off"
        maxLength={80}
        required
        value={value.name}
        onChange={(event) => setValue({ ...value, name: event.target.value })}
        errorText={error || undefined}
      />

      <details className="collection-form-options">
        <summary className="md-state-layer md-label-large min-h-12 cursor-pointer py-3 text-primary">
          {t("collections.customize")}
        </summary>
        <div className="space-y-4 pb-4">
          <label className="md-body-medium block text-on-surface-variant">
            {t("collections.description")}
            <textarea
              className="field-control mt-2 min-h-28 w-full resize-y py-3"
              maxLength={500}
              value={value.description ?? ""}
              onChange={(event) => setValue({ ...value, description: event.target.value })}
            />
          </label>
          <TextField
            label={t("collections.occasion")}
            maxLength={80}
            value={value.occasion ?? ""}
            onChange={(event) => setValue({ ...value, occasion: event.target.value })}
          />
          <SelectField
            label={t("collections.season")}
            value={value.season ?? "any"}
            onValueChange={chooseSeason}
          >
            {seasons.map((season) => (
              <option key={season} value={season}>
                {t(`collections.seasons.${season}`)}
              </option>
            ))}
          </SelectField>
          <fieldset>
            <legend className="md-body-medium mb-2">{t("collections.color")}</legend>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-pressed={value.color === color}
                  onClick={() => setValue({ ...value, color })}
                  className={`md-state-layer collection-${color} md-label-large min-h-12 rounded-full border px-4 ${value.color === color ? "border-primary ring-2 ring-primary" : "border-transparent"}`}
                >
                  {t(`collections.colors.${color}`)}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </details>
      <Button fullWidth size="lg" type="submit" disabled={busy || !value.name.trim()}>
        {busy ? t("experience.loading") : submitLabel}
      </Button>
    </form>
  );
}
