import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("tr");

export default function TurkishPage() {
  return <YasminTypeApp initialLocale="tr"><SeoContent locale="tr" /></YasminTypeApp>;
}
