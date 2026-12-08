type Money = { amount: number; currency: string };
export type SquareInvoice = {
  id: string; location_id: string; order_id?: string; subscription_id?: string; invoice_number?: string;
  title?: string; status: string; public_url?: string; scheduled_at?: string;
  created_at?: string; updated_at?: string; primary_recipient?: { customer_id?: string };
  payment_requests?: { due_date?: string; computed_amount_money?: Money; total_completed_amount_money?: Money }[];
};
export function invoiceKind(invoice: { subscription_id: string | null; invoice_number: string | null }) {
  if (invoice.subscription_id) return 'subscription';
  // Square exposes individual series invoices, not the recurring schedule itself.
  // This label describes its invoice-number convention, not a verified active schedule.
  return /-R-\d+$/.test(invoice.invoice_number ?? '') ? 'series' : 'invoice';
}
export function invoiceRecord(invoice: SquareInvoice, clientId: string | null) {
  const requests = invoice.payment_requests ?? [];
  const amounts = requests.map(r => r.computed_amount_money);
  const paid = requests.map(r => r.total_completed_amount_money);
  const sum = (values: (Money | undefined)[]) => values.length && values.every(v => v && Number.isSafeInteger(v.amount))
    ? values.reduce((total, v) => total + (v?.amount ?? 0), 0) : null;
  const dates = requests.flatMap(r => r.due_date ? [r.due_date] : []).sort();
  return {
    id: invoice.id, client_id: clientId, location_id: invoice.location_id, order_id: invoice.order_id ?? null,
    subscription_id: invoice.subscription_id ?? null, invoice_number: invoice.invoice_number ?? null,
    title: invoice.title ?? '', status: invoice.status, currency: amounts.find(m => m)?.currency ?? null,
    amount_cents: sum(amounts), paid_cents: sum(paid), due_date: dates[dates.length - 1] ?? null,
    public_url: invoice.public_url ?? null, scheduled_at: invoice.scheduled_at ?? null,
    created_at: invoice.created_at ?? null, updated_at: invoice.updated_at ?? null, synced_at: new Date().toISOString(),
  };
}