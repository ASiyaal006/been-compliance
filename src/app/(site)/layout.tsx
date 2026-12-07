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
    default: "LOLER, PUWER and PAT Inspections UK | Been Compliance",
    template: "%s | Been Compliance",
  },
  description:
    "LOLER thorough examinations, PUWER inspections, PAT and load testing anywhere in the UK, plus pre-shipment product inspections for UK importers. Same-day reports and online certificates.",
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
