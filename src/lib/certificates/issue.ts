import "server-only";

import { createHash } from "node:crypto";
import { generateCertificateCode } from "@/lib/certificates/code";
import { renderProductCertificatePdf } from "@/lib/certificates/certificate-pdf";
import type { ProductCertificateDetails } from "@/lib/certificates/status";
import { verifyHostPath, verifyUrl } from "@/lib/certificates/verify-url";
import { COMPANY_NAME } from "@/lib/company";
import type { Json } from "@/lib/supabase/database.types";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { INSPECTION_STAGE_LABELS, isAqlInspectionLevel, type DefectSeverity, type InspectionStage } from "@/lib/types/product-inspection";

export const ISSUED_CERTIFICATES_BUCKET = "issued-certificates";

export const CERTIFICATES_NOT_SET_UP =
  "Certificate verification isn't set up in the database yet. Run the certificate verification SQL in Supabase first.";

export function productReportNo(orderId: string): string {
  return `BC-PI-${orderId.slice(0, 8).toUpperCase()}`;
}

type OrderForCertificate = {
  id: string;
  status: string;
  client_id: string | null;
  reference: string | null;
  product_name: string;
  stage: InspectionStage;
  po_number: string | null;
  order_quantity: number | null;
  factory_name: string;
  factory_city: string | null;
  factory_country: string | null;
  inspection_date: string | null;
  inspector_name: string | null;
  inspection_result: "Pass" | "Fail" | null;
  aql_inspection_level: string;
  aql_critical: number | string;
  aql_major: number | string;
  aql_minor: number | string;
  product_categories: { name: string } | null;
  clients: { name: string } | null;
};

export async function fetchShowInspectorNames(): Promise<boolean> {
  const { data } = await createSupabaseAdmin().from("certificate_settings").select("show_inspector_names").maybeSingle();
  return data?.show_inspector_names ?? true;
}

/**
 * Issues a new certificate version for a finished product inspection: a fresh code, the frozen
 * details, the PDF with its QR, and its SHA-256 fingerprint. Any earlier version becomes Superseded.
 * The caller must already have checked that the user may finish this booking.
 */
export async function issueProductCertificate(
  orderId: string,
  issuedBy: string | null,
): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const admin = createSupabaseAdmin();

  const { data, error } = await admin
    .from("inspection_orders")
    .select(
      "id, status, client_id, reference, product_name, stage, po_number, order_quantity, factory_name, factory_city, factory_country, inspection_date, inspector_name, inspection_result, aql_inspection_level, aql_critical, aql_major, aql_minor, product_categories ( name ), clients ( name )",
    )
    .eq("id", orderId)
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  const order = data as unknown as OrderForCertificate | null;
  if (!order) return { ok: false, error: "Booking not found." };
  if (order.status !== "Report issued" || !order.inspection_result) {
    return { ok: false, error: "Finish the inspection before issuing its certificate." };
  }

  const { data: defects, error: defectsError } = await admin
    .from("defect_logs")
    .select("severity, quantity")
    .eq("order_id", orderId);
  if (defectsError) return { ok: false, error: defectsError.message };
  const found: Record<DefectSeverity, number> = { Critical: 0, Major: 0, Minor: 0 };
  for (const d of defects ?? []) found[d.severity] += d.quantity;

  const details: ProductCertificateDetails = {
    reportNo: productReportNo(order.id),
    productName: order.product_name,
    categoryName: order.product_categories?.name ?? "",
    stageLabel: INSPECTION_STAGE_LABELS[order.stage] ?? order.stage,
    poNumber: order.po_number,
    clientReference: order.reference,
    clientName: order.clients?.name ?? null,
    factoryName: order.factory_name,
    factoryTown: order.factory_city,
    factoryCountry: order.factory_country,
    inspectionDate: order.inspection_date,
    orderQuantity: order.order_quantity,
    result: order.inspection_result,
    aql: {
      level: isAqlInspectionLevel(order.aql_inspection_level) ? order.aql_inspection_level : "II",
      critical: Number(order.aql_critical),
      major: Number(order.aql_major),
      minor: Number(order.aql_minor),
    },
    defectsFound: found,
    inspectorName: order.inspector_name,
    firmName: `${COMPANY_NAME} Ltd`,
    accreditationNumber: null,
  };

  // A clash between two random 50-bit codes is very unlikely; retry a few times anyway.
  let issued = null;
  for (let attempt = 0; attempt < 4 && !issued; attempt++) {
    const res = await admin.rpc("issue_certificate", {
      p_code: generateCertificateCode(),
      p_kind: "product_inspection",
      p_order_id: order.id,
      p_client_id: order.client_id,
      p_details: details as unknown as Json,
      p_defect_flag: details.result === "Fail",
      p_expires_on: null,
      p_issued_by: issuedBy,
    });
    if (res.error) {
      if (res.error.code === "23505") continue;
      if (res.error.code === "PGRST202" || res.error.code === "42883" || res.error.code === "42P01") {
        return { ok: false, error: CERTIFICATES_NOT_SET_UP };
      }
      return { ok: false, error: res.error.message };
    }
    issued = res.data;
  }
  if (!issued) return { ok: false, error: "Could not create a certificate code. Try again." };

  let previousCode: string | null = null;
  if (issued.previous_certificate_id) {
    const { data: prev } = await admin
      .from("issued_certificates")
      .select("code")
      .eq("id", issued.previous_certificate_id)
      .maybeSingle();
    previousCode = prev?.code ?? null;
  }

  // The certificate is already valid on the public page; the PDF and its fingerprint follow.
  try {
    const pdf = await renderProductCertificatePdf({
      code: issued.code,
      version: issued.version,
      previousCode,
      issuedAt: new Date(issued.issued_at),
      verifyUrl: verifyUrl(issued.code),
      verifyHostPath: verifyHostPath(),
      details,
      showInspectorName: await fetchShowInspectorNames(),
    });
    const path = `${issued.code}.pdf`;
    const upload = await admin.storage
      .from(ISSUED_CERTIFICATES_BUCKET)
      .upload(path, pdf, { contentType: "application/pdf", upsert: false });
    if (upload.error) throw new Error(upload.error.message);
    const sha256 = createHash("sha256").update(pdf).digest("hex");
    const { error: updateError } = await admin
      .from("issued_certificates")
      .update({ pdf_path: path, pdf_sha256: sha256 })
      .eq("id", issued.id);
    if (updateError) throw new Error(updateError.message);
  } catch (e) {
    console.error("[certificates] PDF for", issued.code, "failed:", e);
    return {
      ok: false,
      error: `Certificate ${issued.code} was issued, but its PDF could not be saved. ${e instanceof Error ? e.message : ""}`.trim(),
    };
  }

  return { ok: true, code: issued.code };
}
