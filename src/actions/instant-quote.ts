"use server";

import { z } from "zod";
import { CONTACT_EMAIL, CONTACT_LINE, REGISTERED_OFFICE } from "@/lib/company";
import { enquiryRecipients, escapeHtml } from "@/lib/email/enquiry";
import { sendEmail } from "@/lib/email/send-email";
import {
  COUNTRIES,
  formatMoney,
  INSTANT_SERVICES,
  isInstantService,
  MAX_UNITS,
  priceQuote,
  type CountryRate,
} from "@/lib/instant-quote";
import { sizeProduct } from "@/lib/instant-quote-ai";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

/** What the customer sees after asking for a price. */
export type QuoteView = {
  id: string;
  serviceLabel: string;
  product: string;
  units: number;
  cartons: number | null;
  countryCode: string;
  countryName: string;
  location: string;
  goodsReady: string;
  sampleSize: number | null;
  days: number | null;
  checks: string[];
  priced: boolean;
  price: string | null;
  standardPrice: string | null;
  isPilot: boolean;
  manualReason: string | null;
};

export type InstantQuoteState =
  | { status: "idle" }
  | { status: "quoted"; quote: QuoteView }
  | { status: "error"; message: string };

export type BookingState =
  | { status: "idle" }
  | { status: "booked"; priced: boolean; price: string | null; pilotLost: boolean }
  | { status: "error"; message: string };

const TRY_AGAIN = "Sorry, we couldn't work out a price just now. Please try again, or use the quote form.";

function toInt(v: unknown): number | null {
  const n = Number(String(v ?? "").replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

const QuoteSchema = z.object({
  service: z.string().refine(isInstantService, "Choose a service."),
  country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Choose a country."),
  location: z.string().trim().min(2, "Tell us where the goods are.").max(200),
  product: z.string().trim().min(3, "Tell us what the product is.").max(1000),
  units: z.number({ message: "Enter how many units." }).int().min(1, "Enter how many units.").max(10_000_000),
  cartons: z.number().int().min(1).max(1_000_000).nullable(),
  goods_ready: z.string().trim().max(120).optional().default(""),
});

function spam(formData: FormData): boolean {
  if (String(formData.get("website") ?? "").trim()) return true;
  const startedAt = Number(formData.get("started_at") ?? 0);
  return Boolean(startedAt && Date.now() - startedAt < 3000);
}

async function loadRate(country: string): Promise<CountryRate | null> {
  const admin = createSupabaseAdmin();
  const { data, error } = await admin.from("inspection_rates").select("*").eq("country_code", country).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { ...data, pilot_price: data.pilot_price == null ? null : Number(data.pilot_price) } : null;
}

function countryName(code: string): string {
  return COUNTRIES.find((c) => c.code === code)?.name ?? code;
}

/** Step 1: work out a price (or say we'll confirm one) and save it. */
export async function getInstantQuote(_prev: InstantQuoteState, formData: FormData): Promise<InstantQuoteState> {
  if (spam(formData)) return { status: "error", message: TRY_AGAIN };

  const service = String(formData.get("service") ?? "");
  const parsed = QuoteSchema.safeParse({
    service,
    // A UK goods-in check is always in the UK.
    country: service === "uk-arrival" ? "GB" : String(formData.get("country") ?? ""),
    location: formData.get("location"),
    product: formData.get("product"),
    units: toInt(formData.get("units")) ?? undefined,
    cartons: toInt(formData.get("cartons")),
    goods_ready: formData.get("goods_ready") ?? "",
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const q = parsed.data;
  if (!isInstantService(q.service)) return { status: "error", message: "Choose a service." };
  const input = { service: q.service, units: q.units, cartons: q.cartons };

  try {
    const [rate, sizing] = await Promise.all([loadRate(q.country), sizeProduct(q.service, q.product, Math.min(q.units, MAX_UNITS))]);
    const result = priceQuote(input, sizing, rate);
    const workload = result.workload;

    const admin = createSupabaseAdmin();
    const { data, error } = await admin
      .from("instant_quotes")
      .insert({
        service: q.service,
        product: q.product,
        category: sizing.category || null,
        complexity: sizing.complexity,
        units: q.units,
        cartons: q.cartons,
        country_code: q.country,
        location: q.location,
        goods_ready: q.goods_ready,
        sample_size: workload?.sampleSize ?? null,
        inspector_days: workload?.days ?? null,
        currency: result.priced ? result.currency : (rate?.currency ?? null),
        price: result.priced ? result.price : null,
        standard_price: result.priced ? result.standardPrice : null,
        is_pilot: result.priced && result.isPilot,
        priced: result.priced,
        manual_reason: result.priced ? null : result.reason,
        checks: sizing.checks,
        ai_used: sizing.aiUsed,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    return {
      status: "quoted",
      quote: {
        id: data.id,
        serviceLabel: INSTANT_SERVICES.find((s) => s.value === q.service)!.label,
        product: q.product,
        units: q.units,
        cartons: q.cartons,
        countryCode: q.country,
        countryName: countryName(q.country),
        location: q.location,
        goodsReady: q.goods_ready,
        sampleSize: workload?.sampleSize ?? null,
        days: workload?.days ?? null,
        checks: sizing.checks,
        priced: result.priced,
        price: result.priced ? formatMoney(result.price, result.currency) : null,
        standardPrice: result.priced ? formatMoney(result.standardPrice, result.currency) : null,
        isPilot: result.priced && result.isPilot,
        manualReason: result.priced ? null : result.reason,
      },
    };
  } catch (e) {
    console.error("[instant-quote] quote failed", e);
    return { status: "error", message: TRY_AGAIN };
  }
}

const BookingSchema = z.object({
  quote_id: z.string().uuid("Please get a price first."),
  name: z.string().trim().min(2, "Enter your name.").max(120),
  company: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  phone: z.string().trim().max(40).optional().default(""),
  notes: z.string().trim().max(2000).optional().default(""),
});

/** A quote can be booked for 7 days. */
const QUOTE_VALID_MS = 7 * 24 * 60 * 60 * 1000;

/** Step 2: the customer books (or, without an instant price, asks us to confirm one). */
export async function bookInstantQuote(_prev: BookingState, formData: FormData): Promise<BookingState> {
  if (spam(formData)) return { status: "error", message: TRY_AGAIN };
  const parsed = BookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const b = parsed.data;

  try {
    const admin = createSupabaseAdmin();
    const { data: quote, error } = await admin.from("instant_quotes").select("*").eq("id", b.quote_id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!quote || quote.status !== "Quoted" || Date.now() - Date.parse(quote.created_at) > QUOTE_VALID_MS) {
      return { status: "error", message: "This price has expired. Please get a new one." };
    }

    // The pilot price holds only while a place is left; otherwise the normal price applies.
    let isPilot = quote.is_pilot;
    let price = quote.price == null ? null : Number(quote.price);
    let pilotLost = false;
    if (isPilot) {
      const { data: took, error: rpcError } = await admin.rpc("take_pilot_place", { p_country: quote.country_code });
      if (rpcError) throw new Error(rpcError.message);
      if (!took) {
        isPilot = false;
        pilotLost = true;
        price = quote.standard_price == null ? price : Number(quote.standard_price);
      }
    }

    const { data: updated, error: updateError } = await admin
      .from("instant_quotes")
      .update({
        status: "Booked",
        booked_at: new Date().toISOString(),
        name: b.name,
        company: b.company || null,
        email: b.email,
        phone: b.phone || null,
        notes: b.notes || null,
        is_pilot: isPilot,
        price,
      })
      .eq("id", quote.id)
      .eq("status", "Quoted")
      .select("id");
    if (updateError) throw new Error(updateError.message);
    if (!updated?.length) return { status: "error", message: "This price has already been booked." };

    const priceText = quote.priced && price != null && quote.currency ? formatMoney(price, quote.currency) : null;
    await sendBookingEmails({ ...quote, ...b, isPilot, priceText });
    return { status: "booked", priced: Boolean(priceText), price: priceText, pilotLost };
  } catch (e) {
    console.error("[instant-quote] booking failed", e);
    return {
      status: "error",
      message: "Sorry, we couldn't take your booking just now. Please try again in a few minutes or call us.",
    };
  }
}

type BookingEmail = {
  id: string;
  service: string;
  product: string;
  units: number;
  cartons: number | null;
  country_code: string;
  location: string;
  goods_ready: string;
  sample_size: number | null;
  inspector_days: number | null;
  manual_reason: string | null;
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
  isPilot: boolean;
  priceText: string | null;
};

async function sendBookingEmails(q: BookingEmail): Promise<void> {
  const serviceLabel = INSTANT_SERVICES.find((s) => s.value === q.service)?.label ?? q.service;
  const rows: [string, string][] = [
    ["Price", q.priceText ? `${q.priceText}${q.isPilot ? " (pilot price)" : ""}` : `To confirm: ${q.manual_reason ?? ""}`],
    ["Service", serviceLabel],
    ["Product", q.product],
    ["Units", q.units.toLocaleString("en-GB")],
    ["Cartons", q.cartons ? q.cartons.toLocaleString("en-GB") : ""],
    ["Where", `${q.location}, ${countryName(q.country_code)}`],
    ["Goods ready / arriving", q.goods_ready],
    ["Sample (ISO 2859-1, level II)", q.sample_size ? `${q.sample_size} units` : ""],
    ["Inspector time", q.inspector_days ? `${q.inspector_days} day(s)` : ""],
    ["Name", q.name],
    ["Company", q.company],
    ["Email", q.email],
    ["Phone", q.phone],
    ["Notes", q.notes],
  ];
  const filled = rows.filter(([, v]) => v);
  const table = `<table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${filled
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#64748b;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table>`;
  const text = filled.map(([k, v]) => `${k}: ${v}`).join("\n");

  let to: string[] = [];
  try {
    to = await enquiryRecipients();
  } catch (e) {
    console.error("[instant-quote] could not load recipients", e);
  }
  const heading = q.priceText ? "New booking from the instant quote" : "Price to confirm within 24 hours";
  if (to.length) {
    const res = await sendEmail({
      to,
      replyTo: q.email,
      subject: `${q.priceText ? "Booking" : "Price to confirm"}: ${serviceLabel} for ${q.company || q.name}`,
      html: `<h2 style="font-family:sans-serif;color:#002147">${heading}</h2>${table}<p style="font-family:sans-serif;font-size:12px;color:#64748b">Confirm the date with the customer, then mark it Confirmed on the Pricing page. Reply to this email to answer ${escapeHtml(q.name)} directly.</p>`,
      text: `${heading}\n\n${text}\n\nReply to this email to answer ${q.name} directly.`,
    });
    if (!res.ok) console.error("[instant-quote] admin email failed", res.error);
  }

  const next = q.priceText
    ? `Your fixed price is ${q.priceText}. We'll be in touch within one working day to agree the date with you and the site, and we'll send the invoice with the confirmation.`
    : "We'll confirm a fixed price within 24 hours (one working day).";
  const ack = await sendEmail({
    to: [q.email],
    replyTo: CONTACT_EMAIL,
    subject: q.priceText ? "Your inspection booking with Been Compliance" : "We're pricing your inspection",
    text: `Hi ${q.name},\n\nThanks for booking with Been Compliance.\n\n${next}\n\n${text}\n\nIf anything changes, just reply to this email.\n\nBeen Compliance\n${CONTACT_LINE}\nRegistered office: ${REGISTERED_OFFICE}`,
    html: `<div style="font-family:sans-serif;font-size:15px;line-height:1.5;color:#0f172a">
<p>Hi ${escapeHtml(q.name)},</p>
<p>Thanks for booking with Been Compliance.</p>
<p>${escapeHtml(next)}</p>${table}
<p>If anything changes, just reply to this email.</p>
<p>Been Compliance</p>
<p style="font-size:12px;color:#64748b">${escapeHtml(CONTACT_LINE)}<br>Registered office: ${escapeHtml(REGISTERED_OFFICE)}</p></div>`,
  });
  if (!ack.ok) console.error("[instant-quote] customer email failed", ack.error);
}
