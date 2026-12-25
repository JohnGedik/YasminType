import { LANGUAGE_URLS, SEO_COPY, SITE_URL } from "@/lib/seo";
import type { AppLocale } from "@/lib/types";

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
        inLanguage: ["en", "tr", "az", "es"],
      },
      {
        "@type": "WebApplication",
        "@id": `${LANGUAGE_URLS[locale]}#app`,
        name: "YasminType",
        url: LANGUAGE_URLS[locale],
        description: copy.description,
        inLanguage: ["en", "tr", "az", "es"],
        availableLanguage: [
          { "@type": "Language", name: "English", alternateName: "en" },
          { "@type": "Language", name: "Turkish", alternateName: "tr" },
          { "@type": "Language", name: "Azerbaijani", alternateName: "az" },
          { "@type": "Language", name: "Spanish", alternateName: "es" },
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
      <nav aria-label={{ en: "Practice languages", tr: "Alıştırma dilleri", az: "Məşq dilləri", es: "Idiomas de práctica" }[locale]}>
        <a href="/en" hrefLang="en" lang="en">English typing practice</a>
        <a href="/tr" hrefLang="tr" lang="tr">Türkçe Q klavye alıştırması</a>
        <a href="/az" hrefLang="az" lang="az">Azərbaycanca Q klaviatura məşqi</a>
        <a href="/es" hrefLang="es" lang="es">Práctica de mecanografía en español</a>
        <a href="/typing-practice" lang="en">Multilingual typing practice guide (English)</a>
      </nav>
    </section>
  );
}
