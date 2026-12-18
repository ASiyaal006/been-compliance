import type { Metadata } from "next";
import Link from "next/link";
import { PILOT_PRICE } from "@/lib/offers";
import { pageMetadata } from "@/lib/seo";
import { CheckItem, Eyebrow } from "@/components/site/site-chrome";
import { InstantQuote } from "@/components/site/instant-quote";

export const metadata: Metadata = pageMetadata({
  title: "Instant inspection price",
  description:
    "Get a fixed price for a UK goods-in check or a product inspection in under a minute, then book online. Sample sizes follow ISO 2859-1.",
  path: "/quote/instant",
});

type Props = { searchParams: Promise<{ service?: string }> };

export default async function InstantQuotePage({ searchParams }: Props) {
  const { service } = await searchParams;
  return (
    <section className="bg-slate-50 px-4 py-16 sm:px-6 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Eyebrow>Instant price</Eyebrow>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-navy">
            Your inspection price in under a minute
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Tell us the product, how many units and where they are. We work out the random sample and the inspector
            time, and show you a fixed price you can book straight away.
          </p>
          <ul className="mt-8 space-y-3 text-[15px] text-slate-700">
            <CheckItem>Sample sizes from ISO 2859-1, the standard QC tables</CheckItem>
            <CheckItem>Fixed price including travel and the photo report</CheckItem>
            <CheckItem>{`Pilot price of ${PILOT_PRICE} for the first UK goods-in check of our first three clients`}</CheckItem>
            <CheckItem>Nothing to pay until we&rsquo;ve agreed the date</CheckItem>
          </ul>
          <p className="mt-8 text-[15px] text-slate-600">
            Need LOLER, PUWER or PAT testing, or something unusual?{" "}
            <Link href="/quote" className="font-semibold text-navy underline underline-offset-2">
              Use the quote form
            </Link>
            .
          </p>
        </div>
        <div className="relative rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <InstantQuote initialService={service} />
        </div>
      </div>
    </section>
  );
}
