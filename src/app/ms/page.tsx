import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("ms");

export default function MalayPage() {
  return <YasminTypeApp initialLocale="ms"><SeoContent locale="ms" /></YasminTypeApp>;
}
