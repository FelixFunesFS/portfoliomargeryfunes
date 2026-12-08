import { test, expect } from 'bun:test';
import { pivot, monthlyRecurringCents, invoiceFigures, paymentFigures, salesPivot } from './sales-pivot.js';
const t = '2026-12-08';
test('overdue counts only unpaid balance past due', () => {
  expect(invoiceFigures({ status: 'PARTIALLY_PAID', amount_cents: 6758, paid_cents: 3000, due_date: '2026-11-30' }, t)).toEqual({ billed: 6758, paid: 3000, owed: 3758, overdue: 3758 });
  expect(invoiceFigures({ status: 'UNPAID', amount_cents: 4200, paid_cents: 0, due_date: '2026-12-20' }, t).overdue).toBe(0);
});
test('canceled invoices are excluded from totals', () => {
  const { total } = pivot([{ id: 'a', status: 'PAID', amount_cents: 4200, paid_cents: 4200, due_date: '2026-12-01' }, { id: 'b', status: 'CANCELED', amount_cents: 9999, due_date: '2026-12-01' }], { today: t });
  expect(total.billed).toBe(4200); expect(total.paid).toBe(4200);
});
test('MRR normalizes annual and active only', () => {
  expect(monthlyRecurringCents([{ status: 'ACTIVE', amount_cents: 4200, cadence: 'MONTHLY' }, { status: 'ACTIVE', amount_cents: 24000, cadence: 'ANNUAL' }, { status: 'CANCELED', amount_cents: 999, cadence: 'MONTHLY' }])).toBe(6200);
});
test('direct payments subtract refunds and reject canceled or unknown amounts', () => {
  expect(paymentFigures({ status: 'COMPLETED', amount_cents: 10000, refunded_cents: 2500 })).toEqual({ billed: 7500, paid: 7500, owed: 0, overdue: 0, refunded: 2500 });
  expect(paymentFigures({ status: 'CANCELED', amount_cents: 10000, refunded_cents: 0 })).toBeNull();
  expect(paymentFigures({ status: 'COMPLETED', amount_cents: null, refunded_cents: 0 })).toBeNull();
});
test('invoice-linked payments are never counted twice', () => {
  const invoices = [{ id: 'i', order_id: 'invoice-order', client_id: 'c', status: 'PAID', amount_cents: 4200, paid_cents: 4200, due_date: '2026-12-01' }];
  const payments = [
    { id: 'linked', order_id: 'invoice-order', client_id: 'c', status: 'COMPLETED', amount_cents: 4200, refunded_cents: 0, created_at: '2026-12-01T12:00:00Z' },
    { id: 'direct', order_id: 'direct-order', client_id: 'c', status: 'COMPLETED', amount_cents: 10000, refunded_cents: 2500, created_at: '2026-12-02T12:00:00Z' },
    { id: 'canceled', status: 'CANCELED', amount_cents: 9999, refunded_cents: 0, created_at: '2026-12-03T12:00:00Z' },
  ];
  const all = salesPivot(invoices, payments, { today: t });
  expect(all.total).toEqual({ billed: 11700, paid: 11700, owed: 0, overdue: 0, refunded: 2500, count: 2 });
  expect(all.rows[0].invoiceIds).toEqual(['i']);
  expect(all.rows[0].paymentIds).toEqual(['direct']);
  expect(salesPivot(invoices, payments, { source: 'direct', today: t }).total.paid).toBe(7500);
  expect(salesPivot(invoices, payments, { source: 'invoice', today: t }).total.paid).toBe(4200);
});
test('direct payments add no owed or overdue balance', () => {
  const { total } = salesPivot([], [{ id: 'p', status: 'COMPLETED', amount_cents: 4200, refunded_cents: 0, created_at: '2026-12-01T12:00:00Z' }], { today: t });
  expect(total.paid).toBe(4200); expect(total.owed).toBe(0); expect(total.overdue).toBe(0);
});
