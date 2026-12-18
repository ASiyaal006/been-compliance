"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAuthenticatedContext, type AuthenticatedContext } from "@/lib/supabase/auth";

type Fail = { ok: false; error: string };
export type PricingResult = { ok: true } | Fail;

const NOT_SET_UP = "Pricing isn't set up in the database yet. Run the instant quotes SQL in Supabase first.";

async function adminContext(): Promise<{ ok: true; ctx: AuthenticatedContext } | Fail> {
  let ctx;
  try {
    ctx = await requireAuthenticatedContext();
  } catch {
    return { ok: false, error: "You must be signed in to do this." };
  }
  if (!ctx.profile.isBeenAdmin) return { ok: false, error: "Only Been Compliance admins can do this." };
  return { ok: true, ctx };
}

function dbError(error: { code?: string; message: string }): string {
  if (error.code === "42P01" || error.code === "PGRST205" || error.code === "42703") return NOT_SET_UP;
  return error.message;
}

const money = z.coerce.number().min(0, "Amounts can't be negative.").max(1_000_000);

const RateSchema = z.object({
  country_code: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use a two-letter country code, e.g. GB."),
  country_name: z.string().trim().min(2, "Enter the country name.").max(80),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a three-letter currency code, e.g. GBP."),
  day_rate: z.coerce.number().positive("Enter the inspector day rate.").max(100_000),
  margin_percent: z.coerce.number().min(0).max(500),
  travel_fee: money,
  min_price: money,
  pilot_price: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().positive().nullable()),
  pilot_places_left: z.coerce.number().int().min(0).max(1000),
  active: z.boolean(),
});

/** Adds a country rate or updates an existing one. */
export async function saveRate(formData: FormData): Promise<PricingResult> {
  const auth = await adminContext();
  if (!auth.ok) return auth;

  const parsed = RateSchema.safeParse({
    ...Object.fromEntries(formData),
    pilot_places_left: formData.get("pilot_places_left") || 0,
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the rate." };

  const { error } = await auth.ctx.supabase.from("inspection_rates").upsert(parsed.data, { onConflict: "country_code" });
  if (error) return { ok: false, error: dbError(error) };
  revalidatePath("/admin/pricing");
  return { ok: true };
}

const STATUSES = ["Quoted", "Booked", "Confirmed", "Cancelled"] as const;

/** Moves a quote or booking along, e.g. Booked → Confirmed once the date is agreed. */
export async function setQuoteStatus(id: string, status: string): Promise<PricingResult> {
  const auth = await adminContext();
  if (!auth.ok) return auth;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Unknown quote." };
  const next = STATUSES.find((s) => s === status);
  if (!next) return { ok: false, error: "Unknown status." };

  const { error } = await auth.ctx.supabase.from("instant_quotes").update({ status: next }).eq("id", id);
  if (error) return { ok: false, error: dbError(error) };
  revalidatePath("/admin/pricing");
  return { ok: true };
}
