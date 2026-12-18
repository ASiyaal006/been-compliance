"use client";

import { useActionState, useEffect, useState } from "react";
import {
  bookInstantQuote,
  getInstantQuote,
  type BookingState,
  type InstantQuoteState,
  type QuoteView,
} from "@/actions/instant-quote";
import { trackQuoteConversion } from "@/lib/google-ads";
import { COUNTRIES, INSTANT_SERVICES, type InstantService } from "@/lib/instant-quote";

const input =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";
const label = "block text-sm font-medium text-slate-700";
const button =
  "w-full rounded-lg bg-navy px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-navy-700 disabled:opacity-60 sm:w-auto";

function SpamTraps() {
  const [startedAt] = useState(() => Date.now());
  return (
    <>
      <input type="hidden" name="started_at" value={startedAt} />
      {/* Hidden from people; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </>
  );
}

function ErrorBox({ message }: { message: string }) {
  return <p className="rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger">{message}</p>;
}

export function InstantQuote({ initialService }: { initialService?: string }) {
  const valid = INSTANT_SERVICES.some((s) => s.value === initialService);
  const [service, setService] = useState<InstantService>(valid ? (initialService as InstantService) : "uk-arrival");
  const [state, action, pending] = useActionState<InstantQuoteState, FormData>(getInstantQuote, { status: "idle" });
  // The quote the customer chose to change; a new submission brings back the result view.
  const [editingId, setEditingId] = useState<string | null>(null);
  const isUk = service === "uk-arrival";
  // React clears the form after each submit; these defaults bring the last answers back.
  const last = state.status === "quoted" ? state.quote : null;

  const showResult = state.status === "quoted" && editingId !== state.quote.id;

  return (
    <>
      {showResult ? <QuoteResult key={state.quote.id} quote={state.quote} onEdit={() => setEditingId(state.quote.id)} /> : null}
      {/* Kept mounted while the price shows, so "Change the details" brings back what was typed. */}
      <form action={action} className={showResult ? "hidden" : "space-y-5"}>
      <SpamTraps />
      <div>
        <label htmlFor="service" className={label}>
          What do you need?
        </label>
        <select
          id="service"
          name="service"
          value={service}
          onChange={(e) => setService(e.target.value as InstantService)}
          className={input}
        >
          {INSTANT_SERVICES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="product" className={label}>
          What&rsquo;s the product?
        </label>
        <textarea
          id="product"
          name="product"
          required
          defaultValue={last?.product}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Children's cotton pyjamas, 3 sizes, printed, packed in polybags"
          className={input}
        />
        <p className="mt-1 text-xs text-slate-500">A sentence is enough. Mention sizes, materials or anything that plugs in.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="units" className={label}>
            How many units?
          </label>
          <input id="units" name="units" required defaultValue={last?.units} inputMode="numeric" placeholder="e.g. 3,000" className={input} />
        </div>
        <div>
          <label htmlFor="cartons" className={label}>
            Cartons <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input id="cartons" name="cartons" defaultValue={last?.cartons ?? undefined} inputMode="numeric" placeholder="e.g. 120" className={input} />
        </div>
        {isUk ? null : (
          <div>
            <label htmlFor="country" className={label}>
              Country
            </label>
            <select id="country" name="country" defaultValue={last?.countryCode ?? ""} required className={input}>
              <option value="" disabled>
                Choose a country
              </option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className={isUk ? "sm:col-span-2" : undefined}>
          <label htmlFor="location" className={label}>
            {isUk ? "Where are the goods? (town or postcode)" : "Factory city"}
          </label>
          <input
            id="location"
            name="location"
            required
            defaultValue={last?.location}
            placeholder={isUk ? "e.g. 3PL in Northampton, NN4" : "e.g. Ningbo"}
            className={input}
          />
        </div>
      </div>

      <div>
        <label htmlFor="goods_ready" className={label}>
          {isUk ? "When do the goods arrive?" : "When will the goods be ready?"}{" "}
          <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input id="goods_ready" name="goods_ready" defaultValue={last?.goodsReady} maxLength={120} placeholder="e.g. around 20 January" className={input} />
      </div>

      {state.status === "error" ? <ErrorBox message={state.message} /> : null}

      <button type="submit" disabled={pending} className={button}>
        {pending ? "Working out your price…" : "Get my price"}
      </button>
      <p className="text-xs text-slate-500">
        No sign-up needed. We use AI to estimate the work from your product description, and our published sampling
        tables for the sample size.
      </p>
      </form>
    </>
  );
}

function QuoteResult({ quote, onEdit }: { quote: QuoteView; onEdit: () => void }) {
  const [state, action, pending] = useActionState<BookingState, FormData>(bookInstantQuote, { status: "idle" });

  // Count a Google Ads conversion once the booking has gone through.
  useEffect(() => {
    if (state.status === "booked") trackQuoteConversion();
  }, [state]);

  if (state.status === "booked") {
    return (
      <div className="rounded-2xl border border-success/20 bg-success-bg p-8">
        <h2 className="text-xl font-semibold text-success">
          {state.priced ? "Thanks, your booking is in" : "Thanks, we're on it"}
        </h2>
        <p className="mt-2 text-slate-700">
          {state.priced
            ? `Your fixed price is ${state.price}. We'll contact you within one working day to agree the date, and send the invoice with the confirmation.`
            : "We'll confirm a fixed price within 24 hours (one working day)."}{" "}
          We&rsquo;ve emailed you a copy.
        </p>
        {state.pilotLost ? (
          <p className="mt-3 text-sm text-slate-600">
            The last pilot place was taken a moment ago, so the normal price applies.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-200">
        <p className="text-sm font-medium text-slate-500">{quote.serviceLabel}</p>
        {quote.priced ? (
          <>
            <p className="mt-2 text-4xl font-semibold tracking-tight text-navy">{quote.price}</p>
            {quote.isPilot ? (
              <p className="mt-1 text-sm text-slate-600">
                Pilot price for your first check (normally {quote.standardPrice}).
              </p>
            ) : null}
            <p className="mt-2 text-sm text-slate-600">
              Fixed price, including travel and the written report with photos.
            </p>
          </>
        ) : (
          <>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-navy">We&rsquo;ll confirm your price within 24 hours</p>
            {quote.manualReason ? <p className="mt-1 text-sm text-slate-600">{quote.manualReason}</p> : null}
          </>
        )}

        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Product</dt>
            <dd className="font-medium text-slate-800">{quote.product}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Where</dt>
            <dd className="font-medium text-slate-800">
              {quote.location}, {quote.countryName}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Order</dt>
            <dd className="font-medium text-slate-800">{quote.units.toLocaleString("en-GB")} units</dd>
          </div>
          {quote.sampleSize ? (
            <div>
              <dt className="text-slate-500">Random sample checked</dt>
              <dd className="font-medium text-slate-800">
                {quote.sampleSize.toLocaleString("en-GB")} units (ISO 2859-1, level II)
              </dd>
            </div>
          ) : null}
          {quote.days ? (
            <div>
              <dt className="text-slate-500">Inspector time</dt>
              <dd className="font-medium text-slate-800">
                {quote.days === 0.5 ? "Half a day" : quote.days === 1 ? "1 day" : `${quote.days} days`}
              </dd>
            </div>
          ) : null}
        </dl>

        {quote.checks.length ? (
          <div className="mt-5">
            <p className="text-sm text-slate-500">What we&rsquo;ll check</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-800">
              {quote.checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <button type="button" onClick={onEdit} className="mt-5 text-sm font-semibold text-navy underline underline-offset-2">
          Change the details
        </button>
      </div>

      <form action={action} className="space-y-5">
        <SpamTraps />
        <input type="hidden" name="quote_id" value={quote.id} />
        <h2 className="text-lg font-semibold text-navy">
          {quote.priced ? "Book this inspection" : "Where should we send your price?"}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={label}>
              Your name
            </label>
            <input id="name" name="name" required autoComplete="name" className={input} />
          </div>
          <div>
            <label htmlFor="company" className={label}>
              Company <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input id="company" name="company" autoComplete="organization" className={input} />
          </div>
          <div>
            <label htmlFor="email" className={label}>
              Email
            </label>
            <input id="email" name="email" type="email" required autoComplete="email" className={input} />
          </div>
          <div>
            <label htmlFor="phone" className={label}>
              Phone <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" className={input} />
          </div>
        </div>
        <div>
          <label htmlFor="notes" className={label}>
            Anything we should know? <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={2000}
            placeholder="e.g. your spec or golden sample, site contact, worries about this batch"
            className={input}
          />
        </div>

        {state.status === "error" ? <ErrorBox message={state.message} /> : null}

        <button type="submit" disabled={pending} className={button}>
          {pending ? "Sending…" : quote.priced ? `Book for ${quote.price}` : "Send me a price"}
        </button>
        <p className="text-xs text-slate-500">
          {quote.priced
            ? "Nothing is charged now. We agree the date with you first and invoice with the confirmation. "
            : ""}
          See our{" "}
          <a href="/privacy" className="underline">
            privacy notice
          </a>
          .
        </p>
      </form>
    </div>
  );
}
