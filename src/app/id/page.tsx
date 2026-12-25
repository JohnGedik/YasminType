import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("id");

export default function IndonesianPage() {
  return <YasminTypeApp initialLocale="id"><SeoContent locale="id" /></YasminTypeApp>;
}
