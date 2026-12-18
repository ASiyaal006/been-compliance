-- Been Compliance · instant quotes for product inspections
-- Run in Supabase SQL Editor. Safe to run more than once.
--
-- inspection_rates   one row per country: our inspector day rate, margin, travel fee and minimum price.
--                    Admins edit these on /admin/pricing. A country with no active row gets a
--                    "we'll confirm your price within 24 hours" answer instead of an instant price.
-- instant_quotes     every price the website worked out, and the bookings made from them.
--
-- Access: admins only. The website reads and writes through the server (service role), never the browser.

CREATE TABLE IF NOT EXISTS public.inspection_rates (
  country_code TEXT PRIMARY KEY CHECK (country_code ~ '^[A-Z]{2}$'),
  country_name TEXT NOT NULL CHECK (length(trim(country_name)) > 0),
  currency TEXT NOT NULL DEFAULT 'GBP' CHECK (currency ~ '^[A-Z]{3}$'),
  day_rate NUMERIC(10, 2) NOT NULL CHECK (day_rate > 0),
  margin_percent NUMERIC(5, 2) NOT NULL DEFAULT 40 CHECK (margin_percent >= 0),
  travel_fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (travel_fee >= 0),
  min_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (min_price >= 0),
  pilot_price NUMERIC(10, 2) CHECK (pilot_price IS NULL OR pilot_price > 0),
  pilot_places_left INTEGER NOT NULL DEFAULT 0 CHECK (pilot_places_left >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.inspection_rates IS 'Per-country pricing for instant product inspection quotes.';
COMMENT ON COLUMN public.inspection_rates.day_rate IS 'What one inspector day costs us (our own freelancer rate), in currency.';
COMMENT ON COLUMN public.inspection_rates.margin_percent IS 'Added on top of day_rate, e.g. 40 = day_rate x 1.4.';
COMMENT ON COLUMN public.inspection_rates.pilot_price IS 'Fixed price for a one-day UK goods-in check while pilot places are left.';
COMMENT ON COLUMN public.inspection_rates.pilot_places_left IS 'Goes down by one each time a pilot-priced check is booked.';

DROP TRIGGER IF EXISTS inspection_rates_set_updated_at ON public.inspection_rates;
CREATE TRIGGER inspection_rates_set_updated_at BEFORE UPDATE ON public.inspection_rates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Starting UK rate: £250/day freelancer + 40% margin, £50 travel, £299 minimum, £299 pilot for 3 clients.
-- Admins can change all of it on /admin/pricing. Existing rows are left alone.
INSERT INTO public.inspection_rates
  (country_code, country_name, currency, day_rate, margin_percent, travel_fee, min_price, pilot_price, pilot_places_left)
VALUES ('GB', 'United Kingdom', 'GBP', 250, 40, 50, 299, 299, 3)
ON CONFLICT (country_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.instant_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service TEXT NOT NULL,
  product TEXT NOT NULL,
  category TEXT,
  complexity TEXT,
  units INTEGER NOT NULL CHECK (units > 0),
  cartons INTEGER CHECK (cartons IS NULL OR cartons > 0),
  country_code TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  goods_ready TEXT NOT NULL DEFAULT '',
  sample_size INTEGER,
  inspector_days NUMERIC(4, 1),
  currency TEXT,
  price NUMERIC(10, 2),
  standard_price NUMERIC(10, 2),
  is_pilot BOOLEAN NOT NULL DEFAULT FALSE,
  -- false = no instant price; we promised to confirm one within 24 hours.
  priced BOOLEAN NOT NULL DEFAULT FALSE,
  manual_reason TEXT,
  checks JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_used BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'Quoted' CHECK (status IN ('Quoted', 'Booked', 'Confirmed', 'Cancelled')),
  name TEXT,
  company TEXT,
  email TEXT,
  phone TEXT,
  notes TEXT,
  booked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.instant_quotes IS 'Prices worked out on the website, and the bookings customers made from them.';

CREATE INDEX IF NOT EXISTS instant_quotes_created_idx ON public.instant_quotes (created_at DESC);

DROP TRIGGER IF EXISTS instant_quotes_set_updated_at ON public.instant_quotes;
CREATE TRIGGER instant_quotes_set_updated_at BEFORE UPDATE ON public.instant_quotes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Takes one pilot place, if one is left. Returns true when it did.
CREATE OR REPLACE FUNCTION public.take_pilot_place(p_country TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH t AS (
    UPDATE public.inspection_rates
       SET pilot_places_left = pilot_places_left - 1
     WHERE country_code = p_country AND pilot_places_left > 0
     RETURNING 1
  )
  SELECT EXISTS (SELECT 1 FROM t);
$$;

REVOKE ALL ON FUNCTION public.take_pilot_place(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.take_pilot_place(TEXT) TO service_role;

-- ------------------------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------------------------

ALTER TABLE public.inspection_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instant_quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS inspection_rates_admin ON public.inspection_rates;
CREATE POLICY inspection_rates_admin ON public.inspection_rates
  FOR ALL TO authenticated
  USING (public.is_been_compliance_admin())
  WITH CHECK (public.is_been_compliance_admin());

DROP POLICY IF EXISTS instant_quotes_admin ON public.instant_quotes;
CREATE POLICY instant_quotes_admin ON public.instant_quotes
  FOR ALL TO authenticated
  USING (public.is_been_compliance_admin())
  WITH CHECK (public.is_been_compliance_admin());

REVOKE ALL ON public.inspection_rates FROM anon;
REVOKE ALL ON public.instant_quotes FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inspection_rates TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.instant_quotes TO authenticated;
