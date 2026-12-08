import { test, expect } from 'bun:test';
import { billingTotals, billingBlocker, hostingExample, hostingTax, lineNet, squareOrderLines, recurringPlanName } from '../../../supabase/functions/_shared/mkq-billing';
const defaults = {tax_confirmed:true,surcharge_requested:false,card_enabled:true,ach_enabled:true,cadence:'once',save_card:true,tax_mode:'inclusive',tax_percent:0};
test('Poco Coco hosting is $42',()=>expect(hostingExample[0].amount_cents).toBe(4200));
test('Yoga standard hosting price is $42',()=>expect(hostingExample[1].amount_cents).toBe(4200));
test('Yoga hosting discount is $22',()=>expect(hostingExample[1].discount_cents).toBe(2200));
test('Yoga net hosting stays $20',()=>expect(lineNet(hostingExample[1])).toBe(2000));
test('Square invoice preserves $42 standard price and $22 line discount',()=>{
 const order=squareOrderLines(hostingExample);
 expect(order.line_items[1].base_price_money.amount).toBe(4200);
 expect(order.line_items[1].applied_discounts).toEqual([{discount_uid:'discount-1'}]);
 expect(order.discounts).toEqual([{uid:'discount-1',name:'Misty Lister Yoga · Website hosting · Hosting discount',type:'FIXED_AMOUNT',scope:'LINE_ITEM',amount_money:{amount:2200,currency:'USD'}}]);
});
test('discount cannot exceed standard price',()=>expect(()=>billingTotals([{project_id:null,description:'Hosting',amount_cents:4200,discount_cents:4201}],'none',0)).toThrow());
test('discount must be whole nonnegative cents',()=>{
 for(const discount_cents of [-1,22.5])expect(()=>billingTotals([{project_id:null,description:'Hosting',amount_cents:4200,discount_cents}],'none',0)).toThrow();
});
test('recurring discounted drafts are allowed',()=>expect(billingBlocker({...defaults,cadence:'monthly',ach_enabled:false,save_card:true,line_items:hostingExample})).toBeNull());
test('legacy plan descriptions include both projects and the $22 Yoga discount',()=>expect(recurringPlanName('Website hosting',hostingExample)).toBe('Website hosting (Poco Coco Retreats · Website hosting: $42 standard; Misty Lister Yoga · Website hosting: $42 standard less $22 discount)'));
test('recurring discounted hosting with 9% tax is $67.58',()=>expect(billingTotals(hostingExample,'exclusive',9).total).toBe(6758));
test('combined hosting is $62 with included taxes',()=>expect(billingTotals(hostingExample,'inclusive',8).total).toBe(6200));
test('inclusive tax is extracted, not added',()=>expect(billingTotals([{project_id:null,description:'Hosting',amount_cents:10800}],'inclusive',8)).toEqual({subtotal:10000,tax:800,total:10800}));
test('ACH invoice has no method surcharge',()=>expect(billingTotals(hostingExample,'none',0).total).toBe(6200));
test('unconfirmed tax cannot send',()=>expect(billingBlocker({...defaults,tax_confirmed:false})).toContain('Confirm'));
test('unverified card surcharge cannot send',()=>expect(billingBlocker({...defaults,surcharge_requested:true})).toContain('surcharges'));
test('subscriptions with ACH cannot activate',()=>expect(billingBlocker({...defaults,cadence:'monthly'})).toContain('do not support ACH'));
test('fractional cents rejected',()=>expect(()=>billingTotals([{project_id:null,description:'Hosting',amount_cents:42.5}],'none',0)).toThrow());
test('hosting tax is 6% SC plus 3% local, totaling 9%',()=>expect(hostingTax).toEqual({state:6,local:3,total:9}));
test('9% hosting added to $62 is $5.58, totaling $67.58',()=>expect(billingTotals(hostingExample,'exclusive',hostingTax.total)).toEqual({subtotal:6200,tax:558,total:6758}));
test('9% included hosting preserves $62, with $5.12 included tax',()=>expect(billingTotals(hostingExample,'inclusive',hostingTax.total)).toEqual({subtotal:5688,tax:512,total:6200}));

import { autopayPrice } from '../../../supabase/functions/_shared/mkq-billing';
test('recurring card autopay is allowed when cards are accepted',()=>expect(billingBlocker({...defaults,cadence:'monthly',ach_enabled:false,save_card:true,tax_mode:'exclusive'})).toBeNull());
test('recurring autopay needs cards enabled',()=>expect(billingBlocker({...defaults,cadence:'monthly',ach_enabled:false,card_enabled:false,save_card:true,tax_mode:'exclusive'})).toBeTruthy());
test('autopay price for $42 hosting with 9% tax added is $45.78',()=>expect(autopayPrice([{project_id:null,description:'Hosting',amount_cents:4200}],'exclusive',9)).toEqual({amount:4578,tax:378}));
