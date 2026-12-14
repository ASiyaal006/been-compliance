import { CheckItem, CtaButton, Eyebrow } from "@/components/site/site-chrome";
import { PILOT_PLACES, PILOT_PRICE, SAMPLE_REPORT_URL } from "@/lib/offers";

const PLACES_IN_WORDS: Record<number, string> = { 3: "three", 5: "five", 10: "ten" };

/** Pilot offer: first clients get a fixed-price goods-in check in return for a review. */
export function PilotOffer() {
  const places = PLACES_IN_WORDS[PILOT_PLACES] ?? String(PILOT_PLACES);
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-3xl border border-[#f5b335]/40 bg-[#fff8eb] p-8 sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <Eyebrow>Pilot offer</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-navy">
              Your first goods-in check for {PILOT_PRICE}, for our first {places} clients
            </h2>
            <p className="mt-4 text-slate-700">
              We&rsquo;re a new UK inspection firm and we want to earn your trust with real work. Our first {places}{" "}
              clients get their first UK goods-in check at a fixed {PILOT_PRICE}. In return we ask for honest feedback,
              a short review and permission to share an anonymised case study.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <CtaButton href="/quote?service=uk-arrival">Claim a pilot place</CtaButton>
              <CtaButton href={SAMPLE_REPORT_URL} variant="ghost">
                See a sample report
              </CtaButton>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Included</p>
            <ul className="mt-4 space-y-3 text-[15px] text-slate-700">
              <CheckItem>One inspector day at your warehouse, 3PL or prep centre in the UK</CheckItem>
              <CheckItem>AQL sampling to ISO 2859-1 against your spec</CheckItem>
              <CheckItem>Photo report with a clear pass or fail within 24 hours</CheckItem>
              <CheckItem>No hidden extras: the price is fixed before we book</CheckItem>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Link to a clearly labelled sample report, so visitors can see what they get. */
export function SampleReport() {
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 rounded-3xl bg-slate-50 p-8 ring-1 ring-slate-200 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <a
          href={SAMPLE_REPORT_URL}
          className="group mx-auto block w-full max-w-xs rotate-[-2deg] rounded-xl bg-white p-5 shadow-xl ring-1 ring-black/5 transition-transform hover:rotate-0"
          aria-label="Open the sample goods-in inspection report (PDF)"
        >
          <p className="rounded bg-[#d97706] px-2 py-1 text-center text-[10px] font-bold tracking-widest text-white">
            SAMPLE REPORT
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400">UK goods-in inspection</p>
          <p className="mt-1 font-semibold text-navy">Wireless desk speaker</p>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-danger-bg px-3 py-2">
            <span className="text-xs text-slate-600">Overall result</span>
            <span className="text-sm font-bold text-danger">FAIL</span>
          </div>
          <div className="mt-3 space-y-1.5 text-xs text-slate-600">
            <p>Major defects: 9 found, 7 allowed</p>
            <p>4 cartons without FNSKU labels</p>
            <p>3 units will not charge</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-square rounded bg-gradient-to-br from-slate-100 to-slate-200" />
            ))}
          </div>
        </a>
        <div>
          <Eyebrow>See what you get</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-navy">Download a sample report</h2>
          <p className="mt-4 text-slate-600">
            This is what lands in your inbox after a goods-in check: a clear verdict, AQL results, every defect with a
            photo, and what to do next, including whether to hold the stock and what to claim from your supplier.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            The sample uses a made-up product, client and supplier. Real reports are confidential to each client.
          </p>
          <div className="mt-8">
            <CtaButton href={SAMPLE_REPORT_URL}>Download the sample report (PDF)</CtaButton>
          </div>
        </div>
      </div>
    </section>
  );
}
