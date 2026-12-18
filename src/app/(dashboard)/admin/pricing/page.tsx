import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteStatusSelect, RateForm } from "@/components/pricing-admin";
import { formatMoney, INSTANT_SERVICES } from "@/lib/instant-quote";
import { requireAuthenticatedContext } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Pricing · Been Compliance" };

function isMissingTable(code: string | undefined): boolean {
  return code === "42P01" || code === "PGRST205";
}

export default async function PricingPage() {
  const { profile, supabase } = await requireAuthenticatedContext();
  if (!profile.isBeenAdmin) notFound();

  const [rates, quotes] = await Promise.all([
    supabase.from("inspection_rates").select("*").order("country_name"),
    supabase.from("instant_quotes").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  const notSetUp = isMissingTable(rates.error?.code) || isMissingTable(quotes.error?.code);
  const loadError = notSetUp ? null : (rates.error?.message ?? quotes.error?.message ?? null);

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 shadow-sm md:px-8">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-[#002147]">Pricing</h1>
          <p className="hidden text-[12px] text-slate-muted sm:block">Country rates for instant quotes, and the bookings they bring in</p>
        </div>
        <Link
          href="/quote/instant"
          target="_blank"
          className="shrink-0 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#00306a]"
        >
          Open instant quote
        </Link>
      </header>

      <main className="flex-1 space-y-6 overflow-auto p-4 md:p-8">
        {notSetUp ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
            Pricing isn&apos;t set up in the database yet. Run the instant quotes SQL in Supabase first.
          </div>
        ) : null}
        {loadError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
            {loadError}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-[#002147]">Country rates</h2>
            <p className="mt-1 text-sm text-slate-muted">
              Price = inspector days &times; day rate &times; (1 + margin) + travel, never below the minimum, rounded up to
              the next 5. The pilot price applies to UK goods-in checks of one day or less while places are left. A
              country with no active rate gets &ldquo;we&rsquo;ll confirm within 24 hours&rdquo;.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {(rates.data ?? []).map((r) => (
              <RateForm key={r.country_code} rate={r} />
            ))}
            <div className="bg-slate-50/60">
              <p className="px-6 pt-4 text-sm font-semibold text-[#002147]">Add a country</p>
              <RateForm rate={null} />
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-[#002147]">Latest instant quotes</h2>
            <p className="mt-1 text-sm text-slate-muted">
              Quoted = price shown, not booked. Booked = customer booked online; agree the date, then set Confirmed.
            </p>
          </div>
          {(quotes.data ?? []).length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-muted">No quotes yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {(quotes.data ?? []).map((q) => (
                <li key={q.id} className="flex flex-col gap-3 px-6 py-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-0.5 text-sm">
                    <p className="font-medium text-[#002147]">
                      {q.priced && q.price != null && q.currency
                        ? `${formatMoney(Number(q.price), q.currency)}${q.is_pilot ? " (pilot)" : ""}`
                        : "Price to confirm"}{" "}
                      · {INSTANT_SERVICES.find((s) => s.value === q.service)?.label ?? q.service}
                    </p>
                    <p className="text-slate-700">
                      {q.product} · {q.units.toLocaleString("en-GB")} units · {q.location} ({q.country_code})
                    </p>
                    <p className="text-xs text-slate-500">
                      {q.sample_size ? `Sample ${q.sample_size}` : "No sample"} ·{" "}
                      {q.inspector_days ? `${q.inspector_days} day(s)` : "days n/a"} · {q.complexity ?? "standard"}
                      {q.ai_used ? " (AI)" : " (fallback)"}
                      {q.manual_reason ? ` · ${q.manual_reason}` : ""}
                    </p>
                    {q.email ? (
                      <p className="text-xs text-slate-600">
                        {q.name}
                        {q.company ? `, ${q.company}` : ""} ·{" "}
                        <a className="underline" href={`mailto:${q.email}`}>
                          {q.email}
                        </a>
                        {q.phone ? ` · ${q.phone}` : ""}
                      </p>
                    ) : null}
                    {q.notes ? <p className="whitespace-pre-wrap text-xs text-slate-600">{q.notes}</p> : null}
                    <p className="text-xs text-slate-400">
                      {new Date(q.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" })}
                    </p>
                  </div>
                  <QuoteStatusSelect id={q.id} status={q.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
