import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InspectorNamesToggle } from "@/components/inspector-names-toggle";
import { PUBLIC_STATUS_LABELS, resolvePublicStatus, type ProductCertificateDetails } from "@/lib/certificates/status";
import { verifyPath } from "@/lib/certificates/verify-url";
import { todayUk } from "@/lib/expiry";
import { requireAuthenticatedContext } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Certificate verification · Been Compliance" };

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-[#002147]">{value}</p>
    </div>
  );
}

export default async function VerificationAdminPage() {
  const { profile, supabase } = await requireAuthenticatedContext();
  if (!profile.isBeenAdmin) notFound();

  const monthStart = `${todayUk().slice(0, 7)}-01`;
  const [settings, recent, month] = await Promise.all([
    supabase.from("certificate_settings").select("show_inspector_names").maybeSingle(),
    supabase
      .from("issued_certificates")
      .select("id, code, version, status, defect_flag, expires_on, details, order_id, issued_at, scan_count, pdf_checks_failed")
      .order("issued_at", { ascending: false })
      .limit(50),
    supabase.from("issued_certificates").select("scan_count, pdf_checks_failed").gte("issued_at", monthStart),
  ]);
  const notSetUp = [settings.error, recent.error, month.error].some((e) => e?.code === "42P01" || e?.code === "PGRST205");

  const monthRows = month.data ?? [];
  const scanned = monthRows.filter((r) => r.scan_count > 0).length;
  const scans = monthRows.reduce((n, r) => n + r.scan_count, 0);
  const failedChecks = monthRows.reduce((n, r) => n + r.pdf_checks_failed, 0);
  const today = todayUk();

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center border-b border-slate-200 bg-white px-4 shadow-sm md:px-8">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-[#002147]">Certificate verification</h1>
          <p className="hidden text-[12px] text-slate-muted sm:block">QR codes on issued certificates, and how often they are checked</p>
        </div>
      </header>

      <main className="flex-1 space-y-6 overflow-auto p-4 md:p-8">
        {notSetUp ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
            Certificate verification isn&apos;t set up in the database yet. Run the certificate verification SQL in Supabase first.
          </p>
        ) : (
          <>
            <section className="grid gap-3 sm:grid-cols-4">
              <Stat label="Issued this month" value={monthRows.length} />
              <Stat label="Scanned at least once" value={monthRows.length ? `${Math.round((scanned / monthRows.length) * 100)}%` : "—"} />
              <Stat label="Scans this month's certificates" value={scans} />
              <Stat label="PDF checks that failed" value={failedChecks} />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <InspectorNamesToggle initial={settings.data?.show_inspector_names ?? true} />
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <h2 className="border-b border-slate-200 px-5 py-4 text-base font-semibold text-[#002147]">Latest certificates</h2>
              {(recent.data ?? []).length === 0 ? (
                <p className="px-5 py-4 text-sm text-slate-muted">
                  None yet. A certificate is issued automatically when a product inspection is finished.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-muted">
                      <tr>
                        <th className="px-5 py-2 font-semibold">Code</th>
                        <th className="px-5 py-2 font-semibold">Product</th>
                        <th className="px-5 py-2 font-semibold">Status</th>
                        <th className="px-5 py-2 font-semibold">Scans</th>
                        <th className="px-5 py-2 font-semibold">Failed PDF checks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(recent.data ?? []).map((c) => {
                        const d = c.details as unknown as ProductCertificateDetails;
                        const status = resolvePublicStatus(c, today);
                        return (
                          <tr key={c.id}>
                            <td className="px-5 py-2.5 font-mono">
                              <Link href={verifyPath(c.code)} target="_blank" className="text-navy hover:underline">
                                {c.code}
                              </Link>
                              {c.version > 1 ? <span className="ml-1 text-xs text-slate-muted">v{c.version}</span> : null}
                            </td>
                            <td className="px-5 py-2.5">
                              {c.order_id ? (
                                <Link href={`/product-inspections/${c.order_id}`} className="hover:underline">
                                  {d.productName}
                                </Link>
                              ) : (
                                d.productName
                              )}
                            </td>
                            <td className="px-5 py-2.5">{PUBLIC_STATUS_LABELS[status]}</td>
                            <td className="px-5 py-2.5 tabular-nums">{c.scan_count}</td>
                            <td className={`px-5 py-2.5 tabular-nums ${c.pdf_checks_failed ? "font-semibold text-red-700" : ""}`}>
                              {c.pdf_checks_failed}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
