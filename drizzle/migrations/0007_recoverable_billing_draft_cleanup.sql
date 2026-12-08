ALTER TABLE public.mkq_billing_drafts ADD COLUMN deleted_at timestamptz;
ALTER TABLE public.mkq_billing_edits ADD COLUMN deleted_at timestamptz;
WITH ranked AS (SELECT id, row_number() OVER (PARTITION BY user_id,kind,square_id ORDER BY created_at DESC,id) AS position FROM public.mkq_billing_edits WHERE status='draft') UPDATE public.mkq_billing_edits e SET deleted_at=now() FROM ranked r WHERE e.id=r.id AND r.position>1;
CREATE UNIQUE INDEX mkq_one_pending_edit ON public.mkq_billing_edits(user_id,kind,square_id) WHERE status='draft' AND deleted_at IS NULL;