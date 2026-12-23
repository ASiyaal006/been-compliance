import type { DefectSeverity } from "@/lib/types/product-inspection";

/** What a product inspection certificate certifies, frozen when it is issued. */
export type ProductCertificateDetails = {
  reportNo: string;
  productName: string;
  categoryName: string;
  stageLabel: string;
  poNumber: string | null;
  clientReference: string | null;
  clientName: string | null;
  /** Town and country only, never the full address. */
  factoryName: string;
  factoryTown: string | null;
  factoryCountry: string | null;
  inspectionDate: string | null;
  orderQuantity: number | null;
  result: "Pass" | "Fail";
  aql: { level: string; critical: number; major: number; minor: number };
  defectsFound: Record<DefectSeverity, number>;
  /** Kept on the record; shown only while the firm allows inspector names. */
  inspectorName: string | null;
  firmName: string;
  /** Only where the firm holds one. */
  accreditationNumber: string | null;
};

export type StoredStatus = "issued" | "superseded" | "withdrawn";

export type PublicStatus = "valid" | "expired" | "superseded" | "withdrawn" | "defect_reported";

export function resolvePublicStatus(
  c: { status: StoredStatus; defect_flag: boolean; expires_on: string | null },
  todayYmd: string,
): PublicStatus {
  if (c.status === "withdrawn") return "withdrawn";
  if (c.status === "superseded") return "superseded";
  if (c.defect_flag) return "defect_reported";
  if (c.expires_on && c.expires_on < todayYmd) return "expired";
  return "valid";
}

export const PUBLIC_STATUS_LABELS: Record<PublicStatus, string> = {
  valid: "Valid",
  expired: "Expired",
  superseded: "Superseded",
  withdrawn: "Withdrawn",
  defect_reported: "Defect reported",
};

/** Plain-English line under the badge on the public page, for product inspections. */
export const PRODUCT_STATUS_DETAIL: Record<PublicStatus, string> = {
  valid: "This is a genuine Been Compliance report and it is the current version. The goods passed inspection.",
  expired: "This certificate is genuine but out of date.",
  superseded: "This certificate is genuine but has been replaced by a newer version. Ask for the current one.",
  withdrawn: "Been Compliance has withdrawn this certificate. Do not rely on it.",
  defect_reported:
    "This is a genuine, current report, but the goods failed inspection: defects were found over the agreed limits. Contact the owner of the goods before accepting them.",
};

export const STATUS_BADGE_CLASS: Record<PublicStatus, string> = {
  valid: "bg-emerald-600 text-white",
  expired: "bg-amber-500 text-white",
  superseded: "bg-slate-500 text-white",
  withdrawn: "bg-red-700 text-white",
  defect_reported: "bg-red-700 text-white",
};
