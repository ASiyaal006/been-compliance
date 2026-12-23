import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * A short, salted hash of the visitor's IP address. Only used as a rate-limit key and
 * removed within a day; the IP itself is never stored.
 */
async function visitorKey(scope: string): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "been";
  return `${scope}:${createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 24)}`;
}

export const RATE_LIMITS = {
  /** Verification page views per visitor. */
  view: { max: 30, windowSeconds: 600 },
  /** "Check a PDF" attempts per visitor. */
  pdfCheck: { max: 10, windowSeconds: 600 },
} as const;

/** True while the visitor is under the limit. Fails open if the limiter itself is unavailable. */
export async function underRateLimit(scope: keyof typeof RATE_LIMITS): Promise<boolean> {
  const { max, windowSeconds } = RATE_LIMITS[scope];
  const { data, error } = await createSupabaseAdmin().rpc("rate_limit_hit", {
    p_key: await visitorKey(scope),
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("[certificates] rate limiter unavailable:", error.message);
    return true;
  }
  return data !== false;
}
