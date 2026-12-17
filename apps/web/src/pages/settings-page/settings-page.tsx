import { EverydaySettings } from "@/pages/settings-page/everyday-settings.js";
import { PreviewSettings } from "@/pages/settings-page/preview-settings.js";
import { ProfileExit, ProfileIdentity } from "@/pages/settings-page/profile-identity.js";
import { StyleSettings } from "@/pages/settings-page/style-settings.js";
import { useSettingsPage } from "@/pages/settings-page/use-settings-page.js";
import { isClerkEnabled } from "@/shared/config";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";
import { AppShell } from "@/widgets/app-shell";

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
  const ready = Boolean(profile && style && preferences);
  return (
    <AppShell title={t("experience.settings")}>
      <div className="settings-layout">
        <ProfileIdentity name={name} onChange={setDisplayName} />
        {profile && !profile.onboardingCompleted && (
          <Button variant="tonal" fullWidth onClick={() => navigate("/onboarding")}>
            {t("welcomeAuth.setup")}
          </Button>
        )}
        <p role="alert" className="text-sm text-error empty:hidden">
          {!editing && error}
        </p>
        {error && (!profile || !style || !preferences) && (
          <Button onClick={() => setRevision(revision + 1)}>{t("experience.retry")}</Button>
        )}
        {!ready && !error && <PageSkeleton variant="profile" label={t("experience.loading")} />}
        {ready && (
          <>
            <EverydaySettings state={state} />

            <StyleSettings state={state} />

            <PreviewSettings state={state} />
          </>
        )}
        <p role="status" className="text-sm text-primary empty:hidden">
          {message && t(`experience.${message}`)}
        </p>
        {!isClerkEnabled() && (
          <details className="settings-group">
            <summary>{t("experience.demo")}</summary>
            <div className="space-y-3 pt-4">
              <p className="text-sm text-on-surface-variant">{t("experience.demoHint")}</p>
              <Button variant="tonal" fullWidth disabled={pending} onClick={seedDemo}>
                {t("experience.demoButton")}
              </Button>
            </div>
          </details>
        )}
        <div className="profile-exit">
          <ProfileExit />
        </div>
      </div>
    </AppShell>
  );
}
