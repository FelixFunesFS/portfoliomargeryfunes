import { test, expect } from 'bun:test';
import { recurringSales } from './recurring-sales.js';
const today = '2026-12-08';
const invoice = (id, number, date, amount = 15435, extra = {}) => ({ id, invoice_number: number, due_date: date, amount_cents: amount, currency: 'USD', status: 'PAID', client_id: 'soul', location_id: 'location', title: 'STE App', ...extra });
test('monthly recurring includes every monthly series once, not each installment', () => {
  const data = recurringSales([{ id: 'web', client_id: 'soul', name: 'Web maintenance', status: 'ACTIVE', amount_cents: 2200, cadence: 'MONTHLY' }], [invoice('a', '1117-R-0001', '2026-11-30'), invoice('b', '1117-R-0002', '2026-12-31')], { today });
  expect(data.total).toBe(17635); expect(data.monthly).toBe(17635); expect(data.annual).toBe(211620); expect(data.rows.filter(r => r.included)).toHaveLength(2);
});
test('subscription-linked series invoices never double-count the subscription', () => {
  const data = recurringSales([{ id: 'sub', status: 'ACTIVE', amount_cents: 4200, cadence: 'MONTHLY' }], [invoice('a', '1-R-0001', '2026-11-11', 4494, { subscription_id: 'sub' }), invoice('b', '1-R-0002', '2026-12-11', 4494, { subscription_id: 'sub' })], { today });
  expect(data.total).toBe(4494); expect(data.rows).toHaveLength(1);
});
test('Erin monthly hosting uses actual billed $44.94 including tax without changing the $42 plan', () => {
  const sub = { id: 'erin', status: 'ACTIVE', amount_cents: null, cadence: 'MONTHLY' };
  const data = recurringSales([sub], [invoice('erin-invoice', '123', '2026-11-11', 4494, { subscription_id: 'erin' })], { today });
  expect(data.monthly).toBe(4494); expect(sub.amount_cents).toBeNull();
});
test('annual billing is a monthly equivalent, separate from actual monthly charges', () => {
  const data = recurringSales([{ id: 'annual', status: 'ACTIVE', amount_cents: 15800, cadence: 'ANNUAL' }], [invoice('a', '15-R-0001', '2026-02-20', 3602), invoice('b', '15-R-0002', '2027-02-20', 3602)], { today });
  expect(data.total).toBe(1617); expect(data.monthly).toBe(0); expect(data.other).toBe(1617);
});
test('latest canceled invoice excludes the series, even when older invoices were paid', () => {
  const data = recurringSales([], [invoice('a', 'drake-R-0001', '2026-10-03', 83000), invoice('b', 'drake-R-0002', '2026-11-03', 83000, { status: 'CANCELED' })], { today });
  expect(data.total).toBe(0); expect(data.rows[0].amount_cents).toBe(83000); expect(data.rows[0].reason).toContain('canceled');
});
test('overdue recurring invoices remain included when cadence is current', () => {
  const data = recurringSales([], [invoice('a', 'village-R-0001', '2026-11-27', 4270, { status: 'UNPAID' }), invoice('b', 'village-R-0002', '2026-12-27', 4270, { status: 'SCHEDULED' })], { today });
  expect(data.total).toBe(4270);
});
test('old series, unknown cadence, paused subscriptions and one-offs cannot inflate recurring', () => {
  const data = recurringSales([{ id: 'paused', status: 'PAUSED', cadence: 'MONTHLY', amount_cents: 45475 }], [invoice('a', 'old-R-0001', '2025-11-01'), invoice('b', 'old-R-0002', '2025-12-01'), invoice('c', 'one-R-0001', '2026-12-01'), invoice('d', 'plain', '2026-12-01', 100000)], { today });
  expect(data.total).toBe(0); expect(data.rows).toHaveLength(3); expect(data.reviewCount).toBe(2);
});
test('series identity includes location and client, not invoice number alone', () => {
  const data = recurringSales([], [invoice('a', '1-R-0001', '2026-11-01', 4200), invoice('b', '1-R-0002', '2026-12-01', 4200), invoice('c', '1-R-0001', '2026-11-01', 2000, { client_id: 'other' }), invoice('d', '1-R-0002', '2026-12-01', 2000, { client_id: 'other' })], { today });
  expect(data.total).toBe(6200); expect(data.rows).toHaveLength(2);
});
test('unknown subscription price and cadence remain excluded and visible for review', () => {
  const data = recurringSales([{ id: 'unpriced', status: 'ACTIVE', cadence: 'MONTHLY', amount_cents: null }, { id: 'unknown', status: 'ACTIVE', cadence: null, amount_cents: 4200 }], [], { today });
  expect(data.total).toBe(0); expect(data.reviewCount).toBe(2);
});