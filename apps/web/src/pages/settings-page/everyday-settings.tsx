import type { SettingsPageSectionProps } from "@/pages/settings-page/settings-page.types.js";
import { BottomSheet, Button } from "@/shared/ui";
import { SelectField } from "@/shared/ui/select-field/select-field.js";

export function EverydaySettings({ state }: SettingsPageSectionProps) {
  const {
    t,
    i18n,
    profile,
    setProfile,
    style,
    preferences,
    chooseLanguage,
    cities,
    error,
    pending,
    editing,
    openEditor,
    closeEditor,
    save,
    city,
  } = state;
  if (!profile || !style || !preferences) {
    return null;
  }
  return (
    <>
      <button
        type="button"
        className="profile-edit-row md-state-layer"
        onClick={() => openEditor("everyday")}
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
            <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z" />
          </svg>
        </span>
        <span>
          <strong>{t("refine.everydaySettings")}</strong>
          <span>
            {[
              i18n.language.startsWith("fa") ? city?.nameFa : city?.name,
              i18n.language.startsWith("fa") ? t("locale.switchToFa") : t("locale.switchToEn"),
              t(profile.temperaturePreference === "fahrenheit" ? "app.fahrenheit" : "app.celsius"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
        <span aria-hidden="true" className="profile-row-arrow">
          ›
        </span>
      </button>
      <BottomSheet
        open={editing === "everyday"}
        title={t("refine.everydaySettings")}
        onClose={closeEditor}
      >
        <fieldset disabled={pending} className="min-w-0 border-0 p-0">
          <div className="space-y-5 pt-4">
            <SelectField
              label={t("experience.city")}
              value={profile.cityId ?? ""}
              onValueChange={(selectedValue) =>
                setProfile({ ...profile, cityId: selectedValue || null })
              }
            >
              <option value="">{t("experience.noCity")}</option>
              {cities.map((option) => (
                <option key={option.id} value={option.id}>
                  {i18n.language.startsWith("fa") ? option.nameFa : option.name}
                </option>
              ))}
            </SelectField>
            <SelectField
              label={t("experience.units")}
              value={profile.temperaturePreference}
              onValueChange={(selectedValue) =>
                setProfile({
                  ...profile,
                  temperaturePreference: selectedValue === "fahrenheit" ? "fahrenheit" : "celsius",
                })
              }
            >
              <option value="celsius">{t("app.celsius")}</option>
              <option value="fahrenheit">{t("app.fahrenheit")}</option>
            </SelectField>
            <SelectField
              label={t("experience.language")}
              value={preferences.locale}
              onValueChange={chooseLanguage}
            >
              <option value="en-GB">{t("locale.switchToEn")}</option>
              <option value="fa-IR">{t("locale.switchToFa")}</option>
            </SelectField>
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
