import {
  defaultLocale,
  getTextDirection,
  isSupportedLocale,
  type SupportedLocale,
} from "@closet/shared";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { resources } from "@/shared/i18n/resources.js";

const STORAGE_KEY = "closet.locale";

export function readStoredLocale(): SupportedLocale {
  if (typeof window === "undefined") {
    return defaultLocale;
  }

  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return defaultLocale;
  }
  if (stored && isSupportedLocale(stored)) {
    return stored;
  }

  return defaultLocale;
}

export function persistLocale(locale: SupportedLocale): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* Continue without persistence. */
  }
}

export function applyDocumentLocale(locale: SupportedLocale): void {
  if (typeof document === "undefined") {
    return;
  }

  const { app, brand } = resources[locale].translation;
  document.title = app.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", app.description);
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", brand);
  document
    .querySelector('link[rel="manifest"]')
    ?.setAttribute(
      "href",
      locale === "fa-IR" ? "/manifest-fa.webmanifest" : "/manifest.webmanifest",
    );
  document.documentElement.lang = locale;
  document.documentElement.dir = getTextDirection(locale);
}

export async function initI18n(locale: SupportedLocale = readStoredLocale()): Promise<typeof i18n> {
  if (!i18n.isInitialized) {
    await i18n.use(initReactI18next).init({
      resources,
      lng: locale,
      fallbackLng: defaultLocale,
      interpolation: {
        escapeValue: false,
      },
    });
  } else {
    await i18n.changeLanguage(locale);
  }

  applyDocumentLocale(locale);
  return i18n;
}

export async function changeLocale(locale: SupportedLocale): Promise<void> {
  persistLocale(locale);
  applyDocumentLocale(locale);
  await i18n.changeLanguage(locale);
}

export { i18n };
