import { PageDocument } from "@/components/PageDocument";
import { SITE_URL } from "@/lib/seo";

export const metadata = { metadataBase: new URL(SITE_URL), manifest: "/manifest.webmanifest" };

export default function IndonesianLayout({ children }: { children: React.ReactNode }) {
  return <PageDocument locale="id">{children}</PageDocument>;
}
