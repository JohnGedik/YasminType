import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("es");

export default function SpanishPage() {
  return <YasminTypeApp initialLocale="es"><SeoContent locale="es" /></YasminTypeApp>;
}
