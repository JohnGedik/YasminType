import { PageDocument } from "@/components/PageDocument";
import { SITE_URL } from "@/lib/seo";

export const metadata = { metadataBase: new URL(SITE_URL) };

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <PageDocument locale="es">{children}</PageDocument>;
}
