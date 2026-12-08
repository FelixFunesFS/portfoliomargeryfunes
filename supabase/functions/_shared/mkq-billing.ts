export type BillingLine = { project_id: string | null; description: string; amount_cents: number; discount_cents?: number };
export function lineNet(line: BillingLine) { return line.amount_cents - (line.discount_cents ?? 0); }
export function squareOrderLines(lines: BillingLine[]) {
  billingTotals(lines, 'none', 0);
  const discounts = lines.flatMap((line, i) => line.discount_cents ? [{ uid: `discount-${i}`, name: `${line.description} · Hosting discount`, type: 'FIXED_AMOUNT', scope: 'LINE_ITEM', amount_money: { amount: line.discount_cents, currency: 'USD' } }] : []);
  return { line_items: lines.map((line, i) => ({ name: line.description, quantity: '1', base_price_money: { amount: line.amount_cents, currency: 'USD' }, ...(line.discount_cents ? { applied_discounts: [{ discount_uid: `discount-${i}` }] } : {}) })), ...(discounts.length ? { discounts } : {}) };
}
export type TaxMode = 'inclusive' | 'exclusive' | 'none';
export const hostingTax = { state: 6, local: 3, total: 9 } as const;
export function isHosting(description: string) { return /\bhosting\b/i.test(description); }
export function billingTotals(lines: BillingLine[], mode: TaxMode, rate: number) {
  if (!lines.length || lines.length > 20 || lines.some(l => !Number.isSafeInteger(l.amount_cents) || l.amount_cents < 0 || !l.description.trim() || !Number.isSafeInteger(l.discount_cents ?? 0) || (l.discount_cents ?? 0) < 0 || (l.discount_cents ?? 0) > l.amount_cents)) throw new Error('Add valid line items; discounts must be between zero and the standard price.');
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new Error('Tax must be between 0 and 100%.');
  const amount = lines.reduce((sum, l) => sum + lineNet(l), 0);
  if (!Number.isSafeInteger(amount) || amount > 100000000) throw new Error('Amount exceeds the supported billing limit.');
  const basisPoints = Math.round(rate * 100);
  const tax = mode === 'none' ? 0 : Math.round(amount * basisPoints / (mode === 'inclusive' ? 10000 + basisPoints : 10000));
  return { subtotal: mode === 'inclusive' ? amount - tax : amount, tax, total: mode === 'exclusive' ? amount + tax : amount };
}
export function billingBlocker(d: {tax_confirmed:boolean; surcharge_requested:boolean; card_enabled:boolean; ach_enabled:boolean; cadence:string; save_card:boolean; tax_mode:string; tax_percent:number; line_items?: BillingLine[]}) {
  if (!d.tax_confirmed) return 'Confirm the tax treatment before sending.';
  if (d.surcharge_requested) return 'Card surcharges need verified Square eligibility and a compliant rate. No surcharge has been applied.';
  if (!d.card_enabled && !d.ach_enabled) return 'Enable at least one payment method.';
  if (d.cadence !== 'once' && d.ach_enabled) return 'Square subscriptions do not support ACH. Use a one-time invoice for ACH.';
  if (d.cadence !== 'once' && d.save_card && !d.card_enabled) return 'Card autopay needs card payments enabled.';
  if (d.cadence !== 'once' && d.tax_mode === 'inclusive' && d.tax_percent > 0) return 'Use tax-added pricing for a taxed Square subscription to avoid rounding drift.';
  return null;
}
export const hostingExample = [
  { project_id: null, description: 'Poco Coco Retreats · Website hosting', amount_cents: 4200 },
  { project_id: null, description: 'Misty Lister Yoga · Website hosting', amount_cents: 4200, discount_cents: 2200 },
];

/** Recurring autopay price: the client authorizes the full taxed amount on Square's signup page. */
export function autopayPrice(lines: BillingLine[], mode: TaxMode, rate: number) {
  const t = billingTotals(lines, mode, rate);
  return { amount: t.total, tax: t.tax };
}

const usd = (c: number) => `$${(c / 100).toFixed(2).replace(/\.00$/, '')}`;
/** Recurring plans carry one net price, so the plan name states each standard price and discount. */
export function recurringPlanName(title: string, lines: BillingLine[]) {
  const notes = lines.filter(l => (l.discount_cents ?? 0) > 0).map(l => `${l.description}: ${usd(l.amount_cents)} standard less ${usd(l.discount_cents!)} discount`);
  return (notes.length ? `${title} (${notes.join('; ')})` : title).slice(0, 255);
}
