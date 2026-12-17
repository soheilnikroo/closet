import type { SettingsPageSectionProps } from "@/pages/settings-page/settings-page.types.js";
import { styles } from "@/pages/settings-page/settings-page.utils.js";
import { BottomSheet, Button } from "@/shared/ui";
import { ClothingChoices } from "@/shared/ui/clothing-preference.js";
import { SelectField } from "@/shared/ui/select-field/select-field.js";

export function StyleSettings({ state }: SettingsPageSectionProps) {
  const {
    t,
    profile,
    style,
    setStyle,
    chooseFit,
    toggleStyle,
    preferences,
    error,
    pending,
    editing,
    openEditor,
    closeEditor,
    save,
  } = state;
  if (!profile || !style || !preferences) {
    return null;
  }
  const styleLabels = style.preferredStyles.map((value) => {
    const key = value === "smart_casual" ? "smartCasual" : value;
    return t("onboarding.styles." + key);
  });
  const styleSummary = styleLabels.length ? styleLabels.join(" · ") : t("refine.styleHint");
  return (
    <>
      <button
        type="button"
        className="profile-edit-row md-state-layer"
        onClick={() => openEditor("style")}
      >
        <span className="profile-row-icon" aria-hidden="true">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.7"
          >
            <path d="M9 6q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Zm9-4q.5 4 4 4.5-3.5.5-4 4.5-.5-4-4-4.5Q17.5 6 18 2Z" />
          </svg>
        </span>
        <span>
          <strong>{t("experience.yourStyle")}</strong>
          <span>{styleSummary}</span>
        </span>
        <span aria-hidden="true" className="profile-row-arrow">
          ›
        </span>
      </button>
      <BottomSheet
        open={editing === "style"}
        title={t("experience.yourStyle")}
        onClose={closeEditor}
      >
        <fieldset disabled={pending} className="min-w-0 border-0 p-0">
          <div className="space-y-4 pt-4">
            <ClothingChoices
              value={style.clothingPreference ?? "all"}
              choose={(clothingPreference) => setStyle({ ...style, clothingPreference })}
            />
            <div className="flex flex-wrap gap-2">
              {styles.map((value) => (
                <Button
                  key={value}
                  variant={style.preferredStyles.includes(value) ? "filled" : "outlined"}
                  size="sm"
                  aria-pressed={style.preferredStyles.includes(value)}
                  onClick={() => toggleStyle(value)}
                >
                  {t(
                    `onboarding.styles.${value === "smart_casual" ? "smartCasual" : value}`,
                    value.replaceAll("_", " "),
                  )}
                </Button>
              ))}
            </div>
            <SelectField
              label={t("experience.fit")}
              value={style.preferredFits[0] ?? "regular"}
              onValueChange={chooseFit}
            >
              {["regular", "oversized", "fitted"].map((fit) => (
                <option key={fit} value={fit}>
                  {t(`experience.${fit}`)}
                </option>
              ))}
            </SelectField>
            <label className="flex min-h-12 items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={style.comfortPriority ?? false}
                onChange={(e) => setStyle({ ...style, comfortPriority: e.target.checked })}
                className="size-5 accent-primary"
              />
              {t("experience.comfort")}
            </label>
          </div>

          <p role="alert" className="mt-3 text-sm text-error empty:hidden">
            {error}
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="text" onClick={closeEditor}>
              {t("profileEdit.cancel")}
            </Button>
            <Button fullWidth disabled={pending} onClick={save}>
              {pending ? t("experience.saving") : t("profileEdit.save")}
            </Button>
          </div>
        </fieldset>
      </BottomSheet>
    </>
  );
}
