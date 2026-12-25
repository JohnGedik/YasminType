import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { PRACTICE_GUIDE_URL, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free typing practice in seven languages | YasminType",
  description: "Choose English, Turkish, Azerbaijani, Spanish, Indonesian, Malay, or Filipino typing practice and learn how to get started.",
  alternates: { canonical: PRACTICE_GUIDE_URL },
  openGraph: {
    type: "website",
    siteName: "YasminType",
    url: PRACTICE_GUIDE_URL,
    title: "Free typing practice in seven languages | YasminType",
    description: "Practice touch typing in English, Turkish, Azerbaijani, Spanish, Indonesian, Malay, and Filipino.",
    images: [{ url: `${SITE_URL}/share-image`, width: 1200, height: 630, alt: "YasminType" }],
  },
};

const languages = [
  { code: "en", name: "English", layout: "English QWERTY", text: "Start with F and J and build familiarity with the English keyboard." },
  { code: "tr", name: "Türkçe", layout: "Turkish Q", text: "Practice Turkish letters with the Turkish Q keyboard layout." },
  { code: "az", name: "Azərbaycanca", layout: "Azerbaijani Latin Q", text: "Practice the Azerbaijani Latin Q layout, including its language-specific letters." },
  { code: "es", name: "Español", layout: "Spanish", text: "Practice Spanish typing with the Spanish keyboard layout." },
  { code: "id", name: "Bahasa Indonesia", layout: "QWERTY", text: "Practice Indonesian words with a QWERTY keyboard." },
  { code: "ms", name: "Bahasa Melayu", layout: "QWERTY", text: "Practice Malay words with a QWERTY keyboard." },
  { code: "fil", name: "Filipino", layout: "QWERTY", text: "Practice Filipino words with a QWERTY keyboard. Use US International or another input method for ñ." },
] as const;

export default function PracticeGuide() {
  return (
    <main className="practice-guide">
      <header><Link href="/"><BrandMark /></Link></header>
      <h1>Free touch typing practice in seven languages</h1>
      <p>Choose a language and select the matching keyboard layout on your device. Your progress is saved separately for each language.</p>
      <h2>Choose your language</h2>
      <ul>
        {languages.map((language) => (
          <li key={language.code}>
            <h3><a href={`/${language.code}`} hrefLang={language.code} lang={language.code}>{language.name}</a> — {language.layout}</h3>
            <p>{language.text}</p>
          </li>
        ))}
      </ul>
      <h2>How to practice</h2>
      <p>Place your index fingers on F and J, look at the lesson text, and type at a comfortable pace. Focus on accuracy first; the lessons introduce additional keys gradually. The application measures speed and accuracy and offers focused practice for missed keys.</p>
      <p>Guest practice is free and does not require an account. You can export your progress or optionally sign in when account sync is configured.</p>
    </main>
  );
}
