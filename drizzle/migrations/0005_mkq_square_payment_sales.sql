ALTER TABLE public.mkq_square_invoices ADD COLUMN order_id text;
CREATE INDEX mkq_square_invoices_order_idx ON public.mkq_square_invoices(order_id) WHERE order_id IS NOT NULL;

CREATE TABLE public.mkq_square_payments (
  id text PRIMARY KEY,
  client_id uuid REFERENCES public.mkq_clients(id),
  location_id text NOT NULL,
  order_id text,
  status text NOT NULL,
  source_type text NOT NULL DEFAULT '',
  currency text,
  amount_cents bigint CHECK (amount_cents IS NULL OR amount_cents >= 0),
  refunded_cents bigint NOT NULL DEFAULT 0 CHECK (refunded_cents >= 0),
  receipt_url text,
  note text NOT NULL DEFAULT '',
  created_at timestamptz,
  updated_at timestamptz,
  synced_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.mkq_square_payments TO authenticated;
GRANT ALL ON public.mkq_square_payments TO service_role;
ALTER TABLE public.mkq_square_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_payments_read ON public.mkq_square_payments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE INDEX mkq_square_payments_client_idx ON public.mkq_square_payments(client_id);
CREATE INDEX mkq_square_payments_order_idx ON public.mkq_square_payments(order_id) WHERE order_id IS NOT NULL;
CREATE INDEX mkq_square_payments_created_idx ON public.mkq_square_payments(created_at);