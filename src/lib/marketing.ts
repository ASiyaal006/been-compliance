/**
 * Public website address used for search engines and social previews.
 * Production uses www.beencompliance.com; NEXT_PUBLIC_MARKETING_URL overrides it.
 */
export const PRODUCTION_ORIGIN = "https://www.beencompliance.com";

export function getMarketingOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_MARKETING_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") return PRODUCTION_ORIGIN;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export const QUOTE_SERVICES = [
  { value: "uk-arrival", label: "UK goods-in check (warehouse, 3PL or prep centre)" },
  { value: "ireland-arrival", label: "Goods-in check in Ireland or Northern Ireland" },
  { value: "pre-shipment", label: "Pre-shipment inspection at the factory" },
  { value: "production", label: "During-production or factory check" },
  { value: "loading", label: "Container loading check" },
  { value: "loler", label: "LOLER thorough examination" },
  { value: "puwer", label: "PUWER inspection" },
  { value: "pat", label: "Electrical testing (PAT)" },
  { value: "load-test", label: "Load testing" },
  { value: "other", label: "Something else" },
] as const;

export type QuoteService = (typeof QUOTE_SERVICES)[number]["value"];

export const PRODUCT_SERVICES: readonly QuoteService[] = [
  "pre-shipment",
  "production",
  "loading",
  "uk-arrival",
  "ireland-arrival",
];
