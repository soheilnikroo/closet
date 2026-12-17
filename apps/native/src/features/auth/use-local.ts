import { resources } from "@closet/shared/copy";
import { randomUUID } from "expo-crypto";
import { useMemo, useState } from "react";

import type { Profile } from "@/features/auth/local.types";
import { readProfiles } from "@/features/auth/local.utils";
import { language } from "@/shared/session/language";
import { storage } from "@/shared/session/storage";

export function useLocal() {
  const [lang, setLang] = useState(language);
  const c = resources[lang].translation;
  const [profiles, setProfiles] = useState<Profile[]>(() => readProfiles(storage.get("profiles")));
  const [id, setId] = useState(() => storage.get("active") ?? "");
  const [name, setName] = useState("");

  function activate(next: string) {
    storage.set("active", next);
    setId(next);
  }

  const session = useMemo(
    () => ({
      id,
      token: async () => id,
      logout: async () => {
        storage.set("active", "");
        setId("");
      },
    }),
    [id],
  );

  const current = profiles.find((p) => p.id === id);

  function create(demo: boolean) {
    const profile = {
      demo,
      id: "mock:local-" + randomUUID(),
      name: demo ? c.app.demo : name.trim(),
    };
    const list = [profile, ...profiles];
    storage.set("profiles", JSON.stringify(list));
    setProfiles(list);
    activate(profile.id);
    setName("");
  }
  function toggleLanguage() {
    const next = lang === "fa-IR" ? "en-GB" : "fa-IR";
    storage.set("language", next);
    setLang(next);
  }
  return {
    lang,
    toggleLanguage,
    c,
    profiles,
    id,
    name,
    setName,
    activate,
    session,
    current,
    create,
  };
}
