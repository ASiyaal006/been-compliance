import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GoogleTag } from "@/components/site/google-tag";
import { JsonLd } from "@/components/site/json-ld";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { getMarketingOrigin } from "@/lib/marketing";
import { OG_IMAGE, organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(getMarketingOrigin()),
  title: {
    default: "Consumer Product Inspections for UK Importers | Been Compliance",
    template: "%s | Been Compliance",
  },
  description:
    "Consumer product inspections for UK importers and online sellers: pre-shipment, during-production and container loading checks at the factory, with AQL sampling and a photo report in 24 hours. Plus LOLER, PUWER and PAT testing across the UK.",
  robots: { index: true, follow: true },
  openGraph: { siteName: "Been Compliance", type: "website", locale: "en_GB", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

/** Public marketing website: own header and footer, no login needed. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <JsonLd data={organizationJsonLd()} />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <GoogleTag />
    </div>
  );
}
