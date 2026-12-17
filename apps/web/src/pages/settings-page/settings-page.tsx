import { ProfileExit, ProfileIdentity } from "@/pages/settings-page/profile-identity.js";
import { isClerkEnabled } from "@/shared/config";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";
import { AppShell } from "@/widgets/app-shell";

import { EverydaySettings } from "./everyday-settings.js";
import { PreviewSettings } from "./preview-settings.js";
import { StyleSettings } from "./style-settings.js";
import { useSettingsPage } from "./use-settings-page.js";

export function SettingsPage() {
  const state = useSettingsPage();
  const {
    seedDemo,
    t,
    navigate,
    profile,
    style,
    preferences,
    error,
    message,
    pending,
    revision,
    setRevision,
    setDisplayName,
    editing,
    name,
  } = state;
  return (
    <AppShell title={t("experience.settings")}>
      <div className="settings-layout">
        <ProfileIdentity name={name} onChange={setDisplayName} />
        {profile && !profile.onboardingCompleted ? (
          <Button variant="tonal" fullWidth onClick={() => navigate("/onboarding")}>
            {t("welcomeAuth.setup")}
          </Button>
        ) : null}
        <p role="alert" className="text-sm text-error empty:hidden">
          {editing ? null : error}
        </p>
        {error && (!profile || !style || !preferences) ? (
          <Button onClick={() => setRevision(revision + 1)}>{t("experience.retry")}</Button>
        ) : null}
        {!profile || !style || !preferences ? (
          error ? null : (
            <PageSkeleton variant="profile" label={t("experience.loading")} />
          )
        ) : (
          <>
            <EverydaySettings state={state} />

            <StyleSettings state={state} />

            <PreviewSettings state={state} />
          </>
        )}
        <p role="status" className="text-sm text-primary empty:hidden">
          {message ? t(`experience.${message}`) : null}
        </p>
        {!isClerkEnabled() ? (
          <details className="settings-group">
            <summary>{t("experience.demo")}</summary>
            <div className="space-y-3 pt-4">
              <p className="text-sm text-on-surface-variant">{t("experience.demoHint")}</p>
              <Button variant="tonal" fullWidth disabled={pending} onClick={seedDemo}>
                {t("experience.demoButton")}
              </Button>
            </div>
          </details>
        ) : null}
        <div className="profile-exit">
          <ProfileExit />
        </div>
      </div>
    </AppShell>
  );
}
