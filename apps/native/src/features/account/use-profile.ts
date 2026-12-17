import type { City, StyleTag } from "@closet/shared";
import { type ClothingPreference } from "@closet/shared/wardrobe";
import { useEffect, useState } from "react";

import type { ProfileProps } from "@/features/account/profile.types";
import { useSession } from "@/shared/session/session";

export function useProfile({ setup = false, name, run, done }: ProfileProps) {
  const { api, c, fa, lang, setLang, session, offline } = useSession();
  const [city, setCity] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [search, setSearch] = useState("");
  const [preference, setPreference] = useState<ClothingPreference>("all");
  const [styles, setStyles] = useState<StyleTag[]>([]);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([api.getProfile(), api.getStyleProfile(), api.listCities()])
      .then(([p, style, availableCities]) => {
        if (active) {
          setPreference(style.styleProfile.clothingPreference ?? "all");
          setStyles(style.styleProfile.preferredStyles);
          setCity(p.profile.cityId);
          setCities(availableCities);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [api]);

  const selectedCity = cities.find((entry) => entry.id === city);
  const searchTerm = search.trim().toLowerCase();
  const matches = cities.filter(
    (entry) => entry.id !== city && (entry.name + entry.nameFa).toLowerCase().includes(searchTerm),
  );
  const options = selectedCity ? [selectedCity, ...matches.slice(0, 5)] : matches.slice(0, 6);

  function toggleStyle(tag: StyleTag) {
    setStyles((current) => {
      if (current.includes(tag)) {
        return current.filter((value) => value !== tag);
      }
      return [...current, tag];
    });
  }

  const save = (sample = false) =>
    run(async () => {
      if (name.trim()) {
        await api.updateMe({ displayName: name.trim(), locale: lang });
      }
      await api.updateStyleProfile({ preferredStyles: styles, clothingPreference: preference });
      if (sample) {
        await api.seedSampleCatalog();
      }
      await api.updateProfile({
        cityId: city,
        preferredLanguage: lang,
        ...(setup ? { onboardingCompleted: true, onboardingStep: "done" } : {}),
      });
      await done();
    });
  return {
    c,
    fa,
    setLang,
    logout: () => void session.logout().catch(() => setFailed(true)),
    offline,
    city,
    setCity,
    cities: options,
    search,
    setSearch,
    preference,
    setPreference,
    styles,
    toggleStyle,
    step,
    setStep,
    ready,
    failed,
    save,
  };
}
