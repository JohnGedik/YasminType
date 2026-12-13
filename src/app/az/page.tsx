import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("az");

export default function AzerbaijaniPage() {
  return <YasminTypeApp initialLocale="az"><SeoContent locale="az" /></YasminTypeApp>;
}
