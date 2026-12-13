import type { AppLocale } from "./types";

export const LOCALE_STORAGE_KEY = "yasmintype.locale";
export const SUPPORTED_LOCALES = ["en", "tr", "az", "es"] as const;
export const LANGUAGE_NAMES: Record<AppLocale, string> = { en: "English", tr: "Türkçe", az: "Azərbaycanca", es: "Español" };

export function resolveLocale(saved: string | null, browserLanguage: string): AppLocale {
  if (saved === "en" || saved === "tr" || saved === "az" || saved === "es") return saved;

  const primaryLanguage = (browserLanguage || "")
    .split(",")[0]
    .trim()
    .toLowerCase()
    .split("-")[0];

  if (primaryLanguage === "az") return "az";
  if (primaryLanguage === "es") return "es";
  if (primaryLanguage === "tr") return "tr";
  return "en";
}

export function normalizeKey(key: string, locale: AppLocale): string {
  return key.normalize("NFC").toLocaleLowerCase(locale);
}
