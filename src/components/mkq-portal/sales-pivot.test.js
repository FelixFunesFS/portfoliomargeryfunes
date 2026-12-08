import { test, expect } from 'bun:test';
import { pivot, monthlyRecurringCents, invoiceFigures } from './sales-pivot.js';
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
