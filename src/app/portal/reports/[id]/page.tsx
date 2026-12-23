import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductInspectionReport } from "@/components/product-inspection-report";
import { looksLikeUuid } from "@/lib/data/asset-queries";
import { loadReportCertificate } from "@/lib/certificates/report-qr";
import { fetchDefectPhotoUrls, fetchProductOrder } from "@/lib/data/product-inspection-queries";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Inspection report · Been Compliance" };

export default async function PortalReportPage({ params }: Props) {
  const { id } = await params;
  if (!looksLikeUuid(id)) notFound();

  // RLS only returns bookings for the customer's own company; drafts stay hidden.
  const [{ order }, photoUrls, certificate] = await Promise.all([
    fetchProductOrder(id.trim()),
    fetchDefectPhotoUrls(id.trim()),
    loadReportCertificate(id.trim()),
  ]);
  if (!order || order.status !== "Report issued") notFound();

  return <ProductInspectionReport order={order} photoUrls={photoUrls} certificate={certificate} back={{ href: "/portal", label: "Back to your certificates" }} />;
}
