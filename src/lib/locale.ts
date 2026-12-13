import type { AppLocale } from "./types";

export const LOCALE_STORAGE_KEY = "yasmintype.locale";
export const SUPPORTED_LOCALES = ["en", "tr", "az"] as const;
export const LANGUAGE_NAMES: Record<AppLocale, string> = { en: "English", tr: "Türkçe", az: "Azərbaycanca" };

export function resolveLocale(saved: string | null, browserLanguage: string): AppLocale {
  if (saved === "en" || saved === "tr" || saved === "az") return saved;
  if (/^az(?:-|$)/i.test(browserLanguage)) return "az";
  return /^tr(?:-|$)/i.test(browserLanguage) ? "tr" : "en";
}

export function normalizeKey(key: string, locale: AppLocale): string {
  return key.normalize("NFC").toLocaleLowerCase(locale);
}
