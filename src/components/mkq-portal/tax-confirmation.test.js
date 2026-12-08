import { expect, test } from 'bun:test';
import { aiTaxVerification, approveWithTax, updateTaxVerification } from './tax-confirmation';

const draft = { tax_mode: 'exclusive', tax_percent: 9, tax_confirmed: true, cadence: 'once', ach_enabled: true, save_card: false };
test('AI preserves owner verification only for the same client and tax details', () => {
  const current = { ...draft, client_id: 'client-a' };
  expect(aiTaxVerification(current, current)).toBe(true);
  expect(aiTaxVerification(current, { ...current, tax_percent: 6 })).toBe(false);
  expect(aiTaxVerification(current, { ...current, client_id: 'client-b' })).toBe(false);
  expect(aiTaxVerification({ ...current, tax_confirmed: false }, current)).toBe(false);
});
test('billing frequency changes keep verified 9% added tax', () => {
  expect(updateTaxVerification(draft, { cadence: 'monthly' }).tax_confirmed).toBe(true);
});
test('payment options keep verified tax', () => {
  expect(updateTaxVerification(draft, { ach_enabled: false, save_card: true }).tax_confirmed).toBe(true);
});
test('changing 9% to 6% requires tax reapproval', () => {
  expect(updateTaxVerification(draft, { tax_percent: 6 }).tax_confirmed).toBe(false);
});
test('changing added tax to included tax requires reapproval', () => {
  expect(updateTaxVerification(draft, { tax_mode: 'inclusive' }).tax_confirmed).toBe(false);
});
test('setting the same tax details keeps confirmation', () => {
  expect(updateTaxVerification(draft, { tax_mode: 'exclusive', tax_percent: 9 }).tax_confirmed).toBe(true);
});
test('approval saves verification before Square action', async () => {
  const events = [];
  await approveWithTax({ ...draft, tax_confirmed: false }, true, async saved => {
    expect(saved.tax_confirmed).toBe(true); expect(saved.tax_percent).toBe(9); events.push('saved');
  }, async () => { events.push('square'); });
  expect(events).toEqual(['saved', 'square']);
});
test('verified drafts are not saved or verified a second time', async () => {
  const events = [];
  await approveWithTax(draft, true, async () => { events.push('saved'); }, async () => { events.push('square'); });
  expect(events).toEqual(['square']);
});
test('unchecked approval cannot save or call Square', async () => {
  let calls = 0;
  await expect(approveWithTax(draft, false, async () => { calls++; }, async () => { calls++; })).rejects.toThrow('Confirm');
  expect(calls).toBe(0);
});
test('failed verification save cannot call Square', async () => {
  let calls = 0;
  await expect(approveWithTax({ ...draft, tax_confirmed: false }, true, async () => { throw new Error('Save failed'); }, async () => { calls++; })).rejects.toThrow('Save failed');
  expect(calls).toBe(0);
});