import {
  meResponseSchema,
  fitPreferenceSchema,
  preferencesSchema,
  type StyleTag,
  userProfileResponseSchema,
  styleProfileResponseSchema,
  preferencesResponseSchema,
  citySchema,
} from "@closet/shared";
import type { City, Preferences, StyleProfile, UserProfile } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { useEffect, useState, useTransition } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import type { SettingsSnapshot } from "@/pages/settings-page/use-settings-page.types.js";
import { useApiClient } from "@/shared/hooks";
import { useAppNavigate } from "@/shared/hooks/use-app-navigate.js";
import { changeLocale } from "@/shared/i18n";
import { profileName } from "@/shared/lib/profile-name.js";

export function useSettingsPage() {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const navigate = useAppNavigate();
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
  const [snapshot, setSnapshot] = useState<SettingsSnapshot | null>(null);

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
          setError(requestErrorMessage(err, i18n.language));
        }
      });
    return () => {
      active = false;
    };
  }, [api, i18n.language, revision]);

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
            clothingPreference: style.clothingPreference,
            preferredStyles: style.preferredStyles,
            preferredFits: style.preferredFits,
            comfortPriority: style.comfortPriority,
          });
        } else {
          await api.updatePreferences({
            silhouette: preferences.silhouette,
          });
        }
        setEditing(null);
        setMessage("settingsSaved");
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  const name = profileName(displayName);
  const city = cities.find((entry) => entry.id === profile?.cityId);
  function seedDemo() {
    startTransition(async () => {
      setError("");
      try {
        await api.seedDemo();
        setMessage("demoReady");
        setRevision(revision + 1);
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }
  function chooseFit(value: string) {
    const result = fitPreferenceSchema.safeParse(value);
    if (style && result.success) {
      setStyle({ ...style, preferredFits: [result.data] });
    }
  }
  function toggleStyle(value: StyleTag) {
    if (!style) {
      return;
    }
    const current = style.preferredStyles;
    const preferredStyles = current.includes(value)
      ? current.filter((tag) => tag !== value)
      : [...current, value];
    setStyle({ ...style, preferredStyles });
  }
  function chooseLanguage(value: string) {
    const result = preferencesSchema.shape.locale.safeParse(value);
    if (preferences && result.success) {
      setPreferences({ ...preferences, locale: result.data });
    }
  }
  function chooseSilhouette(value: string) {
    const result = preferencesSchema.shape.silhouette.safeParse(value);
    if (preferences && result.success) {
      setPreferences({ ...preferences, silhouette: result.data });
    }
  }
  return {
    chooseFit,
    toggleStyle,
    chooseLanguage,
    chooseSilhouette,
    seedDemo,
    t,
    i18n,
    navigate,
    profile,
    setProfile,
    style,
    setStyle,
    preferences,
    cities,
    error,
    message,
    pending,
    revision,
    setRevision,
    setDisplayName,
    editing,
    openEditor,
    closeEditor,
    save,
    name,
    city,
  };
}
