import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCertificatePdf } from "@/components/check-certificate-pdf";
import { CodeLookupForm, VerifyShell } from "@/components/verify-shell";
import {
  PRODUCT_STATUS_DETAIL,
  PUBLIC_STATUS_LABELS,
  STATUS_BADGE_CLASS,
  type PublicStatus,
} from "@/lib/certificates/status";
import { underRateLimit } from "@/lib/certificates/rate-limit";
import { getVerifyOrigin, verifyPath } from "@/lib/certificates/verify-url";
import { fetchPublicCertificate } from "@/lib/data/certificate-queries";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Props = { params: Promise<{ code: string }> };

// Every view is live: status changes (withdrawn, superseded, expired) show at once.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify a certificate · Been Compliance",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const ICONS: Record<PublicStatus, string> = {
  valid: "✓",
  expired: "!",
  superseded: "↻",
  withdrawn: "✕",
  defect_reported: "✕",
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <dt className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-muted">{label}</dt>
      <dd className="text-right text-sm font-medium text-[#002147]">{children}</dd>
    </div>
  );
}

function formatUk(ymd: string | null): string {
  const m = ymd ? /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd) : null;
  if (!m) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))),
  );
}

function Message({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="rounded-2xl bg-slate-700 px-6 py-8 text-center text-white shadow-lg" role="alert">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-white/85">{detail}</p>
    </section>
  );
}

export default async function VerifyCertificatePage({ params }: Props) {
  const { code: rawCode } = await params;
  const host = getVerifyOrigin().replace(/^https?:\/\//, "");

  if (!isSupabaseConfigured()) {
    return (
      <VerifyShell host={host}>
        <Message title="Verification is unavailable" detail="Please try again later." />
      </VerifyShell>
    );
  }

  if (!(await underRateLimit("view"))) {
    return (
      <VerifyShell host={host}>
        <Message title="Too many checks" detail="Too many certificates were checked from this connection. Try again in a few minutes." />
      </VerifyShell>
    );
  }

  const cert = await fetchPublicCertificate(decodeURIComponent(rawCode));
  if (!cert) {
    // Same answer for every unknown code, well-formed or not: no hint about real ones.
    return (
      <VerifyShell host={host}>
        <Message title="Certificate not found" detail="Check the code and try again. If you scanned a QR code, the certificate may not be genuine." />
        <CodeLookupForm />
      </VerifyShell>
    );
  }

  // Count the scan (no data about the person scanning). A failure here never blocks the answer.
  await createSupabaseAdmin()
    .rpc("record_certificate_scan", { p_certificate_id: cert.id })
    .then(({ error }) => error && console.error("[certificates] scan count failed:", error.message));

  const d = cert.details;
  const found = d.defectsFound;
  const totalDefects = found.Critical + found.Major + found.Minor;
  const place = [d.factoryTown, d.factoryCountry].filter(Boolean).join(", ");
  const detail =
    cert.status === "expired" && cert.expiresOnUk
      ? `Out of date since ${cert.expiresOnUk}.`
      : PRODUCT_STATUS_DETAIL[cert.status];

  return (
    <VerifyShell host={host}>
      <section className="overflow-hidden rounded-2xl shadow-lg ring-1 ring-slate-200" aria-labelledby="status-headline">
        <div className={`px-6 py-7 text-center ${STATUS_BADGE_CLASS[cert.status]}`}>
          <span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-white/20 text-3xl font-bold" aria-hidden>
            {ICONS[cert.status]}
          </span>
          <h1 id="status-headline" className="text-3xl font-black uppercase tracking-wide">
            {PUBLIC_STATUS_LABELS[cert.status]}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-white/90">{detail}</p>
          {cert.status === "defect_reported" ? (
            <p className="mx-auto mt-3 inline-block rounded bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              Do not accept the goods without checking with the owner
            </p>
          ) : null}
          {cert.status === "superseded" && cert.currentCode ? (
            <Link
              href={verifyPath(cert.currentCode)}
              className="mt-4 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm"
            >
              See the current version ({cert.currentCode})
            </Link>
          ) : null}
        </div>

        <dl className="bg-white px-6 py-3">
          <Row label="Certificate">
            <span className="font-mono">{cert.code}</span>
            <span className="block text-xs font-normal text-slate-500">
              Version {cert.version} · issued {cert.issuedAtUk}
            </span>
          </Row>
          <Row label="Product">
            {d.productName}
            {d.categoryName ? <span className="block text-xs font-normal text-slate-500">{d.categoryName}</span> : null}
          </Row>
          {d.poNumber ? <Row label="PO number">{d.poNumber}</Row> : null}
          {d.clientReference ? <Row label="Owner's reference">{d.clientReference}</Row> : null}
          {d.clientName ? <Row label="Prepared for">{d.clientName}</Row> : null}
          <Row label="Inspection">{d.stageLabel}</Row>
          <Row label="Inspected on">{formatUk(d.inspectionDate)}</Row>
          {cert.expiresOnUk ? <Row label="Next due">{cert.expiresOnUk}</Row> : null}
          <Row label="Result">
            <span className={d.result === "Pass" ? "font-bold text-emerald-700" : "font-bold text-red-700"}>
              {d.result === "Pass" ? "PASS" : "FAIL"}
            </span>
            <span className="block text-xs font-normal text-slate-500">ISO 2859-1 sampling, level {d.aql.level}</span>
          </Row>
          <Row label="Defects">{totalDefects === 0 ? "None" : "Defects recorded, see full report"}</Row>
          {place ? <Row label="Inspected in">{place}</Row> : null}
          <Row label="Inspecting firm">
            {d.firmName}
            {d.accreditationNumber ? <span className="block text-xs font-normal text-slate-500">{d.accreditationNumber}</span> : null}
          </Row>
          {cert.showInspectorName && d.inspectorName ? <Row label="Inspector">{d.inspectorName}</Row> : null}
        </dl>
      </section>

      <p className="text-center text-[11px] leading-relaxed text-slate-muted">
        This page confirms the certificate. It does not replace the full inspection report ({d.reportNo}), which the owner
        of the goods can share with you.
      </p>

      {cert.hasFingerprint ? <CheckCertificatePdf code={cert.code} /> : null}
    </VerifyShell>
  );
}
