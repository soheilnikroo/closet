import type { SupportedLocale, TextDirection } from "@/locales/supported-locales.types.js";
export const supportedLocales: readonly SupportedLocale[] = ["en-GB", "fa-IR"];

export const defaultLocale: SupportedLocale = "en-GB";

export function isSupportedLocale(value: string): value is SupportedLocale {
  return supportedLocales.some((locale) => locale === value);
}

export function getTextDirection(locale: SupportedLocale): TextDirection {
  if (locale === "fa-IR") {
    return "rtl";
  }
  return "ltr";
}

export type { SupportedLocale, TextDirection } from "@/locales/supported-locales.types.js";
