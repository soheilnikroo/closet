import type { SettingsPageSectionProps } from "@/pages/settings-page/settings-page.types.js";
import { BottomSheet, Button } from "@/shared/ui";
import { SelectField } from "@/shared/ui/select-field/select-field.js";

export function PreviewSettings({ state }: SettingsPageSectionProps) {
  const {
    t,
    profile,
    style,
    preferences,
    chooseSilhouette,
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
  return (
    <>
      <button
        type="button"
        className="profile-edit-row md-state-layer"
        onClick={() => openEditor("preview")}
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
            <path d="M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 0 1-8 0Z" />
          </svg>
        </span>
        <span>
          <strong>{t("experience.previewProfile")}</strong>
          <span>{t("experience." + preferences.silhouette)}</span>
        </span>
        <span aria-hidden="true" className="profile-row-arrow">
          ›
        </span>
      </button>
      <BottomSheet
        open={editing === "preview"}
        title={t("experience.previewProfile")}
        onClose={closeEditor}
      >
        <fieldset disabled={pending} className="min-w-0 border-0 p-0">
          <div className="space-y-4 pt-4">
            <SelectField
              label={t("experience.silhouette")}
              value={preferences.silhouette}
              onValueChange={chooseSilhouette}
            >
              <option value="straight">{t("experience.straight")}</option>
              <option value="relaxed">{t("experience.relaxed")}</option>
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
