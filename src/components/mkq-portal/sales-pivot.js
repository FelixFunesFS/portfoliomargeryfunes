// Pure aggregation over cached Square invoices/subscriptions/payments. Amounts stay integer cents.
const OPEN = new Set(['UNPAID', 'PARTIALLY_PAID', 'SCHEDULED', 'PAYMENT_PENDING']);
const SKIP = new Set(['CANCELED', 'DRAFT', 'FAILED', 'REFUNDED']);
export function invoiceMonth(inv) { return (inv.due_date ?? inv.created_at ?? '').slice(0, 7); }
export function invoiceFigures(inv, today) {
  if (SKIP.has(inv.status)) return null;
  const billed = inv.amount_cents ?? 0, paid = Math.min(inv.paid_cents ?? 0, billed), owed = OPEN.has(inv.status) ? billed - paid : 0;
  const overdue = owed > 0 && inv.due_date && inv.due_date < today ? owed : 0;
  return { billed, paid, owed, overdue };
}
export function monthlyRecurringCents(subs) {
  const per = { DAILY: 30, WEEKLY: 52 / 12, EVERY_TWO_WEEKS: 26 / 12, THIRTY_DAYS: 1, MONTHLY: 1, EVERY_TWO_MONTHS: 0.5, QUARTERLY: 1 / 3, EVERY_FOUR_MONTHS: 0.25, EVERY_SIX_MONTHS: 1 / 6, ANNUAL: 1 / 12, EVERY_TWO_YEARS: 1 / 24 };
  return subs.filter(s => s.status === 'ACTIVE' && s.amount_cents).reduce((t, s) => t + Math.round(s.amount_cents * (per[s.cadence ?? 'MONTHLY'] ?? 1)), 0);
}
export function pivot(invoices, { groupBy = 'month', year, clientName = () => '', today = new Date().toISOString().slice(0, 10) } = {}) {
  const rows = new Map(), total = { billed: 0, paid: 0, owed: 0, overdue: 0, count: 0 };
  for (const inv of invoices) {
    const month = invoiceMonth(inv); if (!month || (year && !month.startsWith(year))) continue;
    const f = invoiceFigures(inv, today); if (!f) continue;
    const key = groupBy === 'month' ? month : clientName(inv.client_id) || 'Unmatched client';
    const r = rows.get(key) ?? { key, billed: 0, paid: 0, owed: 0, overdue: 0, count: 0, ids: [] };
    for (const k of ['billed', 'paid', 'owed', 'overdue']) { r[k] += f[k]; total[k] += f[k]; }
    r.count++; total.count++; r.ids.push(inv.id); rows.set(key, r);
  }
  const list = [...rows.values()].sort((a, b) => groupBy === 'month' ? b.key.localeCompare(a.key) : b.billed - a.billed);
  return { rows: list, total };
}

export function paymentMonth(payment) { return (payment.created_at ?? '').slice(0, 7); }
export function paymentFigures(payment, invoiceOrderIds = new Set()) {
  if (payment.status !== 'COMPLETED' || (payment.order_id && invoiceOrderIds.has(payment.order_id))) return null;
  if (!Number.isSafeInteger(payment.amount_cents) || payment.amount_cents < 0) return null;
  const refunded = Math.min(Math.max(payment.refunded_cents ?? 0, 0), payment.amount_cents);
  const paid = payment.amount_cents - refunded;
  return { billed: paid, paid, owed: 0, overdue: 0, refunded };
}

/** Combine invoice cashflow and direct completed payments, excluding every invoice-order payment. */
export function salesPivot(invoices, payments, { groupBy = 'month', year, source = 'all', clientName = () => '', today = new Date().toISOString().slice(0, 10) } = {}) {
  const rows = new Map();
  const total = { billed: 0, paid: 0, owed: 0, overdue: 0, refunded: 0, count: 0 };
  const invoiceOrderIds = new Set(invoices.map(i => i.order_id).filter(Boolean));
  const add = (record, month, figures, kind) => {
    if (!month || (year && !month.startsWith(year))) return;
    const key = groupBy === 'month' ? month : clientName(record.client_id) || 'Unmatched client';
    const row = rows.get(key) ?? { key, billed: 0, paid: 0, owed: 0, overdue: 0, refunded: 0, count: 0, invoiceIds: [], paymentIds: [] };
    for (const k of ['billed', 'paid', 'owed', 'overdue']) { row[k] += figures[k]; total[k] += figures[k]; }
    row.refunded += figures.refunded ?? 0; total.refunded += figures.refunded ?? 0;
    row.count++; total.count++;
    row[kind === 'invoice' ? 'invoiceIds' : 'paymentIds'].push(record.id);
    rows.set(key, row);
  };
  if (source !== 'direct') for (const invoice of invoices) {
    const figures = invoiceFigures(invoice, today);
    if (figures) add(invoice, invoiceMonth(invoice), figures, 'invoice');
  }
  if (source !== 'invoice') for (const payment of payments) {
    const figures = paymentFigures(payment, invoiceOrderIds);
    if (figures) add(payment, paymentMonth(payment), figures, 'payment');
  }
  const list = [...rows.values()].sort((a, b) => groupBy === 'month' ? b.key.localeCompare(a.key) : b.billed - a.billed);
  return { rows: list, total };
}
export const realization = r => r.billed ? Math.round((r.paid / r.billed) * 100) : 0;
