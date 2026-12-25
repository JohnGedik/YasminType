import test from "node:test";
import assert from "node:assert/strict";
import { LANGUAGE_URLS, SEO_COPY } from "./seo.ts";

test("SEO copy identifies all supported typing languages", () => {
  for (const locale of ["en", "tr", "az", "es"]) {
    const copy = SEO_COPY[locale];
    assert.equal(copy.title.length > 0, true);
    assert.equal(copy.description.length > 0, true);
    assert.equal(copy.intro.includes(
      locale === "en" ? "English" :
      locale === "tr" ? "İngilizce" :
      locale === "az" ? "İngilis" :
      "inglés",
    ), true);
  }
});

test("language URLs provide canonical and hreflang targets", () => {
  assert.deepEqual(LANGUAGE_URLS, {
    en: "https://yasmin-type.app/en",
    tr: "https://yasmin-type.app/tr",
    az: "https://yasmin-type.app/az",
    es: "https://yasmin-type.app/es",
    id: "https://yasmin-type.app/id",
    ms: "https://yasmin-type.app/ms",
    fil: "https://yasmin-type.app/fil",
    "x-default": "https://yasmin-type.app",
  });

});

test("new languages have localized SEO content", () => {
  for (const [locale, term] of [["id", "Indonesia"], ["ms", "Melayu"], ["fil", "Filipino"]]) {
    assert.ok(SEO_COPY[locale].title.includes(term));
    assert.ok(SEO_COPY[locale].intro.includes(term));
    assert.ok(SEO_COPY[locale].faqs.length > 0);
  }
});
