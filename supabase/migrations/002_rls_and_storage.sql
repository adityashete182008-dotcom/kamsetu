-- KAAM-SETU Row Level Security & Storage Policies Migration

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worker_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_events ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES (Private contact info: owner & admin only)
-- ============================================================
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id AND role IN ('worker', 'customer'));

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id OR public.is_admin())
WITH CHECK (auth.uid() = id OR public.is_admin());

-- ============================================================
-- WORKERS (Public professional info; owner or admin writes)
-- ============================================================
DROP POLICY IF EXISTS "Public can view worker professional profiles" ON public.workers;
CREATE POLICY "Public can view worker professional profiles"
ON public.workers FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Workers can insert own worker profile" ON public.workers;
CREATE POLICY "Workers can insert own worker profile"
ON public.workers FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND verification_status = 'pending'
  AND completed_jobs = 0
);

DROP POLICY IF EXISTS "Workers and admins can update worker profiles" ON public.workers;
CREATE POLICY "Workers and admins can update worker profiles"
ON public.workers FOR UPDATE
USING (auth.uid() = user_id OR public.is_admin())
WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================
-- WORKER SKILLS
-- ============================================================
DROP POLICY IF EXISTS "Public can view worker skills" ON public.worker_skills;
CREATE POLICY "Public can view worker skills"
ON public.worker_skills FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Workers manage own skills" ON public.worker_skills;
CREATE POLICY "Workers manage own skills"
ON public.worker_skills FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = worker_skills.worker_id AND w.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = worker_skills.worker_id AND w.user_id = auth.uid()
  )
);

-- ============================================================
-- PORTFOLIO ITEMS
-- ============================================================
DROP POLICY IF EXISTS "Public can view portfolio items" ON public.portfolio_items;
CREATE POLICY "Public can view portfolio items"
ON public.portfolio_items FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Workers manage own portfolio" ON public.portfolio_items;
CREATE POLICY "Workers manage own portfolio"
ON public.portfolio_items FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = portfolio_items.worker_id AND w.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = portfolio_items.worker_id AND w.user_id = auth.uid()
  )
);

-- ============================================================
-- JOBS
-- ============================================================
DROP POLICY IF EXISTS "Public can view open and active jobs" ON public.jobs;
CREATE POLICY "Public can view open and active jobs"
ON public.jobs FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Customers and admins can create jobs" ON public.jobs;
CREATE POLICY "Customers and admins can create jobs"
ON public.jobs FOR INSERT
WITH CHECK (auth.uid() = customer_id);

DROP POLICY IF EXISTS "Customers manage own jobs" ON public.jobs;
CREATE POLICY "Customers manage own jobs"
ON public.jobs FOR UPDATE
USING (auth.uid() = customer_id OR public.is_admin())
WITH CHECK (auth.uid() = customer_id OR public.is_admin());

DROP POLICY IF EXISTS "Customers delete own jobs" ON public.jobs;
CREATE POLICY "Customers delete own jobs"
ON public.jobs FOR DELETE
USING (auth.uid() = customer_id OR public.is_admin());

-- ============================================================
-- APPLICATIONS
-- ============================================================
DROP POLICY IF EXISTS "Participants can view applications" ON public.applications;
CREATE POLICY "Participants can view applications"
ON public.applications FOR SELECT
USING (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = applications.worker_id AND w.user_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.jobs j
    WHERE j.id = applications.job_id AND j.customer_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Workers can apply as themselves" ON public.applications;
CREATE POLICY "Workers can apply as themselves"
ON public.applications FOR INSERT
WITH CHECK (
  status = 'pending'
  AND EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = applications.worker_id AND w.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Job participants can update application status" ON public.applications;
CREATE POLICY "Job participants can update application status"
ON public.applications FOR UPDATE
USING (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.jobs j
    WHERE j.id = applications.job_id AND j.customer_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.workers w
    WHERE w.id = applications.worker_id AND w.user_id = auth.uid()
  )
)
WITH CHECK (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.jobs j
    WHERE j.id = applications.job_id AND j.customer_id = auth.uid()
  )
  OR (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = applications.worker_id AND w.user_id = auth.uid()
    )
    AND status IN ('pending', 'rejected')
  )
);

-- ============================================================
-- REVIEWS (Only after customer-confirmed completed job)
-- ============================================================
DROP POLICY IF EXISTS "Public can view reviews" ON public.reviews;
CREATE POLICY "Public can view reviews"
ON public.reviews FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Customers can review completed jobs once" ON public.reviews;
CREATE POLICY "Customers can review completed jobs once"
ON public.reviews FOR INSERT
WITH CHECK (
  auth.uid() = customer_id
  AND EXISTS (
    SELECT 1 FROM public.jobs j
    JOIN public.applications a ON a.job_id = j.id
    WHERE j.id = reviews.job_id
      AND j.customer_id = auth.uid()
      AND j.status = 'completed'
      AND a.worker_id = reviews.worker_id
      AND a.status = 'completed'
  )
);

DROP POLICY IF EXISTS "Admins can moderate reviews" ON public.reviews;
CREATE POLICY "Admins can moderate reviews"
ON public.reviews FOR DELETE
USING (public.is_admin());

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can create notifications for participants" ON public.notifications;
CREATE POLICY "Authenticated users can create notifications for participants"
ON public.notifications FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users mark own notifications read" ON public.notifications;
CREATE POLICY "Users mark own notifications read"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- JOB EVENTS
-- ============================================================
DROP POLICY IF EXISTS "Participants view job events" ON public.job_events;
CREATE POLICY "Participants view job events"
ON public.job_events FOR SELECT
USING (
  public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.jobs j WHERE j.id = job_events.job_id AND j.customer_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.workers w ON w.id = a.worker_id
    WHERE a.job_id = job_events.job_id AND w.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Participants create job events" ON public.job_events;
CREATE POLICY "Participants create job events"
ON public.job_events FOR INSERT
WITH CHECK (auth.uid() = actor_id);

-- ============================================================
-- SUPABASE STORAGE BUCKET & POLICIES
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-images',
  'portfolio-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public read portfolio images" ON storage.objects;
CREATE POLICY "Public read portfolio images"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Authenticated workers upload own portfolio images" ON storage.objects;
CREATE POLICY "Authenticated workers upload own portfolio images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'portfolio-images'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::TEXT
);

DROP POLICY IF EXISTS "Workers delete own portfolio images" ON storage.objects;
CREATE POLICY "Workers delete own portfolio images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'portfolio-images'
  AND (storage.foldername(name))[1] = auth.uid()::TEXT
);

