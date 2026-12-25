import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("fil");

export default function FilipinoPage() {
  return <YasminTypeApp initialLocale="fil"><SeoContent locale="fil" /></YasminTypeApp>;
}
