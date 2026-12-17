import { getLocales } from "expo-localization";

import type { Language } from "@/shared/session/session";
import { storage } from "@/shared/session/storage";
export function language(): Language {
  const saved = storage.get("language");
  if (saved === "fa-IR" || (!saved && getLocales()[0]?.languageCode === "fa")) {
    return "fa-IR";
  }
  return "en-GB";
}
