export type BillingLine = { project_id: string | null; description: string; amount_cents: number };
export type TaxMode = 'inclusive' | 'exclusive' | 'none';
export const hostingTax = { state: 6, local: 3, total: 9 } as const;
export function isHosting(description: string) { return /\bhosting\b/i.test(description); }
export function billingTotals(lines: BillingLine[], mode: TaxMode, rate: number) {
  if (!lines.length || lines.length > 20 || lines.some(l => !Number.isSafeInteger(l.amount_cents) || l.amount_cents < 0 || !l.description.trim())) throw new Error('Add valid line items in cents.');
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new Error('Tax must be between 0 and 100%.');
  const amount = lines.reduce((sum, l) => sum + l.amount_cents, 0);
  if (!Number.isSafeInteger(amount) || amount > 100000000) throw new Error('Amount exceeds the supported billing limit.');
  const basisPoints = Math.round(rate * 100);
  const tax = mode === 'none' ? 0 : Math.round(amount * basisPoints / (mode === 'inclusive' ? 10000 + basisPoints : 10000));
  return { subtotal: mode === 'inclusive' ? amount - tax : amount, tax, total: mode === 'exclusive' ? amount + tax : amount };
}
export function billingBlocker(d: {tax_confirmed:boolean; surcharge_requested:boolean; card_enabled:boolean; ach_enabled:boolean; cadence:string; save_card:boolean; tax_mode:string; tax_percent:number}) {
  if (!d.tax_confirmed) return 'Confirm the tax treatment before sending.';
  if (d.surcharge_requested) return 'Card surcharges need verified Square eligibility and a compliant rate. No surcharge has been applied.';
  if (!d.card_enabled && !d.ach_enabled) return 'Enable at least one payment method.';
  if (d.cadence !== 'once' && d.ach_enabled) return 'Square subscriptions do not support ACH. Use a one-time invoice for ACH.';
  if (d.cadence !== 'once' && d.save_card) return 'Saving a card is available on one-time invoices. Subscription autopay must be authorized and set up in Square.';
  if (d.cadence !== 'once' && d.tax_mode === 'inclusive' && d.tax_percent > 0) return 'Use tax-added pricing for a taxed Square subscription to avoid rounding drift.';
  return null;
}
export const hostingExample = [
  { project_id: null, description: 'Poco Coco Retreats · Website hosting', amount_cents: 4200 },
  { project_id: null, description: 'Misty Lister Yoga · Discounted website hosting', amount_cents: 2000 },
];
