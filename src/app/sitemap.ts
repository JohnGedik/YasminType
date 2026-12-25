import type { MetadataRoute } from "next";
import { LANGUAGE_URLS } from "@/lib/seo";
import { SUPPORTED_LOCALES } from "@/lib/locale";

export default function sitemap(): MetadataRoute.Sitemap {
  return SUPPORTED_LOCALES.map((locale) => ({
    url: LANGUAGE_URLS[locale],
    changeFrequency: "monthly",
    priority: locale === "en" ? 1 : 0.9,
    alternates: { languages: LANGUAGE_URLS },
  }));
}
