import type { Metadata } from "next";
import { COMPANY_NAME, CONTACT_EMAIL, CONTACT_PHONE_TEL, REGISTERED_OFFICE_LINES } from "@/lib/company";
import { getMarketingOrigin } from "@/lib/marketing";

/**
 * Search engine helpers for the public website: page metadata (canonical URL, social previews)
 * and schema.org structured data that tells Google what the business is and what it sells.
 */

export const OG_IMAGE = { url: "/brand/og-image.png", width: 1200, height: 630, alt: "Been Compliance" };

/** Public pages listed in sitemap.xml. Add a page here when you add one under src/app/(site). */
export const SITEMAP_PATHS = [
  "",
  "/services/uk-goods-in-inspection",
  "/services/amazon-fba-inspection",
  "/services/product-inspections",
  "/services/pre-shipment-inspection",
  "/services/loler-puwer",
  "/services/puwer-inspection",
  "/services/pat-testing",
  "/ireland",
  "/ireland/goods-in-inspection",
  "/ireland/gpsr-product-checks",
  "/northern-ireland",
  "/about",
  "/quote",
  "/quote/instant",
  "/privacy",
] as const;

/** Title, description, canonical URL and social preview for one public page. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path || "/" },
    openGraph: { title, description, url: path || "/", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

const orgId = () => `${getMarketingOrigin()}/#organization`;

/** The business itself. Shown on every public page. */
export function organizationJsonLd() {
  const origin = getMarketingOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": orgId(),
    name: COMPANY_NAME,
    url: `${origin}/`,
    logo: `${origin}/brand/been-compliance-logo.png`,
    image: `${origin}${OG_IMAGE.url}`,
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE_TEL,
    description:
      "Independent consumer product inspection company for UK importers and online sellers: pre-shipment, during-production, container loading and UK arrival inspections. Also LOLER thorough examinations, PUWER inspections, PAT and load testing across the UK.",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${REGISTERED_OFFICE_LINES[0]}, ${REGISTERED_OFFICE_LINES[1]}`,
      addressLocality: REGISTERED_OFFICE_LINES[2],
      postalCode: REGISTERED_OFFICE_LINES[3],
      addressCountry: "GB",
    },
    areaServed: [
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Ireland" },
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "18:00",
    },
    knowsAbout: [
      "Consumer product inspection",
      "Pre-shipment inspection",
      "During-production inspection",
      "Container loading inspection",
      "AQL inspection",
      "LOLER thorough examination",
      "PUWER inspection",
      "PAT testing",
    ],
  };
}

/** One service the business offers, for a service page. */
export function serviceJsonLd({
  name,
  serviceType,
  description,
  path,
  areaServed = "United Kingdom",
}: {
  name: string;
  serviceType: string;
  description: string;
  path: string;
  areaServed?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    serviceType,
    description,
    url: `${getMarketingOrigin()}${path}`,
    provider: { "@id": orgId() },
    areaServed: { "@type": "Country", name: areaServed },
  };
}

export function faqJsonLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

/** Home > ... > page trail shown in search results. */
export function breadcrumbJsonLd(trail: readonly { name: string; path: string }[]) {
  const origin = getMarketingOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${origin}${t.path || "/"}`,
    })),
  };
}
