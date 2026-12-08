import { test, expect } from 'bun:test';
import { billingWorkflow, cadencePatch } from './billing-workflow';

test('one-time build billing creates an invoice even with save-card enabled', () => {
  expect(billingWorkflow({ cadence: 'once', save_card: true }).action).toBe('create_invoice');
});
test('monthly ongoing billing creates a subscription rather than an invoice', () => {
  expect(billingWorkflow({ cadence: 'monthly', save_card: false }).action).toBe('activate_subscription');
});
test('annual ongoing billing creates a subscription rather than an invoice', () => {
  expect(billingWorkflow({ cadence: 'yearly', save_card: false }).action).toBe('activate_subscription');
});
test('legacy recurring save-card drafts also create actual subscriptions, never payment links', () => {
  expect(billingWorkflow({ cadence: 'monthly', save_card: true }).action).toBe('activate_subscription');
  expect(billingWorkflow({ cadence: 'yearly', save_card: true }).action).toBe('activate_subscription');
});
test('recurring collection excludes unsupported ACH without changing tax verification', () => {
  expect(cadencePatch('monthly')).toEqual({ cadence: 'monthly', card_enabled: true, ach_enabled: false, save_card: false });
  expect(cadencePatch('yearly')).toEqual({ cadence: 'yearly', card_enabled: true, ach_enabled: false, save_card: false });
});
test('one-time invoices preserve chosen payment options', () => {
  expect(cadencePatch('once')).toEqual({ cadence: 'once' });
});