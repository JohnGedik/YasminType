import { LANGUAGE_URLS, SEO_COPY, SITE_URL } from "@/lib/seo";
import type { AppLocale } from "@/lib/types";
import { SUPPORTED_LOCALES } from "@/lib/locale";

export function SeoContent({ locale }: { locale: AppLocale }) {
  const copy = SEO_COPY[locale];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "YasminType",
        url: SITE_URL,
        inLanguage: SUPPORTED_LOCALES,
      },
      {
        "@type": "WebApplication",
        "@id": `${LANGUAGE_URLS[locale]}#app`,
        name: "YasminType",
        url: LANGUAGE_URLS[locale],
        description: copy.description,
        inLanguage: SUPPORTED_LOCALES,
        availableLanguage: [
          { "@type": "Language", name: "English", alternateName: "en" },
          { "@type": "Language", name: "Turkish", alternateName: "tr" },
          { "@type": "Language", name: "Azerbaijani", alternateName: "az" },
          { "@type": "Language", name: "Spanish", alternateName: "es" },
          { "@type": "Language", name: "Indonesian", alternateName: "id" },
          { "@type": "Language", name: "Malay", alternateName: "ms" },
          { "@type": "Language", name: "Filipino", alternateName: "fil" },
        ],
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        "@id": `${LANGUAGE_URLS[locale]}#faq`,
        mainEntity: copy.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };
  return (
    <section className="seo-content" aria-labelledby="about-typing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <h2 id="about-typing">{copy.heading}</h2>
      <p>{copy.intro}</p>
      <h3>{copy.guideTitle}</h3>
      <p>{copy.guide}</p>
      <h3>{copy.featuresTitle}</h3>
      <ul>{copy.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <h3>{copy.faqTitle}</h3>
      {copy.faqs.map((faq) => (
        <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>
      ))}
      <nav aria-label={{ en: "Practice languages", tr: "Alıştırma dilleri", az: "Məşq dilləri", es: "Idiomas de práctica", id: "Bahasa latihan", ms: "Bahasa latihan", fil: "Mga wika ng pagsasanay" }[locale]}>
        <a href="/en" hrefLang="en" lang="en">English typing practice</a>
        <a href="/tr" hrefLang="tr" lang="tr">Türkçe Q klavye alıştırması</a>
        <a href="/az" hrefLang="az" lang="az">Azərbaycanca Q klaviatura məşqi</a>
        <a href="/es" hrefLang="es" lang="es">Práctica de mecanografía en español</a>
        <a href="/id" hrefLang="id" lang="id">Latihan mengetik bahasa Indonesia</a>
        <a href="/ms" hrefLang="ms" lang="ms">Latihan menaip bahasa Melayu</a>
        <a href="/fil" hrefLang="fil" lang="fil">Pagsasanay sa pagta-type sa Filipino</a>
        <a href="/typing-practice" lang="en">Multilingual typing practice guide (English)</a>
      </nav>
    </section>
  );
}
