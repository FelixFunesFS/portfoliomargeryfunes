CREATE TABLE public.mkq_square_subscriptions (
 id text PRIMARY KEY,
 client_id uuid NOT NULL REFERENCES public.mkq_clients(id),
 location_id text NOT NULL,
 plan_id text,
 name text NOT NULL,
 status text NOT NULL,
 cadence text,
 amount_cents bigint,
 currency text,
 start_date date,
 charged_through_date date,
 canceled_date date,
 has_saved_card boolean NOT NULL DEFAULT false,
 synced_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.mkq_square_subscriptions TO authenticated;
GRANT ALL ON public.mkq_square_subscriptions TO service_role;
ALTER TABLE public.mkq_square_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_subscriptions_read ON public.mkq_square_subscriptions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));