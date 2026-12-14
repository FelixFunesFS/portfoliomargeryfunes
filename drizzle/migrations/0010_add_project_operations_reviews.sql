CREATE TABLE public.mkq_project_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL UNIQUE REFERENCES public.mkq_projects(id) ON DELETE CASCADE,
  delivery_status text NOT NULL DEFAULT 'review_needed',
  project_kind text NOT NULL DEFAULT 'website',
  pwa_status text NOT NULL DEFAULT 'not_reviewed',
  prd_status text NOT NULL DEFAULT 'not_found',
  domain_status text NOT NULL DEFAULT 'unverified',
  summary text NOT NULL DEFAULT '',
  source_reference text NOT NULL DEFAULT '',
  source_commit text NOT NULL DEFAULT '',
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  bugs jsonb NOT NULL DEFAULT '[]'::jsonb,
  edge_cases jsonb NOT NULL DEFAULT '[]'::jsonb,
  requested jsonb NOT NULL DEFAULT '[]'::jsonb,
  deferred jsonb NOT NULL DEFAULT '[]'::jsonb,
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT mkq_project_reviews_delivery_status_check CHECK (delivery_status IN ('live','in_work','maintenance','paused','review_needed')),
  CONSTRAINT mkq_project_reviews_project_kind_check CHECK (project_kind IN ('pwa','web_app','website','internal_tool')),
  CONSTRAINT mkq_project_reviews_pwa_status_check CHECK (pwa_status IN ('confirmed','manifest_only','not_found','not_reviewed')),
  CONSTRAINT mkq_project_reviews_prd_status_check CHECK (prd_status IN ('compared','partial','not_found')),
  CONSTRAINT mkq_project_reviews_domain_status_check CHECK (domain_status IN ('live','unreachable','unverified','none')),
  CONSTRAINT mkq_project_reviews_features_array CHECK (jsonb_typeof(features) = 'array'),
  CONSTRAINT mkq_project_reviews_bugs_array CHECK (jsonb_typeof(bugs) = 'array'),
  CONSTRAINT mkq_project_reviews_edge_cases_array CHECK (jsonb_typeof(edge_cases) = 'array'),
  CONSTRAINT mkq_project_reviews_requested_array CHECK (jsonb_typeof(requested) = 'array'),
  CONSTRAINT mkq_project_reviews_deferred_array CHECK (jsonb_typeof(deferred) = 'array')
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mkq_project_reviews TO authenticated;
GRANT ALL ON public.mkq_project_reviews TO service_role;
ALTER TABLE public.mkq_project_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_project_reviews_select ON public.mkq_project_reviews FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY owner_project_reviews_insert ON public.mkq_project_reviews FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY owner_project_reviews_update ON public.mkq_project_reviews FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY owner_project_reviews_delete ON public.mkq_project_reviews FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX mkq_project_reviews_project_id_idx ON public.mkq_project_reviews(project_id);

ALTER TABLE public.mkq_square_invoices ADD COLUMN project_id uuid REFERENCES public.mkq_projects(id) ON DELETE SET NULL;
ALTER TABLE public.mkq_square_subscriptions ADD COLUMN project_id uuid REFERENCES public.mkq_projects(id) ON DELETE SET NULL;
CREATE INDEX mkq_square_invoices_project_id_idx ON public.mkq_square_invoices(project_id);
CREATE INDEX mkq_square_subscriptions_project_id_idx ON public.mkq_square_subscriptions(project_id);
COMMENT ON COLUMN public.mkq_square_invoices.project_id IS 'Owner-assigned portal project link; not supplied or changed by Square sync.';
COMMENT ON COLUMN public.mkq_square_subscriptions.project_id IS 'Owner-assigned portal project link; not supplied or changed by Square sync.';

WITH eligible AS (
  SELECT client_id, (array_agg(id))[1] AS project_id
  FROM public.mkq_projects
  WHERE url <> ''
  GROUP BY client_id
  HAVING count(*) = 1
)
UPDATE public.mkq_square_invoices i
SET project_id = e.project_id
FROM eligible e
WHERE i.client_id = e.client_id AND i.project_id IS NULL;

WITH eligible AS (
  SELECT client_id, (array_agg(id))[1] AS project_id
  FROM public.mkq_projects
  WHERE url <> ''
  GROUP BY client_id
  HAVING count(*) = 1
)
UPDATE public.mkq_square_subscriptions s
SET project_id = e.project_id
FROM eligible e
WHERE s.client_id = e.client_id AND s.project_id IS NULL;