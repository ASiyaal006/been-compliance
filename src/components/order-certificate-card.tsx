"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { issueCertificateForOrder, withdrawCertificate } from "@/actions/certificates";
import type { PublicStatus } from "@/lib/certificates/status";

const STATUS_STYLE: Record<PublicStatus, string> = {
  valid: "bg-emerald-100 text-emerald-800",
  expired: "bg-amber-100 text-amber-900",
  superseded: "bg-slate-200 text-slate-700",
  withdrawn: "bg-red-100 text-red-800",
  defect_reported: "bg-red-100 text-red-800",
};

const STATUS_LABEL: Record<PublicStatus, string> = {
  valid: "Valid",
  expired: "Expired",
  superseded: "Superseded",
  withdrawn: "Withdrawn",
  defect_reported: "Defect reported",
};

export type OrderCertificateCardProps = {
  orderId: string;
  isAdmin: boolean;
  finished: boolean;
  notSetUp: boolean;
  verifyUrl: string | null;
  certificate: {
    id: string;
    code: string;
    version: number;
    status: PublicStatus;
    storedStatus: "issued" | "superseded" | "withdrawn";
    issuedAtUk: string;
    hasPdf: boolean;
    scanCount: number;
    lastScannedUk: string | null;
    pdfChecksFailed: number;
    withdrawnReason: string | null;
  } | null;
};

/** Staff view of a booking's certificate: code, public link, scans, download, and admin actions. */
export function OrderCertificateCard({ orderId, isAdmin, finished, notSetUp, verifyUrl, certificate: c }: OrderCertificateCardProps) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [reason, setReason] = useState("");

  function issue() {
    setError(null);
    start(async () => {
      const res = await issueCertificateForOrder(orderId);
      if (!res.ok) setError(res.error);
      router.refresh();
    });
  }

  function withdraw() {
    if (!c) return;
    setError(null);
    start(async () => {
      const res = await withdrawCertificate(c.id, reason);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setWithdrawing(false);
      setReason("");
      router.refresh();
    });
  }

  if (notSetUp) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-4 text-sm text-amber-900">
        Certificate verification isn&apos;t set up in the database yet. Run the certificate verification SQL in Supabase first.
      </section>
    );
  }
  if (!c && !finished) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-[#002147]">Certificate and QR verification</h2>
        {c ? (
          <span className={`self-start rounded px-2 py-0.5 text-xs font-semibold sm:self-auto ${STATUS_STYLE[c.status]}`}>
            {STATUS_LABEL[c.status]}
          </span>
        ) : null}
      </div>

      <div className="space-y-4 px-6 py-5 text-sm">
        {!c ? (
          <p className="text-slate-600">
            No certificate has been issued for this report yet.
            {isAdmin ? " Issue one to give the report its QR code and verification page." : " An admin can issue it."}
          </p>
        ) : (
          <>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">Code</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#002147]">{c.code}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">Version</dt>
                <dd className="mt-0.5 text-[#002147]">
                  {c.version} · issued {c.issuedAtUk}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">Scans</dt>
                <dd className="mt-0.5 text-[#002147]">
                  {c.scanCount}
                  {c.lastScannedUk ? <span className="text-slate-muted"> · last {c.lastScannedUk}</span> : null}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">PDF checks that failed</dt>
                <dd className={`mt-0.5 ${c.pdfChecksFailed > 0 ? "font-semibold text-red-700" : "text-[#002147]"}`}>
                  {c.pdfChecksFailed}
                </dd>
              </div>
            </dl>
            {c.withdrawnReason ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900">
                Withdrawn: {c.withdrawnReason} <span className="text-red-700">(not shown publicly)</span>
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {verifyUrl ? (
                <a
                  href={verifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-[#002147] hover:bg-slate-50"
                >
                  Open verification page
                </a>
              ) : null}
              {c.hasPdf ? (
                <a
                  href={`/api/issued-certificates/${c.id}/pdf`}
                  className="rounded-lg bg-navy px-3 py-2 font-semibold text-white hover:bg-[#00306a]"
                >
                  Download certificate PDF
                </a>
              ) : (
                <span className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">No PDF saved for this version</span>
              )}
            </div>
          </>
        )}

        {isAdmin ? (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {finished ? (
              <button
                type="button"
                onClick={issue}
                disabled={pending}
                className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-[#002147] hover:bg-slate-50 disabled:opacity-50"
              >
                {c ? "Issue a corrected version" : "Issue certificate"}
              </button>
            ) : null}
            {c && c.storedStatus === "issued" && !withdrawing ? (
              <button
                type="button"
                onClick={() => setWithdrawing(true)}
                disabled={pending}
                className="rounded-lg border border-red-300 px-3 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Withdraw certificate
              </button>
            ) : null}
          </div>
        ) : null}

        {withdrawing ? (
          <div className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-3">
            <label htmlFor="withdraw-reason" className="block font-semibold text-red-900">
              Why is it being withdrawn? (kept in the log, not shown publicly)
            </label>
            <textarea
              id="withdraw-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-red-200 bg-white px-3 py-2"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={withdraw}
                disabled={pending || reason.trim().length < 5}
                className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-white disabled:opacity-50"
              >
                Withdraw
              </button>
              <button type="button" onClick={() => setWithdrawing(false)} className="rounded-lg px-3 py-2 font-semibold text-slate-600">
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
