import type { AppLocale } from "./types";

export const LOCALE_STORAGE_KEY = "yasmintype.locale";

export function resolveLocale(saved: string | null, browserLanguage: string): AppLocale {
  if (saved === "en" || saved === "tr") return saved;
  return /^tr(?:-|$)/i.test(browserLanguage) ? "tr" : "en";
}

export function normalizeKey(key: string, locale: AppLocale): string {
  return key.normalize("NFC").toLocaleLowerCase(locale);
}
