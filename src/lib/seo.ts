import type { Metadata } from "next";
import type { AppLocale } from "./types";

export const SITE_URL = "https://yasmin-type.app";
export const CONTENT_LAST_UPDATED = "2026-12-25";
export const PRACTICE_GUIDE_URL = `${SITE_URL}/typing-practice`;
export const LANGUAGE_URLS = {
  en: `${SITE_URL}/en`,
  tr: `${SITE_URL}/tr`,
  az: `${SITE_URL}/az`,
  es: `${SITE_URL}/es`,
  "x-default": SITE_URL,
};

export const SEO_COPY = {
  en: {
    title: "YasminType | Multilingual Touch Typing in 4 Languages",
    description: "Practice touch typing in English, Turkish, Azerbaijani, and Spanish with free QWERTY lessons, guided drills, speed and accuracy tracking, and a virtual keyboard.",
    keywords: ["multilingual touch typing", "English typing practice", "Turkish Q typing", "Azerbaijani Latin Q typing", "Spanish typing practice", "free typing tutor"],
    heading: "Learn touch typing, one calm lesson at a time",
    intro: "YasminType is a free multilingual touch-typing tutor for English QWERTY, Turkish-Q, Azerbaijani Latin Q, and Spanish keyboards. Switch languages at any time and keep a separate learning path for each language.",
    guideTitle: "Getting started with English QWERTY",
    guide: "Select EN and the matching English QWERTY layout on your device. Begin with F and J on the home row, keep your eyes on the text, and build accuracy before trying to type faster. Each lesson adds keys to those you have already practiced.",
    featuresTitle: "Typing practice that grows with you",
    features: [
      "Progressive lessons introduce new keys and use only the keys you have learned.",
      "Track words per minute (WPM), accuracy, and mistakes as you type.",
      "Reach at least 95% accuracy and the lesson speed target to master a lesson; skip levels to practice ahead.",
      "Review missed keys and build confidence with focused practice.",
      "Keep progress in your browser, export a backup, or sign in optionally to sync your account.",
    ],
    faqTitle: "Frequently asked questions",
    faqs: [
      { question: "Is YasminType free?", answer: "Yes. You can practice typing for free without creating an account." },
      { question: "How is typing speed calculated?", answer: "WPM is the number of currently correct characters divided by five and active practice minutes. Mistakes still count against accuracy even when corrected." },
      { question: "Can I practice with a Turkish keyboard?", answer: "Yes. Choose TR for Turkish-Q lessons and select the Turkish-Q keyboard layout on your device." },
      { question: "Do I need to sign in?", answer: "No. Guest progress is saved in this browser. Optional sign-in lets you save progress to your account when account sync is configured." },
    ],
  },
  tr: {
    title: "Türkçe Q ve Çok Dilli On Parmak | YasminType",
    description: "İngilizce, Türkçe, Azerbaycanca ve İspanyolca on parmak yazma alıştırması yapın. Türkçe Q, QWERTY ve ücretsiz dersler, sanal klavye, hız ve doğruluk takibi sunar.",
    keywords: ["çoklu dil klavye çalışması", "Türkçe Q klavye", "İngilizce klavye çalışması", "Azerbaycanca klavye", "İspanyolca klavye", "ücretsiz yazma eğitimi"],
    heading: "On parmak yazmayı adım adım öğrenin",
    intro: "YasminType; İngilizce QWERTY, Türkçe Q, Azerbaycanca Latin Q ve İspanyolca klavyeler için ücretsiz çok dilli bir on parmak yazma uygulamasıdır. Dil değiştirin ve her dil için ayrı ilerleme izleyin.",
    guideTitle: "Türkçe Q klavyeyle başlayın",
    guide: "TR seçeneğini ve cihazınızda Türkçe Q klavye düzenini seçin. Temel sıradaki F ve J tuşlarıyla başlayın; hızlanmadan önce metne bakarak doğru yazmaya odaklanın. Dersler öğrendiğiniz tuşlara yenilerini ekler.",
    featuresTitle: "Sizinle birlikte gelişen klavye alıştırmaları",
    features: [
      "Seviyeler yeni tuşları adım adım tanıtır; alıştırmalarda yalnızca öğrendiğiniz tuşlar kullanılır.",
      "Yazarken dakikadaki kelime sayınızı (KDM), doğruluğunuzu ve hatalarınızı takip edin.",
      "Dersi başarmak için en az %95 doğruluğa ve hız hedefine ulaşın; ileri seviyelerde çalışmak için seviyeleri atlayın.",
      "Hatalı tuşları inceleyin ve odaklı alıştırmalarla kendinizi geliştirin.",
      "İlerlemenizi tarayıcıda saklayın, yedek indirin veya isterseniz giriş yaparak hesabınıza kaydedin.",
    ],
    faqTitle: "Sık sorulan sorular",
    faqs: [
      { question: "YasminType ücretsiz mi?", answer: "Evet. Hesap oluşturmadan ücretsiz klavye alıştırması yapabilirsiniz." },
      { question: "Yazma hızı nasıl hesaplanır?", answer: "Dakikadaki kelime sayısı, mevcut doğru karakter sayısının beşe ve aktif alıştırma dakikasına bölünmesiyle hesaplanır. Düzeltilen hatalar da doğruluk oranını etkiler." },
      { question: "Türkçe Q klavye ile çalışabilir miyim?", answer: "Evet. Türkçe Q dersleri için TR seçeneğini ve cihazınızda Türkçe Q klavye düzenini seçin." },
      { question: "Giriş yapmam gerekiyor mu?", answer: "Hayır. Misafir ilerlemesi bu tarayıcıya kaydedilir. Hesap eşitleme ayarlandığında isteğe bağlı giriş yaparak ilerlemenizi hesabınıza kaydedebilirsiniz." },
    ],
  },
  az: {
    title: "Azərbaycan və Çoxdilli Yazı Məşqi | YasminType",
    description: "İngilis, türk, Azərbaycan və ispan dillərində onbarmaq yazma məşqi edin. Pulsuz klaviatura dərsləri, sürət, dəqiqlik və virtual klaviatura.",
    keywords: ["çoxdilli onbarmaq yazı", "Azərbaycan Latin Q klaviatura", "İngilis dilində yazı", "Türk Q klaviatura", "İspan dilində yazı", "pulsuz yazı dərsi"],
    heading: "Onbarmaq yazmağı addım-addım öyrənin",
    intro: "YasminType İngilis QWERTY, Türk Q, Azərbaycan Latin Q və İspan klaviaturaları üçün pulsuz çoxdilli onbarmaq yazı tətbiqidir. Dilləri istənilən vaxt dəyişin və hər dil üçün ayrıca irəliləyiş izləyin.",
    guideTitle: "Azərbaycan Latin Q klaviaturası ilə başlayın",
    guide: "AZ seçin və cihazınızda Azərbaycan (Latın) Q klaviatura düzülüşünü aktiv edin. Əsas sıradakı F və J düymələrindən başlayın; sürəti artırmazdan əvvəl mətnə baxaraq dəqiq yazmağa diqqət edin. Dərslər öyrəndiyiniz düymələrə yenilərini əlavə edir.",
    featuresTitle: "Sizinlə birlikdə inkişaf edən məşqlər",
    features: [
      "Dərslər yeni düymələri addım-addım təqdim edir və yalnız öyrəndiyiniz düymələrdən istifadə edir.",
      "Yazarkən dəqiqədə söz sayını, dəqiqliyi və səhvləri izləyin.",
      "Dərsi mənimsəmək üçün ən azı 95% dəqiqliyə və sürət hədəfinə çatın; irəli səviyyədə məşq üçün səviyyələri keçin.",
      "Səhv yazılmış düymələri nəzərdən keçirin və hədəfli məşqlərlə inkişaf edin.",
      "İrəliləyişinizi brauzerdə saxlayın, ehtiyat nüsxə endirin və ya hesabınıza daxil olun.",
    ],
    faqTitle: "Tez-tez verilən suallar",
    faqs: [
      { question: "YasminType pulsuzdur?", answer: "Bəli. Hesab yaratmadan pulsuz yazı məşqi edə bilərsiniz." },
      { question: "Yazı sürəti necə hesablanır?", answer: "Dəqiqədə söz sayı cari düzgün simvolların sayının beşə və aktiv məşq dəqiqələrinə bölünməsi ilə hesablanır. Düzəldilmiş səhvlər də dəqiqliyə təsir edir." },
      { question: "Hansı Azərbaycan klaviaturası dəstəklənir?", answer: "Azərbaycan (Latın) Q klaviaturası dəstəklənir. AZ seçin və cihazınızda bu düzülüşü aktiv edin. Ə, İ, ı, Ğ, Ö, Ü, Ç və Ş hərfləri üçün ayrıca məşqlər var." },
      { question: "Hesaba daxil olmalıyam?", answer: "Xeyr. Qonaq irəliləyişi bu brauzerdə saxlanılır. Hesab sinxronizasiyası qurulduqda daxil olaraq irəliləyişinizi hesabınızda da saxlaya bilərsiniz." },
    ],
  },
  es: {
    title: "Mecanografía en español y más | YasminType",
    description: "Practica mecanografía en inglés, turco, azerbaiyano y español con lecciones gratuitas QWERTY, ejercicios guiados, velocidad, precisión y teclado virtual.",
    keywords: ["mecanografía multilingüe", "práctica de mecanografía inglés", "teclado turco Q", "teclado azerbaiyano Latin Q", "práctica español", "tutor de mecanografía gratis"],
    heading: "Aprende mecanografía, una lección tranquila a la vez",
    intro: "YasminType es un tutor gratuito y multilingüe de mecanografía para teclados inglés QWERTY, turco-Q, azerbaiyano Latin Q y español. Cambia de idioma cuando quieras y sigue una ruta independiente en cada idioma.",
    guideTitle: "Empieza con el teclado español",
    guide: "Elige ES y activa el teclado español en tu dispositivo. Comienza con F y J en la fila central, mantén la vista en el texto y prioriza la precisión antes de aumentar la velocidad. Cada lección añade teclas a las que ya has practicado.",
    featuresTitle: "Práctica de mecanografía que crece contigo",
    features: [
      "Las lecciones progresivas presentan teclas nuevas y usan solo las que ya has aprendido.",
      "Sigue tus palabras por minuto (PPM), precisión y errores mientras escribes.",
      "Alcanza al menos el 95% de precisión y el objetivo de velocidad para dominar una lección; salta niveles para practicar por adelantado.",
      "Repasa las teclas falladas y gana confianza con práctica enfocada.",
      "Guarda el progreso en el navegador, exporta una copia o inicia sesión opcionalmente para sincronizar.",
    ],
    faqTitle: "Preguntas frecuentes",
    faqs: [
      { question: "¿YasminType es gratuito?", answer: "Sí. Puedes practicar mecanografía gratis sin crear una cuenta." },
      { question: "¿Cómo se calcula la velocidad?", answer: "Los PPM son los caracteres correctos actuales divididos entre cinco y los minutos activos de práctica. Los errores corregidos siguen contando para la precisión." },
      { question: "¿Puedo practicar con teclado español?", answer: "Sí. Elige ES y selecciona el diseño de teclado español en tu dispositivo." },
      { question: "¿Tengo que iniciar sesión?", answer: "No. El progreso de invitado se guarda en este navegador. La sincronización opcional requiere iniciar sesión." },
    ],
  },
};

const OG_LOCALES: Record<AppLocale, string> = { en: "en_US", tr: "tr_TR", az: "az_AZ", es: "es_ES" };

export function pageMetadata(locale: AppLocale): Metadata {
  const copy = SEO_COPY[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title: copy.title,
    description: copy.description,
    keywords: copy.keywords,
    category: "Education",
    alternates: { canonical: LANGUAGE_URLS[locale], languages: LANGUAGE_URLS },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "YasminType",
      title: copy.title,
      description: copy.description,
      url: LANGUAGE_URLS[locale],
      locale: OG_LOCALES[locale],
      alternateLocale: Object.entries(OG_LOCALES).filter(([language]) => language !== locale).map(([, value]) => value),
      images: [{ url: `${SITE_URL}/share-image`, width: 1200, height: 630, alt: "YasminType" }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [`${SITE_URL}/share-image`],
    },
  };
}
