import { LANGUAGE_URLS, SEO_COPY } from "@/lib/seo";
import type { AppLocale } from "@/lib/types";

export function SeoContent({ locale }: { locale: AppLocale }) {
  const copy = SEO_COPY[locale];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "YasminType",
    url: LANGUAGE_URLS[locale],
    description: copy.description,
    inLanguage: locale,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <section className="seo-content" aria-labelledby="about-typing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <h2 id="about-typing">{copy.heading}</h2>
      <p>{copy.intro}</p>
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
      </nav>
    </section>
  );
}
