-- Been Compliance · certificate verification (QR code + short code on every issued certificate)
-- Run in Supabase SQL Editor after the earlier migrations. Safe to run more than once.
--
-- First version covers product inspection reports. The tables are generic, so LOLER / PUWER
-- certificates can use them later (kind + expires_on).
--
-- Tables:
--   issued_certificates      one row per issued certificate version; never edited once issued
--   certificate_events       log of every status change: who, when, why
--   certificate_scans        one row per view of the public verification page (no data about the viewer)
--   certificate_settings     one row: firm-wide choices, e.g. whether inspector names show publicly
--   rate_limit_hits          short-lived counters that stop people scraping codes
--
-- Access:
--   Only the server (service role) writes. Signed-in users can read certificates for bookings
--   they can already see. The public page reads through the server, never directly.

-- ------------------------------------------------------------------------------
-- Tables
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.issued_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- BC- then two groups of 5 Crockford base32 characters: 50 random bits, never sequential.
  code TEXT NOT NULL UNIQUE CHECK (code ~ '^BC-[0-9ABCDEFGHJKMNPQRSTVWXYZ]{5}-[0-9ABCDEFGHJKMNPQRSTVWXYZ]{5}$'),
  kind TEXT NOT NULL CHECK (kind IN ('product_inspection')),
  -- Kept (set to NULL) if the booking is ever deleted, so old certificates still verify.
  order_id UUID REFERENCES public.inspection_orders (id) ON DELETE SET NULL,
  client_id UUID REFERENCES public.clients (id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  previous_certificate_id UUID REFERENCES public.issued_certificates (id) ON DELETE SET NULL,
  superseded_by UUID REFERENCES public.issued_certificates (id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'superseded', 'withdrawn')),
  -- TRUE when the result makes the goods / equipment unfit (product inspection: overall Fail).
  defect_flag BOOLEAN NOT NULL DEFAULT FALSE,
  -- Next examination due; NULL = never expires (product inspections).
  expires_on DATE,
  -- Snapshot of what was certified, taken at issue. Never changes.
  details JSONB NOT NULL,
  issued_by UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  pdf_path TEXT,
  pdf_sha256 TEXT CHECK (pdf_sha256 IS NULL OR pdf_sha256 ~ '^[0-9a-f]{64}$'),
  withdrawn_at TIMESTAMPTZ,
  withdrawn_reason TEXT,
  scan_count INTEGER NOT NULL DEFAULT 0,
  last_scanned_at TIMESTAMPTZ,
  pdf_checks_passed INTEGER NOT NULL DEFAULT 0,
  pdf_checks_failed INTEGER NOT NULL DEFAULT 0
);

COMMENT ON TABLE public.issued_certificates IS 'Issued certificates with a public verification code. A correction issues a new version.';
COMMENT ON COLUMN public.issued_certificates.details IS 'What was certified, as issued. Only server code reads it for the public page.';

CREATE INDEX IF NOT EXISTS issued_certificates_order_idx ON public.issued_certificates (order_id);
CREATE INDEX IF NOT EXISTS issued_certificates_client_idx ON public.issued_certificates (client_id);

CREATE TABLE IF NOT EXISTS public.certificate_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id UUID NOT NULL REFERENCES public.issued_certificates (id) ON DELETE CASCADE,
  event TEXT NOT NULL CHECK (event IN ('issued', 'superseded', 'withdrawn')),
  actor UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS certificate_events_certificate_idx ON public.certificate_events (certificate_id);

CREATE TABLE IF NOT EXISTS public.certificate_scans (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  certificate_id UUID NOT NULL REFERENCES public.issued_certificates (id) ON DELETE CASCADE,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS certificate_scans_certificate_idx ON public.certificate_scans (certificate_id, scanned_at);

CREATE TABLE IF NOT EXISTS public.certificate_settings (
  id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
  show_inspector_names BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.certificate_settings (id) VALUES (TRUE) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.rate_limit_hits (
  key TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);

COMMENT ON TABLE public.rate_limit_hits IS 'Counters per hashed visitor key and time window. Rows older than a day are removed.';

-- ------------------------------------------------------------------------------
-- A certificate never changes once issued
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.issued_certificates_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Issued certificates cannot be deleted. Withdraw it instead.';
  END IF;

  IF NEW.code IS DISTINCT FROM OLD.code
    OR NEW.kind IS DISTINCT FROM OLD.kind
    OR NEW.version IS DISTINCT FROM OLD.version
    OR NEW.previous_certificate_id IS DISTINCT FROM OLD.previous_certificate_id
    OR NEW.details IS DISTINCT FROM OLD.details
    OR NEW.defect_flag IS DISTINCT FROM OLD.defect_flag
    OR NEW.expires_on IS DISTINCT FROM OLD.expires_on
    OR NEW.issued_at IS DISTINCT FROM OLD.issued_at
    OR NEW.issued_by IS DISTINCT FROM OLD.issued_by
    OR NEW.client_id IS DISTINCT FROM OLD.client_id
    OR (OLD.pdf_sha256 IS NOT NULL AND NEW.pdf_sha256 IS DISTINCT FROM OLD.pdf_sha256)
    OR (OLD.pdf_path IS NOT NULL AND NEW.pdf_path IS DISTINCT FROM OLD.pdf_path)
    OR (OLD.order_id IS NOT NULL AND NEW.order_id IS NOT NULL AND NEW.order_id <> OLD.order_id)
  THEN
    RAISE EXCEPTION 'An issued certificate cannot be changed. Issue a new version instead.';
  END IF;

  IF OLD.superseded_by IS NOT NULL AND NEW.superseded_by IS DISTINCT FROM OLD.superseded_by THEN
    RAISE EXCEPTION 'This certificate has already been replaced.';
  END IF;

  -- Withdrawn and superseded are final.
  IF OLD.status <> 'issued' AND NEW.status <> OLD.status THEN
    RAISE EXCEPTION 'A % certificate cannot change status.', OLD.status;
  END IF;

  IF NEW.status = 'withdrawn' AND OLD.status <> 'withdrawn'
    AND (NEW.withdrawn_reason IS NULL OR length(trim(NEW.withdrawn_reason)) = 0) THEN
    RAISE EXCEPTION 'A reason is needed to withdraw a certificate.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS issued_certificates_guard ON public.issued_certificates;
CREATE TRIGGER issued_certificates_guard
  BEFORE UPDATE OR DELETE ON public.issued_certificates
  FOR EACH ROW EXECUTE FUNCTION public.issued_certificates_guard();

-- The status log is append-only.
CREATE OR REPLACE FUNCTION public.certificate_events_append_only()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'The certificate log cannot be changed.';
END;
$$;

DROP TRIGGER IF EXISTS certificate_events_append_only ON public.certificate_events;
CREATE TRIGGER certificate_events_append_only
  BEFORE UPDATE OR DELETE ON public.certificate_events
  FOR EACH ROW EXECUTE FUNCTION public.certificate_events_append_only();

-- ------------------------------------------------------------------------------
-- Server helpers (service role only)
-- ------------------------------------------------------------------------------

-- Counts one hit for p_key in the current window; TRUE while the visitor is under p_max.
CREATE OR REPLACE FUNCTION public.rate_limit_hit(p_key TEXT, p_max INTEGER, p_window_seconds INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window TIMESTAMPTZ := to_timestamp(floor(extract(epoch FROM NOW()) / p_window_seconds) * p_window_seconds);
  v_hits INTEGER;
BEGIN
  INSERT INTO public.rate_limit_hits AS r (key, window_start, hits)
  VALUES (p_key, v_window, 1)
  ON CONFLICT (key, window_start) DO UPDATE SET hits = r.hits + 1
  RETURNING hits INTO v_hits;

  IF random() < 0.02 THEN
    DELETE FROM public.rate_limit_hits WHERE window_start < NOW() - INTERVAL '1 day';
  END IF;

  RETURN v_hits <= p_max;
END;
$$;

-- Issues a new certificate version for a booking in one transaction: supersedes the current one
-- (if any) and writes the log. Locks the booking so two issues can't race.
CREATE OR REPLACE FUNCTION public.issue_certificate(
  p_code TEXT,
  p_kind TEXT,
  p_order_id UUID,
  p_client_id UUID,
  p_details JSONB,
  p_defect_flag BOOLEAN,
  p_expires_on DATE,
  p_issued_by UUID
)
RETURNS public.issued_certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prev public.issued_certificates;
  v_new public.issued_certificates;
BEGIN
  PERFORM 1 FROM public.inspection_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found.';
  END IF;

  SELECT * INTO v_prev
  FROM public.issued_certificates
  WHERE order_id = p_order_id AND superseded_by IS NULL
  ORDER BY version DESC
  LIMIT 1;

  INSERT INTO public.issued_certificates (
    code, kind, order_id, client_id, version, previous_certificate_id,
    defect_flag, expires_on, details, issued_by
  )
  VALUES (
    p_code, p_kind, p_order_id, p_client_id, COALESCE(v_prev.version, 0) + 1, v_prev.id,
    p_defect_flag, p_expires_on, p_details, p_issued_by
  )
  RETURNING * INTO v_new;

  INSERT INTO public.certificate_events (certificate_id, event, actor)
  VALUES (v_new.id, 'issued', p_issued_by);

  IF v_prev.id IS NOT NULL THEN
    -- A withdrawn certificate stays withdrawn but still points to its replacement.
    UPDATE public.issued_certificates
    SET superseded_by = v_new.id,
        status = CASE WHEN status = 'issued' THEN 'superseded' ELSE status END
    WHERE id = v_prev.id;
    INSERT INTO public.certificate_events (certificate_id, event, actor, reason)
    VALUES (v_prev.id, 'superseded', p_issued_by, 'Replaced by ' || v_new.code);
  END IF;

  RETURN v_new;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_certificate_scan(p_certificate_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.issued_certificates
  SET scan_count = scan_count + 1, last_scanned_at = NOW()
  WHERE id = p_certificate_id;
  INSERT INTO public.certificate_scans (certificate_id) VALUES (p_certificate_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.record_certificate_pdf_check(p_certificate_id UUID, p_matched BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.issued_certificates
  SET pdf_checks_passed = pdf_checks_passed + CASE WHEN p_matched THEN 1 ELSE 0 END,
      pdf_checks_failed = pdf_checks_failed + CASE WHEN p_matched THEN 0 ELSE 1 END
  WHERE id = p_certificate_id;
END;
$$;

REVOKE ALL ON FUNCTION public.issue_certificate(TEXT, TEXT, UUID, UUID, JSONB, BOOLEAN, DATE, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.rate_limit_hit(TEXT, INTEGER, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_certificate_scan(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_certificate_pdf_check(UUID, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.issue_certificate(TEXT, TEXT, UUID, UUID, JSONB, BOOLEAN, DATE, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.rate_limit_hit(TEXT, INTEGER, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_certificate_scan(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_certificate_pdf_check(UUID, BOOLEAN) TO service_role;

-- ------------------------------------------------------------------------------
-- Row Level Security
-- (uses is_been_compliance_admin() from 20261007170000)
-- ------------------------------------------------------------------------------

ALTER TABLE public.issued_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_hits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.issued_certificates FROM anon, authenticated;
REVOKE ALL ON public.certificate_events FROM anon, authenticated;
REVOKE ALL ON public.certificate_scans FROM anon, authenticated;
REVOKE ALL ON public.certificate_settings FROM anon, authenticated;
REVOKE ALL ON public.rate_limit_hits FROM anon, authenticated;

GRANT SELECT ON public.issued_certificates TO authenticated;
GRANT SELECT ON public.certificate_events TO authenticated;
GRANT SELECT ON public.certificate_settings TO authenticated;
GRANT ALL ON public.issued_certificates, public.certificate_events, public.certificate_scans,
  public.certificate_settings, public.rate_limit_hits TO service_role;

-- Certificates: admins see all; others see those for bookings they can already see
-- (the subquery runs under the caller's own booking policies).
DROP POLICY IF EXISTS issued_certificates_select ON public.issued_certificates;
CREATE POLICY issued_certificates_select ON public.issued_certificates
  FOR SELECT TO authenticated
  USING (
    public.is_been_compliance_admin()
    OR EXISTS (SELECT 1 FROM public.inspection_orders o WHERE o.id = issued_certificates.order_id)
  );

DROP POLICY IF EXISTS certificate_events_admin ON public.certificate_events;
CREATE POLICY certificate_events_admin ON public.certificate_events
  FOR SELECT TO authenticated
  USING (public.is_been_compliance_admin());

DROP POLICY IF EXISTS certificate_settings_select ON public.certificate_settings;
CREATE POLICY certificate_settings_select ON public.certificate_settings
  FOR SELECT TO authenticated
  USING (TRUE);

-- ------------------------------------------------------------------------------
-- Certificate PDFs (private bucket, files at "<certificate code>.pdf", written by the server)
-- ------------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('issued-certificates', 'issued-certificates', FALSE, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;
