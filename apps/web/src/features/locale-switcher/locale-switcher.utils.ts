import { isSupportedLocale, type SupportedLocale } from "@closet/shared";

export function resolveCurrentLocale(language: string): SupportedLocale {
  if (isSupportedLocale(language)) {
    return language;
  }
  return "en-GB";
}
