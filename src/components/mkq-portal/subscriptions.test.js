import { test, expect } from 'bun:test';
import { subscriptionCatalog, subscriptionOrder, createItemizedSubscription } from '../../../supabase/functions/_shared/mkq-subscriptions';
import { hostingExample } from '../../../supabase/functions/_shared/mkq-billing';

const draft = { id: 'reviewed-draft', title: 'Misty Lister website hosting', line_items: hostingExample, cadence: 'monthly', tax_mode: 'exclusive', tax_percent: 9, due_date: '2027-01-01', notes: 'Both websites' };
test('the subscription catalog includes Poco Coco and Yoga at $42 standard each', () => {
  const items = subscriptionCatalog(draft).batches[0].objects.filter(o => o.type === 'ITEM');
  expect(items.map(o => o.item_data.name)).toEqual(['Poco Coco Retreats · Website hosting', 'Misty Lister Yoga · Website hosting']);
  expect(items.map(o => o.item_data.variations[0].item_variation_data.price_money.amount)).toEqual([4200, 4200]);
});
test('the recurring order keeps Yoga’s $22 discount separate and applies 9% tax once', () => {
  const { order } = subscriptionOrder(draft, 'location', 'customer', ['poco-item', 'yoga-item']);
  expect(order.state).toBe('DRAFT');
  expect(order.line_items.map(l => l.catalog_object_id)).toEqual(['poco-item', 'yoga-item']);
  expect(order.line_items[0].applied_discounts).toBeUndefined();
  expect(order.line_items[1].applied_discounts).toEqual([{ discount_uid: 'discount-1' }]);
  expect(order.discounts[0].amount_money.amount).toBe(2200);
  expect(order.taxes[0].percentage).toBe('9');
});
test('every reviewed item survives a full 20-line subscription', () => {
  const line_items = Array.from({ length: 20 }, (_, i) => ({ project_id: null, description: `Service ${i}`, amount_cents: 100 + i }));
  const { order } = subscriptionOrder({ ...draft, line_items }, 'location', 'customer', line_items.map((_, i) => `item-${i}`));
  expect(order.line_items.map(l => l.name)).toEqual(line_items.map(l => l.description));
});
test('a missing catalog item blocks activation instead of dropping a project', () => {
  expect(() => subscriptionOrder(draft, 'location', 'customer', ['poco-item'])).toThrow('every service');
});
test('annual billing uses ANNUAL relative pricing for the full itemized order', () => {
  const variation = subscriptionCatalog({ ...draft, cadence: 'yearly' }).batches[0].objects.find(o => o.type === 'SUBSCRIPTION_PLAN_VARIATION');
  expect(variation.subscription_plan_variation_data.phases).toEqual([{ ordinal: 0, cadence: 'ANNUAL', pricing: { type: 'RELATIVE' } }]);
});
function fakeSquare(total = 6758) {
  const calls = [];
  const square = async (path, method, body) => {
    calls.push({ path, method, body });
    if (path === 'catalog/batch-upsert') return { id_mappings: ['#plan-variation', '#service-variation-0', '#service-variation-1'].map((id, i) => ({ client_object_id: id, object_id: `catalog-${i}` })) };
    if (path === 'orders') return { order: { ...body.order, id: 'template', total_money: { amount: total, currency: 'USD' } } };
    if (path === 'subscriptions') return { subscription: { id: 'real-subscription', status: 'PENDING' } };
    throw new Error(`Unexpected Square call ${path}`);
  };
  return { square, calls };
}
test('approval creates a real customer subscription with both lines totaling $67.58 and no checkout or card charge', async () => {
  const { square, calls } = fakeSquare();
  let persisted;
  const result = await createItemizedSubscription(draft, 'location', 'customer', square, async values => { persisted = values; });
  expect(result.id).toBe('real-subscription');
  expect(calls.map(c => c.path)).toEqual(['catalog/batch-upsert', 'orders', 'subscriptions']);
  expect(persisted).toEqual({ square_plan_id: 'catalog-0', square_order_id: 'template' });
  expect(calls[2].body).toEqual({ idempotency_key: 'itemized-subscription-reviewed-draft', location_id: 'location', customer_id: 'customer', plan_variation_id: 'catalog-0', start_date: '2027-01-01', phases: [{ ordinal: 0, order_template_id: 'template' }] });
});
test('mismatched Square totals block the live subscription call', async () => {
  const { square, calls } = fakeSquare(2180);
  await expect(createItemizedSubscription(draft, 'location', 'customer', square, async () => {})).rejects.toThrow('does not match');
  expect(calls.some(c => c.path === 'subscriptions')).toBe(false);
});
test('a storage failure cannot activate a subscription', async () => {
  const { square, calls } = fakeSquare();
  await expect(createItemizedSubscription(draft, 'location', 'customer', square, async () => { throw new Error('storage failure'); })).rejects.toThrow('storage failure');
  expect(calls.some(c => c.path === 'subscriptions')).toBe(false);
});
test('retry uses exactly the same record-derived keys for every Square write', async () => {
  const { square, calls } = fakeSquare();
  for (let i = 0; i < 2; i++) await createItemizedSubscription(draft, 'location', 'customer', square, async () => {});
  expect(calls.slice(0, 3).map(c => c.body.idempotency_key)).toEqual(calls.slice(3).map(c => c.body.idempotency_key));
});