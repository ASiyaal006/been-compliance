/**
 * Company details shown on the website, in emails and on reports.
 * Change the registered office here and it updates everywhere.
 */
export const COMPANY_NAME = "Been Compliance";

export const REGISTERED_OFFICE_LINES = ["71-75 Shelton Street", "Covent Garden", "London", "WC2H 9JQ"] as const;

/** One-line form, e.g. for footers: "71-75 Shelton Street, Covent Garden, London WC2H 9JQ". */
export const REGISTERED_OFFICE = `${REGISTERED_OFFICE_LINES[0]}, ${REGISTERED_OFFICE_LINES[1]}, ${REGISTERED_OFFICE_LINES[2]} ${REGISTERED_OFFICE_LINES[3]}`;

/** Public contact details. Sending addresses (e.g. invites@ for Resend) stay in src/lib/email. */
export const CONTACT_EMAIL = "info@beencompliance.com";
export const CONTACT_PHONE = "+44 7833 220082";
/** For tel: links, with no spaces. */
export const CONTACT_PHONE_TEL = "+447833220082";

/** One-line form for emails and report footers: "info@beencompliance.com · +44 7833 220082". */
export const CONTACT_LINE = `${CONTACT_EMAIL} · ${CONTACT_PHONE}`;
