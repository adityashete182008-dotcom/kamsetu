-- KAAM-SETU Initial Schema Migration
-- Includes tables, concurrency-safe KS-XXXXXX worker ID sequence, triggers, and Trust Score engine.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Concurrency-safe sequence for Worker IDs (KS-000001, KS-000002, ...)
CREATE SEQUENCE IF NOT EXISTS public.worker_code_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.generate_worker_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  next_val BIGINT;
BEGIN
  next_val := nextval('public.worker_code_seq');
  RETURN 'KS-' || LPAD(next_val::TEXT, 6, '0');
END;
$$;

-- 2. Profiles table (linked 1:1 with auth.users; private contact info protected by RLS)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('worker', 'customer', 'admin')),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'mr')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Workers table (public professional identity; never stores private email/phone)
CREATE TABLE IF NOT EXISTS public.workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_code TEXT NOT NULL UNIQUE DEFAULT public.generate_worker_code(),
  display_name TEXT NOT NULL DEFAULT '',
  occupation TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years >= 0 AND experience_years <= 70),
  city TEXT NOT NULL,
  area TEXT NOT NULL DEFAULT '',
  pincode TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  preferred_work_type TEXT NOT NULL DEFAULT 'daily' CHECK (preferred_work_type IN ('daily', 'contract', 'project', 'full_time')),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  completed_jobs INTEGER NOT NULL DEFAULT 0 CHECK (completed_jobs >= 0),
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (average_rating >= 0 AND average_rating <= 5),
  trust_score INTEGER NOT NULL DEFAULT 5 CHECK (trust_score >= 0 AND trust_score <= 100),
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workers_code ON public.workers(worker_code);
CREATE INDEX IF NOT EXISTS idx_workers_occupation ON public.workers(occupation);
CREATE INDEX IF NOT EXISTS idx_workers_city ON public.workers(city);
CREATE INDEX IF NOT EXISTS idx_workers_pincode ON public.workers(pincode);
CREATE INDEX IF NOT EXISTS idx_workers_verification ON public.workers(verification_status);

-- 4. Worker skills
CREATE TABLE IF NOT EXISTS public.worker_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  proficiency TEXT NOT NULL DEFAULT 'intermediate' CHECK (proficiency IN ('beginner', 'intermediate', 'expert')),
  UNIQUE(worker_id, skill_name)
);

CREATE INDEX IF NOT EXISTS idx_worker_skills_worker ON public.worker_skills(worker_id);

-- 5. Portfolio items
CREATE TABLE IF NOT EXISTS public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  before_image_url TEXT,
  after_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_worker ON public.portfolio_items(worker_id);

-- 6. Jobs
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  trade TEXT NOT NULL,
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  location TEXT NOT NULL,
  pincode TEXT NOT NULL DEFAULT '',
  budget_min INTEGER NOT NULL DEFAULT 0 CHECK (budget_min >= 0),
  budget_max INTEGER NOT NULL DEFAULT 0 CHECK (budget_max >= budget_min),
  duration TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jobs_customer ON public.jobs(customer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_trade ON public.jobs(trade);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);

-- 7. Applications
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'shortlisted', 'hired', 'rejected', 'completed')),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(job_id, worker_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_job ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_worker ON public.applications(worker_id);

-- 8. Reviews (strictly one review per customer per completed job)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(job_id, customer_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_worker ON public.reviews(worker_id);

-- 9. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);

-- 10. Job events audit trail
CREATE TABLE IF NOT EXISTS public.job_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_events_job ON public.job_events(job_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update profiles.updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Sync display_name to workers when profile full_name updates
CREATE OR REPLACE FUNCTION public.sync_worker_display_name()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.full_name IS DISTINCT FROM OLD.full_name THEN
    UPDATE public.workers SET display_name = NEW.full_name WHERE user_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_worker_display_name ON public.profiles;
CREATE TRIGGER trg_sync_worker_display_name
AFTER UPDATE OF full_name ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.sync_worker_display_name();

-- Populate display_name on worker insert if omitted
CREATE OR REPLACE FUNCTION public.populate_worker_display_name()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.display_name IS NULL OR NEW.display_name = '' THEN
    SELECT COALESCE(full_name, '') INTO NEW.display_name
    FROM public.profiles WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_populate_worker_display_name ON public.workers;
CREATE TRIGGER trg_populate_worker_display_name
BEFORE INSERT ON public.workers
FOR EACH ROW EXECUTE FUNCTION public.populate_worker_display_name();

-- Create profile safely on auth.users signup (never trusts client-supplied 'admin' role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
  safe_role TEXT;
  requested_lang TEXT;
  safe_lang TEXT;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
  IF requested_role IN ('worker', 'customer') THEN
    safe_role := requested_role;
  ELSE
    safe_role := 'customer';
  END IF;

  requested_lang := COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'en');
  IF requested_lang IN ('en', 'hi', 'mr') THEN
    safe_lang := requested_lang;
  ELSE
    safe_lang := 'en';
  END IF;

  INSERT INTO public.profiles (id, full_name, phone, email, role, preferred_language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.email, ''),
    safe_role,
    safe_lang
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper: check if current user is admin (server-side DB check)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Prevent role self-escalation on profiles
CREATE OR REPLACE FUNCTION public.guard_profile_role_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only administrators can change user roles.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_role_update ON public.profiles;
CREATE TRIGGER trg_guard_profile_role_update
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role_update();

-- Prevent workers from self-verifying or tampering with computed metrics
CREATE OR REPLACE FUNCTION public.guard_worker_system_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow postgres/service_role (auth.uid() IS NULL) or admins or internal triggers
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() AND pg_trigger_depth() <= 1 THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
       OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
       OR NEW.worker_code IS DISTINCT FROM OLD.worker_code
       OR NEW.completed_jobs IS DISTINCT FROM OLD.completed_jobs
       OR NEW.average_rating IS DISTINCT FROM OLD.average_rating
       OR NEW.trust_score IS DISTINCT FROM OLD.trust_score THEN
      RAISE EXCEPTION 'Protected worker verification and reputation fields cannot be modified directly.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_worker_system_fields ON public.workers;
CREATE TRIGGER trg_guard_worker_system_fields
BEFORE UPDATE ON public.workers
FOR EACH ROW EXECUTE FUNCTION public.guard_worker_system_fields();

-- Transparent Trust Score Engine (0 - 100)
-- Breakdown:
--   Verification: 30 pts (verified=30, pending=5, rejected=0)
--   Portfolio:    20 pts (5 pts per item, max 4 items)
--   Completed:    25 pts (5 pts per completed job, max 5 jobs)
--   Reviews:      25 pts (avg_rating/5 * 20 + min(review_count, 5))
CREATE OR REPLACE FUNCTION public.recalculate_worker_trust_score(p_worker_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status TEXT;
  v_portfolio_count INTEGER;
  v_completed_count INTEGER;
  v_review_count INTEGER;
  v_avg_rating NUMERIC(3,2);
  v_verification_pts INTEGER := 0;
  v_portfolio_pts INTEGER := 0;
  v_completed_pts INTEGER := 0;
  v_review_pts INTEGER := 0;
  v_total INTEGER := 0;
BEGIN
  SELECT verification_status INTO v_status FROM public.workers WHERE id = p_worker_id;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT COUNT(*) INTO v_portfolio_count FROM public.portfolio_items WHERE worker_id = p_worker_id;
  SELECT COUNT(*) INTO v_completed_count FROM public.applications WHERE worker_id = p_worker_id AND status = 'completed';
  SELECT COUNT(*), COALESCE(ROUND(AVG(rating)::NUMERIC, 2), 0.00)
  INTO v_review_count, v_avg_rating
  FROM public.reviews WHERE worker_id = p_worker_id;

  IF v_status = 'verified' THEN
    v_verification_pts := 30;
  ELSIF v_status = 'pending' THEN
    v_verification_pts := 5;
  ELSE
    v_verification_pts := 0;
  END IF;

  v_portfolio_pts := LEAST(v_portfolio_count * 5, 20);
  v_completed_pts := LEAST(v_completed_count * 5, 25);

  IF v_review_count > 0 THEN
    v_review_pts := LEAST(ROUND((v_avg_rating / 5.0) * 20)::INTEGER + LEAST(v_review_count, 5), 25);
  ELSE
    v_review_pts := 0;
  END IF;

  v_total := LEAST(v_verification_pts + v_portfolio_pts + v_completed_pts + v_review_pts, 100);

  UPDATE public.workers
  SET
    completed_jobs = v_completed_count,
    average_rating = v_avg_rating,
    trust_score = v_total
  WHERE id = p_worker_id;
END;
$$;

-- Trigger trust score recalculation on verification update
CREATE OR REPLACE FUNCTION public.trg_recalc_on_worker_verify()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    PERFORM public.recalculate_worker_trust_score(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_worker_verify_trust ON public.workers;
CREATE TRIGGER trg_worker_verify_trust
AFTER UPDATE OF verification_status ON public.workers
FOR EACH ROW EXECUTE FUNCTION public.trg_recalc_on_worker_verify();

-- Trigger trust score recalculation on portfolio changes
CREATE OR REPLACE FUNCTION public.trg_recalc_on_portfolio()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalculate_worker_trust_score(OLD.worker_id);
    RETURN OLD;
  ELSE
    PERFORM public.recalculate_worker_trust_score(NEW.worker_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_portfolio_trust ON public.portfolio_items;
CREATE TRIGGER trg_portfolio_trust
AFTER INSERT OR UPDATE OR DELETE ON public.portfolio_items
FOR EACH ROW EXECUTE FUNCTION public.trg_recalc_on_portfolio();

-- Trigger trust score recalculation on application completion
CREATE OR REPLACE FUNCTION public.trg_recalc_on_application()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalculate_worker_trust_score(OLD.worker_id);
    RETURN OLD;
  ELSE
    PERFORM public.recalculate_worker_trust_score(NEW.worker_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_application_trust ON public.applications;
CREATE TRIGGER trg_application_trust
AFTER INSERT OR UPDATE OF status OR DELETE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.trg_recalc_on_application();

-- Trigger trust score recalculation on review changes
CREATE OR REPLACE FUNCTION public.trg_recalc_on_review()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalculate_worker_trust_score(OLD.worker_id);
    RETURN OLD;
  ELSE
    PERFORM public.recalculate_worker_trust_score(NEW.worker_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_review_trust ON public.reviews;
CREATE TRIGGER trg_review_trust
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.trg_recalc_on_review();

