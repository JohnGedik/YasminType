import { PageDocument } from "@/components/PageDocument";
import { SITE_URL } from "@/lib/seo";

export const metadata = { metadataBase: new URL(SITE_URL) };

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <PageDocument locale="en">{children}</PageDocument>;
}
