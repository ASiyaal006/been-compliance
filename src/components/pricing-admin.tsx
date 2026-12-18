"use client";

import { useState, useTransition } from "react";
import { saveRate, setQuoteStatus } from "@/actions/pricing";
import type { CountryRate } from "@/lib/instant-quote";

const input =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";
const label = "block text-xs font-medium text-slate-600";

/** One country's rate, or an empty row for adding a country. */
export function RateForm({ rate }: { rate: CountryRate | null }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const isNew = rate == null;

  return (
    <form
      action={(fd) =>
        start(async () => {
          const res = await saveRate(fd);
          setMessage(res.ok ? { ok: true, text: "Saved" } : { ok: false, text: res.error });
        })
      }
      className="grid grid-cols-2 gap-3 px-6 py-4 sm:grid-cols-4 lg:grid-cols-[5rem_1fr_5rem_repeat(6,minmax(0,7rem))_auto] lg:items-end"
    >
      <div>
        <label className={label}>Code</label>
        {isNew ? (
          <input name="country_code" required maxLength={2} placeholder="VN" className={`${input} uppercase`} />
        ) : (
          <>
            <input type="hidden" name="country_code" value={rate.country_code} />
            <p className="mt-1 py-1.5 text-sm font-semibold text-[#002147]">{rate.country_code}</p>
          </>
        )}
      </div>
      <div>
        <label className={label}>Country</label>
        <input name="country_name" required defaultValue={rate?.country_name} placeholder="Vietnam" className={input} />
      </div>
      <div>
        <label className={label}>Currency</label>
        <input name="currency" required maxLength={3} defaultValue={rate?.currency ?? "GBP"} className={`${input} uppercase`} />
      </div>
      <div>
        <label className={label}>Day rate (our cost)</label>
        <input name="day_rate" required type="number" min="0" step="0.01" defaultValue={rate?.day_rate} className={input} />
      </div>
      <div>
        <label className={label}>Margin %</label>
        <input name="margin_percent" type="number" min="0" step="0.1" defaultValue={rate?.margin_percent ?? 40} className={input} />
      </div>
      <div>
        <label className={label}>Travel fee</label>
        <input name="travel_fee" type="number" min="0" step="0.01" defaultValue={rate?.travel_fee ?? 0} className={input} />
      </div>
      <div>
        <label className={label}>Minimum price</label>
        <input name="min_price" type="number" min="0" step="0.01" defaultValue={rate?.min_price ?? 0} className={input} />
      </div>
      <div>
        <label className={label}>Pilot price</label>
        <input name="pilot_price" type="number" min="0" step="0.01" defaultValue={rate?.pilot_price ?? ""} placeholder="none" className={input} />
      </div>
      <div>
        <label className={label}>Pilot places left</label>
        <input name="pilot_places_left" type="number" min="0" step="1" defaultValue={rate?.pilot_places_left ?? 0} className={input} />
      </div>
      <div className="col-span-2 flex items-center gap-3 sm:col-span-4 lg:col-span-1">
        <label className="flex items-center gap-1.5 text-sm text-slate-700">
          <input type="checkbox" name="active" defaultChecked={rate?.active ?? true} className="size-4" />
          Active
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-navy px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#00306a] disabled:opacity-60"
        >
          {pending ? "Saving…" : isNew ? "Add" : "Save"}
        </button>
        {message ? (
          <span className={`text-xs ${message.ok ? "text-emerald-700" : "text-red-700"}`} role="status">
            {message.text}
          </span>
        ) : null}
      </div>
    </form>
  );
}

const STATUSES = ["Quoted", "Booked", "Confirmed", "Cancelled"] as const;

export function QuoteStatusSelect({ id, status }: { id: string; status: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="shrink-0">
      <select
        aria-label="Status"
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          const previous = value;
          setValue(next);
          start(async () => {
            const res = await setQuoteStatus(id, next);
            if (!res.ok) {
              setValue(previous);
              setError(res.error);
            } else setError(null);
          });
        }}
        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
      >
        {STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
