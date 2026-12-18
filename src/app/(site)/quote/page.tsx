import type { Metadata } from "next";
import Link from "next/link";
import { PILOT_PRICE } from "@/lib/offers";
import { pageMetadata } from "@/lib/seo";
import { CheckItem, Eyebrow } from "@/components/site/site-chrome";
import { QuoteForm } from "@/components/site/quote-form";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL } from "@/lib/company";

export const metadata: Metadata = pageMetadata({
  title: "Get a quote",
  description:
    "Request a fixed price for a UK goods-in check, a product inspection, a LOLER examination, PUWER inspection or PAT testing, anywhere in the UK. We usually reply within one working day.",
  path: "/quote",
});

type Props = { searchParams: Promise<{ service?: string }> };

export default async function QuotePage({ searchParams }: Props) {
  const { service } = await searchParams;
  return (
    <section className="bg-slate-50 px-4 py-16 sm:px-6 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Eyebrow>Get a quote</Eyebrow>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-navy">
            Tell us what you need
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            A few details are enough. We&rsquo;ll reply with a fixed price, usually within one working day.
          </p>
          <Link
            href="/quote/instant"
            className="mt-6 block rounded-2xl bg-navy p-5 text-white shadow-sm transition-colors hover:bg-navy-700"
          >
            <span className="block text-sm font-semibold">Product inspection or goods-in check?</span>
            <span className="mt-1 block text-[15px] text-white/80">Get an instant fixed price and book online &rarr;</span>
          </Link>
          <ul className="mt-8 space-y-3 text-[15px] text-slate-700">
            <CheckItem>No obligation, no hidden extras</CheckItem>
            <CheckItem>{`Pilot price of ${PILOT_PRICE} for the first goods-in check of our first three clients`}</CheckItem>
            <CheckItem>Overdue LOLER examinations prioritised</CheckItem>
          </ul>
          <div className="mt-10 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-navy">Prefer to talk?</p>
            <p className="mt-1 text-[15px] text-slate-600">Call or email us and we&rsquo;ll help straight away.</p>
            <dl className="mt-4 space-y-2 text-[15px]">
              <div className="flex gap-3">
                <dt className="w-14 shrink-0 text-slate-500">Phone</dt>
                <dd>
                  <a href={`tel:${CONTACT_PHONE_TEL}`} className="font-semibold text-navy hover:underline">
                    {CONTACT_PHONE}
                  </a>
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-14 shrink-0 text-slate-500">Email</dt>
                <dd className="min-w-0 break-all">
                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-navy hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="relative rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <QuoteForm initialService={service} />
        </div>
      </div>
    </section>
  );
}
