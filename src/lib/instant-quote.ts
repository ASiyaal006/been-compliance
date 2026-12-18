import { samplingPlan } from "@/lib/aql";
import { DEFAULT_AQL } from "@/lib/types/product-inspection";

/**
 * Instant prices for product inspections.
 *
 * The sample size comes from ISO 2859-1 (general level II), the time per sampled unit from the
 * product (AI or a fallback), and the money from the country's row in inspection_rates, which
 * admins edit on /admin/pricing. Nothing here talks to the database or the AI, so it is easy to test.
 */

export const INSTANT_SERVICES = [
  { value: "uk-arrival", label: "UK goods-in check (warehouse, 3PL or prep centre)", ukOnly: true },
  { value: "pre-shipment", label: "Pre-shipment inspection at the factory", ukOnly: false },
  { value: "production", label: "During-production check", ukOnly: false },
  { value: "loading", label: "Container loading check", ukOnly: false },
] as const;

export type InstantService = (typeof INSTANT_SERVICES)[number]["value"];

export function isInstantService(v: unknown): v is InstantService {
  return typeof v === "string" && INSTANT_SERVICES.some((s) => s.value === v);
}

export const COMPLEXITIES = ["simple", "standard", "complex"] as const;
export type Complexity = (typeof COMPLEXITIES)[number];

/** Minutes an inspector spends on one sampled unit when the AI can't be asked. */
export const FALLBACK_MINUTES_PER_UNIT: Record<Complexity, number> = { simple: 1, standard: 2, complex: 5 };

/** Product sizing, from the AI or the fallback. */
export type ProductSizing = {
  category: string;
  complexity: Complexity;
  minutesPerUnit: number;
  /** False for things we don't inspect (food, medicines, vehicles…). */
  inScope: boolean;
  scopeNote: string;
  /** Short list of what the inspector will check, shown to the customer. */
  checks: string[];
  aiUsed: boolean;
};

export type CountryRate = {
  country_code: string;
  country_name: string;
  currency: string;
  day_rate: number;
  margin_percent: number;
  travel_fee: number;
  min_price: number;
  pilot_price: number | null;
  pilot_places_left: number;
  active: boolean;
};

export type QuoteInput = {
  service: InstantService;
  units: number;
  cartons: number | null;
};

/** Minutes of fixed work on every job: arrival, paperwork, packaging and labelling checks, photos and the report. */
export const FIXED_MINUTES = 150;
/** Extra time on a container loading check for watching the loading and sealing. */
export const LOADING_MINUTES = 180;
/** Minutes to open, count and check one carton. */
export const MINUTES_PER_CARTON = 3;
/** An inspector day on site. Jobs are billed in half days. */
export const DAY_MINUTES = 480;
/** Above this many inspector days we confirm the price by hand. */
export const MAX_INSTANT_DAYS = 5;
export const MAX_UNITS = 500_000;

/** Cartons opened: the usual square-root rule, at least 1 and at most 50. */
export function cartonsToOpen(cartons: number | null): number {
  if (!cartons || cartons < 1) return 0;
  return Math.min(50, Math.max(1, Math.ceil(Math.sqrt(cartons))));
}

export type Workload = {
  sampleSize: number;
  codeLetter: string;
  cartonsOpened: number;
  minutes: number;
  days: number;
};

/** ISO 2859-1 sample (general level II) and the inspector time it takes, rounded up to half days. */
export function workloadFor(input: QuoteInput, minutesPerUnit: number): Workload {
  // AQL 0 gives the code letter's own sample, which is what gets pulled for every severity.
  const plan = samplingPlan(input.units, DEFAULT_AQL.level, 0);
  const cartonsOpened = cartonsToOpen(input.cartons);
  const minutes =
    FIXED_MINUTES +
    plan.sampleSize * minutesPerUnit +
    cartonsOpened * MINUTES_PER_CARTON +
    (input.service === "loading" ? LOADING_MINUTES : 0);
  const days = Math.max(0.5, Math.ceil(minutes / (DAY_MINUTES / 2)) / 2);
  return { sampleSize: plan.sampleSize, codeLetter: plan.codeLetter, cartonsOpened, minutes: Math.round(minutes), days };
}

/** Rounds a price up to the next 5. */
export function roundPrice(n: number): number {
  return Math.ceil(n / 5) * 5;
}

/** Normal price: inspector days at the day rate plus margin, plus travel, never below the minimum. */
export function standardPrice(rate: CountryRate, days: number): number {
  const raw = days * rate.day_rate * (1 + rate.margin_percent / 100) + rate.travel_fee;
  return roundPrice(Math.max(raw, rate.min_price));
}

/** The pilot price applies to a UK goods-in check of one day or less while places are left. */
export function pilotApplies(rate: CountryRate, service: InstantService, days: number): boolean {
  return service === "uk-arrival" && rate.pilot_price != null && rate.pilot_places_left > 0 && days <= 1;
}

export type QuoteResult =
  | {
      priced: true;
      currency: string;
      price: number;
      standardPrice: number;
      isPilot: boolean;
      workload: Workload;
    }
  | { priced: false; reason: string; workload: Workload | null };

/** Works out the price, or why we need to confirm it by hand. */
export function priceQuote(input: QuoteInput, sizing: ProductSizing, rate: CountryRate | null): QuoteResult {
  if (input.units > MAX_UNITS) {
    return { priced: false, reason: "Very large order: we'll plan the sampling with you.", workload: null };
  }
  const workload = workloadFor(input, sizing.minutesPerUnit);
  if (!sizing.inScope) {
    return { priced: false, reason: sizing.scopeNote || "This product needs a specialist check.", workload };
  }
  if (!rate || !rate.active) {
    return { priced: false, reason: "We don't have a fixed rate for this country yet.", workload };
  }
  if (workload.days > MAX_INSTANT_DAYS) {
    return { priced: false, reason: "This is a multi-day job, so we'll plan it with you.", workload };
  }
  const normal = standardPrice(rate, workload.days);
  const isPilot = pilotApplies(rate, input.service, workload.days);
  const price = isPilot ? Math.min(normal, rate.pilot_price!) : normal;
  return { priced: true, currency: rate.currency, price, standardPrice: normal, isPilot, workload };
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

/** Sizing used when the AI isn't available: a standard product, nothing ruled out. */
export function fallbackSizing(): ProductSizing {
  return {
    category: "",
    complexity: "standard",
    minutesPerUnit: FALLBACK_MINUTES_PER_UNIT.standard,
    inScope: true,
    scopeNote: "",
    checks: [
      "Quantity, cartons and shipping marks",
      "Packaging and labelling, including UK safety markings",
      "Workmanship and appearance on a random sample",
      "Size, function and fit checks against your spec",
    ],
    aiUsed: false,
  };
}

/** Countries the form offers, so customers can ask for any of them even without a rate. */
export const COUNTRIES: { code: string; name: string }[] = [
  { code: "GB", name: "United Kingdom" },
  { code: "CN", name: "China" },
  { code: "VN", name: "Vietnam" },
  { code: "IN", name: "India" },
  { code: "BD", name: "Bangladesh" },
  { code: "PK", name: "Pakistan" },
  { code: "TR", name: "Turkey" },
  { code: "ID", name: "Indonesia" },
  { code: "TH", name: "Thailand" },
  { code: "MY", name: "Malaysia" },
  { code: "TW", name: "Taiwan" },
  { code: "KH", name: "Cambodia" },
  { code: "PT", name: "Portugal" },
  { code: "PL", name: "Poland" },
  { code: "IE", name: "Ireland" },
  { code: "DE", name: "Germany" },
  { code: "NL", name: "Netherlands" },
  { code: "FR", name: "France" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "US", name: "United States" },
  { code: "MX", name: "Mexico" },
  { code: "AE", name: "United Arab Emirates" },
];
