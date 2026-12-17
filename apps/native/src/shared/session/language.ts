import { getLocales } from "expo-localization";

import type { Language } from "./session";
import { storage } from "./storage";
export function language(): Language {
  const saved = storage.get("language");
  return saved === "fa-IR" || (!saved && getLocales()[0]?.languageCode === "fa")
    ? "fa-IR"
    : "en-GB";
}
