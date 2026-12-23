"use server";

import { revalidatePath } from "next/cache";
import { normalizeCertificateCode } from "@/lib/certificates/code";
import { CERTIFICATES_NOT_SET_UP, issueProductCertificate } from "@/lib/certificates/issue";
import { underRateLimit } from "@/lib/certificates/rate-limit";
import { looksLikeUuid } from "@/lib/data/asset-queries";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAuthenticatedContext, type AuthenticatedContext } from "@/lib/supabase/auth";

type Fail = { ok: false; error: string };

async function adminContext(): Promise<{ ok: true; ctx: AuthenticatedContext } | Fail> {
  let ctx;
  try {
    ctx = await requireAuthenticatedContext();
  } catch {
    return { ok: false, error: "You must be signed in to do this." };
  }
  if (!ctx.profile.isBeenAdmin) return { ok: false, error: "Only Been Compliance admins can do this." };
  return { ok: true, ctx };
}

/** Issues a (new version of the) certificate for a finished booking. Admins only. */
export async function issueCertificateForOrder(orderId: string): Promise<{ ok: true; code: string } | Fail> {
  const auth = await adminContext();
  if (!auth.ok) return auth;
  if (!looksLikeUuid(orderId)) return { ok: false, error: "Invalid booking." };
  const res = await issueProductCertificate(orderId, auth.ctx.user.id);
  revalidatePath(`/product-inspections/${orderId}`);
  revalidatePath(`/product-inspections/${orderId}/report`);
  return res;
}

/** Withdraws a certificate. The reason goes in the log and is never shown publicly. Admins only. */
export async function withdrawCertificate(certificateId: string, reason: string): Promise<{ ok: true } | Fail> {
  const auth = await adminContext();
  if (!auth.ok) return auth;
  if (!looksLikeUuid(certificateId)) return { ok: false, error: "Invalid certificate." };
  const why = reason.trim().slice(0, 1000);
  if (why.length < 5) return { ok: false, error: "Give a short reason for withdrawing it." };

  const admin = createSupabaseAdmin();
  const { data: cert, error } = await admin
    .from("issued_certificates")
    .select("id, status, order_id")
    .eq("id", certificateId)
    .maybeSingle();
  if (error) return { ok: false, error: error.code === "42P01" ? CERTIFICATES_NOT_SET_UP : error.message };
  if (!cert) return { ok: false, error: "Certificate not found." };
  if (cert.status !== "issued") return { ok: false, error: `This certificate is already ${cert.status}.` };

  const { error: updateError } = await admin
    .from("issued_certificates")
    .update({ status: "withdrawn", withdrawn_reason: why, withdrawn_at: new Date().toISOString() })
    .eq("id", certificateId)
    .eq("status", "issued");
  if (updateError) return { ok: false, error: updateError.message };
  await admin.from("certificate_events").insert({ certificate_id: certificateId, event: "withdrawn", actor: auth.ctx.user.id, reason: why });

  if (cert.order_id) {
    revalidatePath(`/product-inspections/${cert.order_id}`);
    revalidatePath(`/product-inspections/${cert.order_id}/report`);
  }
  return { ok: true };
}

export type PdfCheckResult =
  | { ok: true; matched: boolean }
  | { ok: false; error: string };

/**
 * "Check a PDF": the browser hashes the file (it never leaves the visitor's device) and sends
 * only its SHA-256 fingerprint, which must equal the one recorded when the certificate was issued.
 */
export async function checkCertificatePdf(rawCode: string, sha256: string): Promise<PdfCheckResult> {
  if (!(await underRateLimit("pdfCheck"))) {
    return { ok: false, error: "Too many checks from this connection. Try again in a few minutes." };
  }
  const code = normalizeCertificateCode(rawCode);
  const fingerprint = sha256.trim().toLowerCase();
  if (!code || !/^[0-9a-f]{64}$/.test(fingerprint)) return { ok: false, error: "That file could not be checked." };

  const admin = createSupabaseAdmin();
  const { data: cert } = await admin.from("issued_certificates").select("id, pdf_sha256").eq("code", code).maybeSingle();
  if (!cert?.pdf_sha256) return { ok: false, error: "There is no PDF on record for this certificate." };

  const matched = cert.pdf_sha256 === fingerprint;
  await admin.rpc("record_certificate_pdf_check", { p_certificate_id: cert.id, p_matched: matched });
  return { ok: true, matched };
}

/** Firm-wide choice: show inspector names on certificates and the public page. Admins only. */
export async function setShowInspectorNames(show: boolean): Promise<{ ok: true } | Fail> {
  const auth = await adminContext();
  if (!auth.ok) return auth;
  const { error } = await createSupabaseAdmin()
    .from("certificate_settings")
    .upsert({ id: true, show_inspector_names: show, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: error.code === "42P01" ? CERTIFICATES_NOT_SET_UP : error.message };
  revalidatePath("/admin/verification");
  return { ok: true };
}
