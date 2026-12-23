import "server-only";

import { normalizeCertificateCode } from "@/lib/certificates/code";
import { fetchShowInspectorNames } from "@/lib/certificates/issue";
import { resolvePublicStatus, type ProductCertificateDetails, type PublicStatus, type StoredStatus } from "@/lib/certificates/status";
import { todayUk } from "@/lib/expiry";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAuthenticatedContext } from "@/lib/supabase/auth";

export type PublicCertificate = {
  id: string;
  code: string;
  version: number;
  status: PublicStatus;
  issuedAtUk: string;
  expiresOnUk: string | null;
  details: ProductCertificateDetails;
  showInspectorName: boolean;
  hasFingerprint: boolean;
  /** For a superseded certificate: the code of the current version. */
  currentCode: string | null;
};

function formatUkDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }).format(
    new Date(iso),
  );
}

/** Looks a code up for the public page (service role). Null for anything that isn't a real code. */
export async function fetchPublicCertificate(rawCode: string): Promise<PublicCertificate | null> {
  const code = normalizeCertificateCode(rawCode);
  if (!code) return null;
  const admin = createSupabaseAdmin();
  const { data: c, error } = await admin
    .from("issued_certificates")
    .select("id, code, version, status, defect_flag, expires_on, details, issued_at, pdf_sha256, superseded_by")
    .eq("code", code)
    .maybeSingle();
  if (error) {
    console.error("[certificates] lookup failed:", error.message);
    return null;
  }
  if (!c) return null;

  // Follow the chain to the newest version.
  let currentCode: string | null = null;
  let next = c.superseded_by;
  for (let hops = 0; next && hops < 50; hops++) {
    const { data: n } = await admin.from("issued_certificates").select("code, superseded_by").eq("id", next).maybeSingle();
    if (!n) break;
    currentCode = n.code;
    next = n.superseded_by;
  }

  return {
    id: c.id,
    code: c.code,
    version: c.version,
    status: resolvePublicStatus({ status: c.status as StoredStatus, defect_flag: c.defect_flag, expires_on: c.expires_on }, todayUk()),
    issuedAtUk: formatUkDate(c.issued_at),
    expiresOnUk: c.expires_on ? formatUkDate(`${c.expires_on}T12:00:00Z`) : null,
    details: c.details as unknown as ProductCertificateDetails,
    showInspectorName: await fetchShowInspectorNames(),
    hasFingerprint: Boolean(c.pdf_sha256),
    currentCode,
  };
}

export type OrderCertificate = {
  id: string;
  code: string;
  version: number;
  storedStatus: StoredStatus;
  status: PublicStatus;
  issuedAtUk: string;
  hasPdf: boolean;
  scanCount: number;
  lastScannedUk: string | null;
  pdfChecksFailed: number;
  withdrawnReason: string | null;
};

/** The current certificate for a booking the user can see (RLS), or null. */
export async function fetchOrderCertificate(orderId: string): Promise<{ certificate: OrderCertificate | null; notSetUp: boolean }> {
  const { supabase } = await requireAuthenticatedContext();
  const { data, error } = await supabase
    .from("issued_certificates")
    .select("id, code, version, status, defect_flag, expires_on, issued_at, pdf_path, scan_count, last_scanned_at, pdf_checks_failed, withdrawn_reason")
    .eq("order_id", orderId)
    .is("superseded_by", null)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") return { certificate: null, notSetUp: true };
    throw new Error(`Could not load the certificate: ${error.message}`);
  }
  if (!data) return { certificate: null, notSetUp: false };
  return {
    notSetUp: false,
    certificate: {
      id: data.id,
      code: data.code,
      version: data.version,
      storedStatus: data.status,
      status: resolvePublicStatus({ status: data.status, defect_flag: data.defect_flag, expires_on: data.expires_on }, todayUk()),
      issuedAtUk: formatUkDate(data.issued_at),
      hasPdf: Boolean(data.pdf_path),
      scanCount: data.scan_count,
      lastScannedUk: data.last_scanned_at ? formatUkDate(data.last_scanned_at) : null,
      pdfChecksFailed: data.pdf_checks_failed,
      withdrawnReason: data.withdrawn_reason,
    },
  };
}
