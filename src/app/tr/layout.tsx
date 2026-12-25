import { PageDocument } from "@/components/PageDocument";
import { SITE_URL } from "@/lib/seo";

export const metadata = { metadataBase: new URL(SITE_URL), manifest: "/manifest.webmanifest" };

export default function TurkishLayout({ children }: { children: React.ReactNode }) {
  return <PageDocument locale="tr">{children}</PageDocument>;
}
