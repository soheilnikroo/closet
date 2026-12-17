import type { SupportedLocale, TextDirection } from "./supported-locales.types.js";
export const supportedLocales: readonly SupportedLocale[] = ["en-GB", "fa-IR"];

export const defaultLocale: SupportedLocale = "en-GB";

export function isSupportedLocale(value: string): value is SupportedLocale {
  return supportedLocales.some((locale) => locale === value);
}

export function getTextDirection(locale: SupportedLocale): TextDirection {
  return locale === "fa-IR" ? "rtl" : "ltr";
}

export type { SupportedLocale, TextDirection } from "./supported-locales.types.js";
