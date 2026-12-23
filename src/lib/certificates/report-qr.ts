import "server-only";

import QRCode from "qrcode";
import { verifyHostPath, verifyUrl } from "@/lib/certificates/verify-url";
import { fetchOrderCertificate } from "@/lib/data/certificate-queries";

export type ReportCertificate = {
  id: string;
  code: string;
  /** SVG data URL of the QR, which holds only our address and the code. */
  qrDataUrl: string;
  verifyHostPath: string;
  hasPdf: boolean;
};

/** The current certificate of a booking, ready to print on its report; null if none or not set up. */
export async function loadReportCertificate(orderId: string): Promise<ReportCertificate | null> {
  const { certificate } = await fetchOrderCertificate(orderId).catch(() => ({ certificate: null }));
  if (!certificate) return null;
  const svg = await QRCode.toString(verifyUrl(certificate.code), { type: "svg", errorCorrectionLevel: "M", margin: 1 });
  return {
    id: certificate.id,
    code: certificate.code,
    qrDataUrl: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
    verifyHostPath: verifyHostPath(),
    hasPdf: certificate.hasPdf,
  };
}
