import type { AppLocale } from "./types";

export const LOCALE_STORAGE_KEY = "yasmintype.locale";
export const SUPPORTED_LOCALES = ["en", "tr", "az", "es", "id", "ms", "fil"] as const satisfies readonly AppLocale[];
export const LANGUAGE_NAMES: Record<AppLocale, string> = {
  en: "English", tr: "Türkçe", az: "Azərbaycanca", es: "Español",
  id: "Bahasa Indonesia", ms: "Bahasa Melayu", fil: "Filipino",
};

function isLocale(value: string | null): value is AppLocale {
  return SUPPORTED_LOCALES.some((locale) => locale === value);
}

export function resolveLocale(saved: string | null, browserLanguage: string): AppLocale {
  if (isLocale(saved)) return saved;

  const primaryLanguage = (browserLanguage || "")
    .split(",")[0]
    .trim()
    .toLowerCase()
    .split("-")[0];

  if (primaryLanguage === "tl") return "fil";
  if (isLocale(primaryLanguage)) return primaryLanguage;
  return "en";
}

export function normalizeKey(key: string, locale: AppLocale): string {
  return key.normalize("NFC").toLocaleLowerCase(locale);
}
