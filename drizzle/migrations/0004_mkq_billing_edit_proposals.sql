CREATE TABLE public.mkq_billing_edits (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, kind text NOT NULL CHECK (kind IN ('invoice','subscription')), square_id text NOT NULL, original jsonb NOT NULL, proposed jsonb NOT NULL, status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','applying','applied','failed')), result jsonb, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.mkq_billing_edits TO authenticated;
GRANT ALL ON public.mkq_billing_edits TO service_role;
ALTER TABLE public.mkq_billing_edits ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_edits_read ON public.mkq_billing_edits FOR SELECT TO authenticated USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'::public.app_role));