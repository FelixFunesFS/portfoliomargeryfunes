import { billingTotals, squareOrderLines, type BillingLine, type TaxMode } from './mkq-billing.ts';

type SubscriptionDraft = {
  id: string; title: string; line_items: BillingLine[]; cadence: string;
  tax_mode: TaxMode; tax_percent: number; due_date: string; notes: string;
};
type SquareCall = (path: string, method?: string, body?: unknown) => Promise<any>;
type SubscriptionPersistence = { square_plan_id: string; square_order_id: string; square_subscription_id?: string; status?: 'subscription_active' };

/** Recover only a uniquely identified subscription; never create billing during a sync. */
export function matchingSubscription(d: { square_plan_id: string; square_order_id: string; due_date: string }, customerId: string, subscriptions: { id: string; customer_id: string; plan_variation_id?: string; start_date?: string; phases?: { order_template_id?: string }[] }[]) {
  const matches = subscriptions.filter(s => s.customer_id === customerId && s.plan_variation_id === d.square_plan_id && s.start_date === d.due_date && s.phases?.some(p => p.order_template_id === d.square_order_id));
  if (matches.length > 1) throw new Error('Multiple Square subscriptions match this draft. Review Square before retrying.');
  return matches[0];
}

/** All billable services live in an order template, not a flattened plan name. */
export function subscriptionCatalog(d: SubscriptionDraft) {
  billingTotals(d.line_items, d.tax_mode, d.tax_percent);
  if (!['monthly', 'yearly'].includes(d.cadence)) throw new Error('Choose monthly or yearly first.');
  return {
    idempotency_key: `itemized-catalog-${d.id}`,
    batches: [{ objects: [
      ...d.line_items.map((l, i) => ({
        type: 'ITEM', id: `#service-${i}`, present_at_all_locations: true,
        item_data: { name: l.description, description: l.description, variations: [{
          type: 'ITEM_VARIATION', id: `#service-variation-${i}`, present_at_all_locations: true,
          item_variation_data: { item_id: `#service-${i}`, name: 'Recurring service', pricing_type: 'FIXED_PRICING', price_money: { amount: l.amount_cents, currency: 'USD' } },
        }] },
      })),
      { type: 'SUBSCRIPTION_PLAN', id: '#plan', subscription_plan_data: { name: d.title, all_items: true } },
      { type: 'SUBSCRIPTION_PLAN_VARIATION', id: '#plan-variation', subscription_plan_variation_data: {
        name: d.title, subscription_plan_id: '#plan', phases: [{ ordinal: 0, cadence: d.cadence === 'monthly' ? 'MONTHLY' : 'ANNUAL', pricing: { type: 'RELATIVE' } }],
      } },
    ] }],
  };
}

export function subscriptionOrder(d: SubscriptionDraft, locationId: string, customerId: string, variationIds: string[]) {
  if (variationIds.length !== d.line_items.length || variationIds.some(id => !id)) throw new Error('Square did not return every service item. No subscription was activated.');
  const order = squareOrderLines(d.line_items);
  return {
    idempotency_key: `itemized-template-${d.id}`,
    order: {
      state: 'DRAFT', location_id: locationId, customer_id: customerId, reference_id: d.id,
      ...order,
      line_items: order.line_items.map((l, i) => ({ ...l, catalog_object_id: variationIds[i], ...(d.notes ? { note: d.notes } : {}) })),
      ...(d.tax_mode !== 'none' && d.tax_percent > 0 ? { taxes: [{ uid: 'mkq-tax', name: 'Sales tax', percentage: String(d.tax_percent), type: d.tax_mode === 'inclusive' ? 'INCLUSIVE' : 'ADDITIVE', scope: 'ORDER' }] } : {}),
    },
  };
}

/** Only called after explicit owner confirmation. Never uses checkout links or a saved card. */
export async function createItemizedSubscription(d: SubscriptionDraft, locationId: string, customerId: string, square: SquareCall, persist: (values: SubscriptionPersistence) => Promise<void>) {
  const expected = billingTotals(d.line_items, d.tax_mode, d.tax_percent);
  const catalog = await square('catalog/batch-upsert', 'POST', subscriptionCatalog(d));
  const mapped = (local: string): string => catalog.id_mappings?.find((m: { client_object_id: string; object_id: string }) => m.client_object_id === local)?.object_id ?? '';
  const planId = mapped('#plan-variation');
  if (!planId) throw new Error('Square did not return the subscription plan. No subscription was activated.');
  const { order } = await square('orders', 'POST', subscriptionOrder(d, locationId, customerId, d.line_items.map((_, i) => mapped(`#service-variation-${i}`))));
  if (!order?.id || order.state !== 'DRAFT' || order.line_items?.length !== d.line_items.length || order.total_money?.currency !== 'USD' || order.total_money.amount !== expected.total) {
    throw new Error('Square’s itemized total does not match the reviewed draft. No subscription was activated. Review line items and tax rounding.');
  }
  await persist({ square_plan_id: planId, square_order_id: order.id });
  const { subscription } = await square('subscriptions', 'POST', {
    idempotency_key: `itemized-subscription-${d.id}`, location_id: locationId,
    customer_id: customerId, plan_variation_id: planId, start_date: d.due_date,
    phases: [{ ordinal: 0, order_template_id: order.id }],
  });
  if (!subscription?.id) throw new Error('Square did not confirm the subscription. Check Square before retrying.');
  await persist({ square_plan_id: planId, square_order_id: order.id, square_subscription_id: subscription.id, status: 'subscription_active' });
  return subscription;
}