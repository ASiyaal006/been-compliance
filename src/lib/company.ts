/**
 * Company details shown on the website, in emails and on reports.
 * Change the registered office here and it updates everywhere.
 */
export const COMPANY_NAME = "Been Compliance";

export const REGISTERED_OFFICE_LINES = ["71-75 Shelton Street", "Covent Garden", "London", "WC2H 9JQ"] as const;

/** One-line form, e.g. for footers: "71-75 Shelton Street, Covent Garden, London WC2H 9JQ". */
export const REGISTERED_OFFICE = `${REGISTERED_OFFICE_LINES[0]}, ${REGISTERED_OFFICE_LINES[1]}, ${REGISTERED_OFFICE_LINES[2]} ${REGISTERED_OFFICE_LINES[3]}`;
