/**
 * Verification codes printed on certificates, e.g. BC-7K4MQ-9Q2XW.
 * Ten random Crockford base32 characters (50 bits), so codes can't be guessed or counted through.
 */

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const GROUP = 5;

export const CERTIFICATE_CODE_PATTERN = /^BC-[0-9ABCDEFGHJKMNPQRSTVWXYZ]{5}-[0-9ABCDEFGHJKMNPQRSTVWXYZ]{5}$/;

export function generateCertificateCode(): string {
  const bytes = new Uint8Array(GROUP * 2);
  crypto.getRandomValues(bytes);
  // 256 is a multiple of 32, so taking the low 5 bits keeps every character equally likely.
  const chars = Array.from(bytes, (b) => ALPHABET[b & 31]).join("");
  return `BC-${chars.slice(0, GROUP)}-${chars.slice(GROUP)}`;
}

/**
 * Turns whatever someone typed or scanned into a code, or null.
 * Accepts lower case, spaces, missing dashes, a missing "BC" and the usual look-alikes (O/0, I/L/1).
 */
export function normalizeCertificateCode(input: string): string | null {
  let s = input.toUpperCase().replace(/[\s\-_.]/g, "");
  if (s.startsWith("BC") && s.length === 12) s = s.slice(2);
  if (s.length !== GROUP * 2) return null;
  s = s.replace(/O/g, "0").replace(/[IL]/g, "1");
  if (![...s].every((c) => ALPHABET.includes(c))) return null;
  const code = `BC-${s.slice(0, GROUP)}-${s.slice(GROUP)}`;
  return CERTIFICATE_CODE_PATTERN.test(code) ? code : null;
}
