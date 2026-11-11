import {
  meResponseSchema,
  preferencesSchema,
  fitPreferenceSchema,
  userProfileResponseSchema,
  styleProfileResponseSchema,
  preferencesResponseSchema,
  citySchema,
} from "@closet/shared";
import type { City, Preferences, StyleProfile, UserProfile, StyleTag } from "@closet/shared";
import { useEffect, useState, useTransition } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { UserAuthControls } from "@/features/user-auth-controls";
import { isClerkEnabled } from "@/shared/config";
import { useApiClient } from "@/shared/hooks";
import { changeLocale } from "@/shared/i18n";
import { BottomSheet, Button } from "@/shared/ui";
import { SelectField } from "@/shared/ui/select-field/select-field.js";
import { PageSkeleton } from "@/shared/ui/skeleton.js";
import { AppShell } from "@/widgets/app-shell";

const styles: StyleTag[] = [
  "casual",
  "minimal",
  "classic",
  "smart_casual",
  "streetwear",
  "sporty",
  "formal",
];
export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const [profile, setProfile] = useState<UserProfile | null>(
    () =>
      api.cached("/v1/users/me/profile", (data) => userProfileResponseSchema.parse(data))
        ?.profile ?? null,
  );
  const [style, setStyle] = useState<StyleProfile | null>(
    () =>
      api.cached("/v1/users/me/style-profile", (data) => styleProfileResponseSchema.parse(data))
        ?.styleProfile ?? null,
  );
  const [preferences, setPreferences] = useState<Preferences | null>(
    () =>
      api.cached("/v1/users/me/preferences", (data) => preferencesResponseSchema.parse(data))
        ?.preferences ?? null,
  );
  const [cities, setCities] = useState<City[]>(
    () =>
      api.cached("/v1/cities", (data) => z.object({ cities: z.array(citySchema) }).parse(data))
        ?.cities ?? [],
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [revision, setRevision] = useState(0);
  const [displayName, setDisplayName] = useState(
    () =>
      api.cached("/v1/users/me", (data) => meResponseSchema.parse(data))?.user.displayName ?? "",
  );
  const [editing, setEditing] = useState<"everyday" | "style" | "preview" | null>(null);
  const [snapshot, setSnapshot] = useState<{
    profile: UserProfile;
    style: StyleProfile;
    preferences: Preferences;
  } | null>(null);
  function openEditor(group: "everyday" | "style" | "preview") {
    if (!profile || !style || !preferences) {
      return;
    }
    setSnapshot({ profile, style, preferences });
    setError("");
    setMessage("");
    setEditing(group);
  }
  function closeEditor() {
    if (pending) {
      return;
    }
    if (snapshot) {
      setProfile(snapshot.profile);
      setStyle(snapshot.style);
      setPreferences(snapshot.preferences);
    }
    setEditing(null);
    setError("");
  }
  useEffect(() => {
    let active = true;
    void api
      .getMe()
      .then(({ user }) => {
        if (active) {
          setDisplayName(user.displayName ?? "");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [api]);
  useEffect(() => {
    if (revision < 0) {
      return undefined;
    }
    let active = true;
    setError("");
    void Promise.all([
      api.getProfile(),
      api.getStyleProfile(),
      api.getPreferences(),
      api.listCities(),
    ])
      .then(([p, s, pref, list]) => {
        if (active) {
          setProfile(p.profile);
          setStyle(s.styleProfile);
          setPreferences(pref.preferences);
          setCities(list);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : t("common.error"));
        }
      });
    return () => {
      active = false;
    };
  }, [api, t, revision]);
  function save() {
    if (!profile || !style || !preferences) {
      return;
    }
    startTransition(async () => {
      setError("");
      setMessage("");
      try {
        if (editing === "everyday") {
          await api.updateProfile({
            cityId: profile.cityId,
            temperaturePreference: profile.temperaturePreference,
            preferredLanguage: preferences.locale,
          });
          await api.updatePreferences({ locale: preferences.locale });
          await changeLocale(preferences.locale);
        } else if (editing === "style") {
          await api.updateStyleProfile({
            preferredStyles: style.preferredStyles,
            preferredFits: style.preferredFits,
            comfortPriority: style.comfortPriority,
          });
        } else {
          await api.updatePreferences({
            heightBand: preferences.heightBand,
            silhouette: preferences.silhouette,
          });
        }
        setEditing(null);
        setMessage("settingsSaved");
      } catch (err) {
        setError(err instanceof Error ? err.message : t("common.error"));
      }
    });
  }
  return (
    <AppShell title={t("experience.settings")}>
      <div className="space-y-5">
        <div className="profile-identity">
          <span className="profile-avatar" aria-hidden="true">
            {displayName.trim().slice(0, 1).toLocaleUpperCase(i18n.language) || "✦"}
          </span>
          <div>
            <p className="eyebrow">{t("profileEdit.eyebrow")}</p>
            <h2>{displayName || t("experience.makeItYours")}</h2>
            <p className="intro-description">{t("profileEdit.hint")}</p>
          </div>
        </div>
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
            <button
              type="button"
              className="profile-edit-row md-state-layer"
              onClick={() => openEditor("everyday")}
            >
              <span className="profile-row-icon" aria-hidden="true">
                ◉
              </span>
              <span>
                <strong>{t("refine.everydaySettings")}</strong>
                <span>{t("refine.everydayHint")}</span>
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
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {i18n.language.startsWith("fa") ? city.nameFa : city.name}
                      </option>
                    ))}
                  </SelectField>
                  <SelectField
                    label={t("experience.units")}
                    value={profile.temperaturePreference}
                    onValueChange={(selectedValue) =>
                      setProfile({
                        ...profile,
                        temperaturePreference:
                          selectedValue === "fahrenheit" ? "fahrenheit" : "celsius",
                      })
                    }
                  >
                    <option value="celsius">°C</option>
                    <option value="fahrenheit">°F</option>
                  </SelectField>
                  <SelectField
                    label={t("experience.language")}
                    value={preferences.locale}
                    onValueChange={(selectedValue) =>
                      setPreferences({
                        ...preferences,
                        locale: preferencesSchema.shape.locale.parse(selectedValue),
                      })
                    }
                  >
                    <option value="en-GB">English</option>
                    <option value="fa-IR">فارسی</option>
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
            <button
              type="button"
              className="profile-edit-row md-state-layer"
              onClick={() => openEditor("style")}
            >
              <span className="profile-row-icon" aria-hidden="true">
                ✦
              </span>
              <span>
                <strong>{t("experience.yourStyle")}</strong>
                <span>
                  {style.preferredStyles.length
                    ? style.preferredStyles
                        .map((value) =>
                          t(
                            `onboarding.styles.${value === "smart_casual" ? "smartCasual" : value}`,
                          ),
                        )
                        .join(" · ")
                    : t("refine.styleHint")}
                </span>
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
                  <div className="flex flex-wrap gap-2">
                    {styles.map((value) => (
                      <Button
                        key={value}
                        variant={style.preferredStyles.includes(value) ? "filled" : "outlined"}
                        size="sm"
                        aria-pressed={style.preferredStyles.includes(value)}
                        onClick={() =>
                          setStyle({
                            ...style,
                            preferredStyles: style.preferredStyles.includes(value)
                              ? style.preferredStyles.filter((s) => s !== value)
                              : [...style.preferredStyles, value],
                          })
                        }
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
                    onValueChange={(selectedValue) =>
                      setStyle({
                        ...style,
                        preferredFits: [fitPreferenceSchema.parse(selectedValue)],
                      })
                    }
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
            <button
              type="button"
              className="profile-edit-row md-state-layer"
              onClick={() => openEditor("preview")}
            >
              <span className="profile-row-icon" aria-hidden="true">
                ◇
              </span>
              <span>
                <strong>{t("experience.previewProfile")}</strong>
                <span>{t("refine.optional")}</span>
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
                  <p className="text-sm text-on-surface-variant">{t("experience.bodyHint")}</p>
                  <SelectField
                    label={t("experience.height")}
                    value={preferences.heightBand}
                    onValueChange={(selectedValue) =>
                      setPreferences({
                        ...preferences,
                        heightBand: preferencesSchema.shape.heightBand.parse(selectedValue),
                      })
                    }
                  >
                    {["unspecified", "petite", "average", "tall"].map((height) => (
                      <option key={height} value={height}>
                        {t(`experience.${height}`)}
                      </option>
                    ))}
                  </SelectField>
                  <SelectField
                    label={t("experience.silhouette")}
                    value={preferences.silhouette}
                    onValueChange={(selectedValue) =>
                      setPreferences({
                        ...preferences,
                        silhouette: preferencesSchema.shape.silhouette.parse(selectedValue),
                      })
                    }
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
        )}
        <p role="status" className="text-sm text-primary empty:hidden">
          {message ? t(`experience.${message}`) : null}
        </p>
        {!isClerkEnabled() ? (
          <details className="settings-group">
            <summary>
              {t("experience.demo")}
              <span>{t("refine.optional")}</span>
            </summary>
            <div className="space-y-3 pt-4">
              <p className="text-sm text-on-surface-variant">{t("experience.demoHint")}</p>
              <Button
                variant="tonal"
                fullWidth
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    setError("");
                    try {
                      await api.seedDemo();
                      setMessage("demoReady");
                      setRevision(revision + 1);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : t("common.error"));
                    }
                  })
                }
              >
                {t("experience.demoButton")}
              </Button>
            </div>
          </details>
        ) : (
          <UserAuthControls />
        )}
      </div>
    </AppShell>
  );
}
