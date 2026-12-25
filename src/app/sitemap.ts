import type { MetadataRoute } from "next";
import { CONTENT_LAST_UPDATED, LANGUAGE_URLS, PRACTICE_GUIDE_URL } from "@/lib/seo";
import { SUPPORTED_LOCALES } from "@/lib/locale";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...SUPPORTED_LOCALES.map((locale) => ({
      url: LANGUAGE_URLS[locale],
      lastModified: CONTENT_LAST_UPDATED,
      alternates: { languages: LANGUAGE_URLS },
    })),
    { url: PRACTICE_GUIDE_URL, lastModified: CONTENT_LAST_UPDATED },
  ];
}
