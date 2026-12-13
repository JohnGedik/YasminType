import { YasminTypeApp } from "@/components/YasminTypeApp";
import { SeoContent } from "@/components/SeoContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("en");

export default function Home() {
  return <YasminTypeApp><SeoContent locale="en" /></YasminTypeApp>;
}
