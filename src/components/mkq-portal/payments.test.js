import { test, expect } from 'bun:test';
import { paymentRecord } from '../../../supabase/functions/_shared/mkq-payments';

test('direct payment import stores actual gross and refunded amounts without sensitive tenders', () => {
  const row = paymentRecord({
    id: 'p', location_id: 'l', customer_id: 'c', order_id: 'o', status: 'COMPLETED', source_type: 'CARD',
    amount_money: { amount: 9000, currency: 'USD' }, total_money: { amount: 10000, currency: 'USD' },
    refunded_money: { amount: 2500, currency: 'USD' }, receipt_url: 'https://squareup.com/receipt/test',
    card_details: { card: { last_4: '1234', fingerprint: 'private' } }, bank_details: { account_number: 'private' },
  }, 'local');
  expect(row.amount_cents).toBe(10000);
  expect(row.refunded_cents).toBe(2500);
  expect(row.client_id).toBe('local');
  expect(row).not.toHaveProperty('card_details');
  expect(row).not.toHaveProperty('bank_details');
  expect(row).not.toHaveProperty('customer_id');
});

test('missing payment totals remain unknown instead of becoming zero', () => {
  expect(paymentRecord({ id: 'p', location_id: 'l', status: 'PENDING' }, null).amount_cents).toBeNull();
});
