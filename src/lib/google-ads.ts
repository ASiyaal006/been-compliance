/**
 * Google Ads conversion tracking for the public website.
 * Both values come from Google Ads (Goals > Conversions > the "Quote request" action > Tag setup).
 * Leave them unset and no Google tag loads.
 */
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || ""; // e.g. AW-123456789
export const GOOGLE_ADS_QUOTE_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_QUOTE_LABEL?.trim() || ""; // e.g. AbCdEfGhIjK

type Gtag = (...args: unknown[]) => void;

/** Fires the "quote request" conversion. Safe to call when tracking is not configured. */
export function trackQuoteConversion() {
  if (typeof window === "undefined" || !GOOGLE_ADS_ID || !GOOGLE_ADS_QUOTE_LABEL) return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", "conversion", { send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_QUOTE_LABEL}` });
}
