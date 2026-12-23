import { PRODUCTION_ORIGIN } from "@/lib/marketing";
import { getSiteOrigin } from "@/lib/site-url";

/**
 * The one official address printed on certificates. Production always uses www.beencompliance.com,
 * so a QR never points at a preview or vercel.app address.
 */
export function getVerifyOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_VERIFY_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") return PRODUCTION_ORIGIN;
  return getSiteOrigin();
}

export function verifyPath(code: string): string {
  return `/v/${code}`;
}

export function verifyUrl(code: string): string {
  return `${getVerifyOrigin()}${verifyPath(code)}`;
}

/** For printing: "www.beencompliance.com/v". */
export function verifyHostPath(): string {
  return `${getVerifyOrigin().replace(/^https?:\/\//, "")}/v`;
}
