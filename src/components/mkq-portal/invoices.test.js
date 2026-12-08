import { test, expect } from 'bun:test';
import { invoiceRecord, invoiceKind } from '../../../supabase/functions/_shared/mkq-invoices';
test('invoice totals retain actual Square amounts and paid balances',()=>{
 const row=invoiceRecord({id:'a',location_id:'l',status:'PARTIALLY_PAID',payment_requests:[{due_date:'2026-12-10',computed_amount_money:{amount:2000,currency:'USD'},total_completed_amount_money:{amount:2000,currency:'USD'}},{due_date:'2027-01-10',computed_amount_money:{amount:4200,currency:'USD'},total_completed_amount_money:{amount:0,currency:'USD'}}]},'client');
 expect(row.amount_cents).toBe(6200);expect(row.paid_cents).toBe(2000);expect(row.due_date).toBe('2027-01-10');expect(row.status).toBe('PARTIALLY_PAID');
});
test('missing invoice amounts remain unknown rather than invented zero',()=>expect(invoiceRecord({id:'a',location_id:'l',status:'DRAFT'},null).amount_cents).toBeNull());
test('subscription invoice linkage comes from Square, not a title guess',()=>expect(invoiceKind({subscription_id:'s',invoice_number:'001'})).toBe('subscription'));
test('Square series-numbered invoices stay distinct from subscriptions',()=>{expect(invoiceKind({subscription_id:null,invoice_number:'00001117-R-0010'})).toBe('series');expect(invoiceKind({subscription_id:null,invoice_number:'0010'})).toBe('invoice');});
test('invoice order identity is retained to prevent duplicate payment sales',()=>{
 const row=invoiceRecord({id:'a',location_id:'l',order_id:'order-1',status:'PAID'},'client');
 expect(row.order_id).toBe('order-1');
});
test('invoice import never stores payment cards or recipient contact payloads',()=>{
 const row=invoiceRecord({id:'a',location_id:'l',status:'PAID',primary_recipient:{customer_id:'c',email_address:'private@example.test'},payment_requests:[{card_id:'private-card'}]},'client');
 expect(row).not.toHaveProperty('primary_recipient');expect(row).not.toHaveProperty('payment_requests');
});