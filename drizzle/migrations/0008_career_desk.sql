CREATE TABLE public.career_jobs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 company text NOT NULL DEFAULT '',
 title text NOT NULL DEFAULT '',
 url text NOT NULL DEFAULT '',
 posting text NOT NULL DEFAULT '',
 stage text NOT NULL DEFAULT 'saved' CHECK (stage IN ('saved','applied','contacted','interview','offer','closed')),
 fit jsonb,
 notes text NOT NULL DEFAULT '',
 follow_up_on date,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.career_jobs TO authenticated;
GRANT ALL ON public.career_jobs TO service_role;
ALTER TABLE public.career_jobs ENABLE ROW LEVEL SECURITY;
CREATE INDEX career_jobs_user_created_idx ON public.career_jobs (user_id, created_at DESC);
CREATE POLICY owner_jobs ON public.career_jobs FOR ALL TO authenticated
 USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()),'admin')))
 WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()),'admin')));

CREATE TABLE public.career_materials (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 job_id uuid NOT NULL REFERENCES public.career_jobs(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK (kind IN ('resume','pitch')),
 content text NOT NULL DEFAULT '',
 request_id uuid UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.career_materials TO authenticated;
GRANT ALL ON public.career_materials TO service_role;
ALTER TABLE public.career_materials ENABLE ROW LEVEL SECURITY;
CREATE INDEX career_materials_job_idx ON public.career_materials (job_id, created_at DESC);
CREATE INDEX career_materials_user_idx ON public.career_materials (user_id);
CREATE POLICY owner_materials ON public.career_materials FOR ALL TO authenticated
 USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()),'admin')))
 WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()),'admin')));