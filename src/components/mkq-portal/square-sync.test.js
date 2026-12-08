import { test, expect } from 'bun:test';
import { squarePages, matchClient, subscriptionRecord } from '../../../supabase/functions/_shared/mkq-square-sync';
test('all Square pages are imported even after an empty page',async()=>{
 const cursors=[];const pages=[{items:[{id:'a'}],cursor:'next'},{items:[],cursor:'last'},{items:[{id:'b'}]}];
 expect(await squarePages(async c=>{cursors.push(c);return pages.shift();})).toEqual([{id:'a'},{id:'b'}]);expect(cursors).toEqual([undefined,'next','last']);
});
test('repeat cursor stops instead of an endless import',async()=>{await expect(squarePages(async()=>({items:[],cursor:'same'}))).rejects.toThrow('repeated');});
test('repeat sync matches the same Square customer instead of duplicating',()=>{
 const local={id:'local',name:'Misty Lister',email:'billing@example.test',square_customer_id:'square-misty'};
 expect(matchClient({id:'square-misty',given_name:'Misty'},[local])?.id).toBe('local');
});
test('unambiguous email links an existing client and preserves its identity',()=>{
 expect(matchClient({id:'square-misty',email_address:'BILLING@example.test'},[{id:'local',name:'Misty Lister',email:'billing@example.test',square_customer_id:null}])?.id).toBe('local');
});
test('ambiguous emails and already linked other customers never merge',()=>{
 const local={id:'a',name:'Misty',email:'billing@example.test',square_customer_id:null};
 expect(matchClient({id:'square',email_address:local.email},[local,{...local,id:'b'}])).toBeUndefined();
 expect(matchClient({id:'square',email_address:local.email},[{...local,square_customer_id:'other'}])).toBeUndefined();
});
test('import preserves actual status and does not expose card or access tokens',()=>{
 const record=subscriptionRecord({id:'s',customer_id:'c',location_id:'l',status:'PAUSED',card_id:'private-card',buyer_self_management_token:'private-token'},'local');
 expect(record.status).toBe('PAUSED');expect(record.has_saved_card).toBe(true);expect(record).not.toHaveProperty('card_id');expect(record).not.toHaveProperty('buyer_self_management_token');expect(record.amount_cents).toBeNull();
});
test('subscription price overrides plan amount without guessed hosting prices',()=>{
 const record=subscriptionRecord({id:'s',customer_id:'c',location_id:'l',status:'ACTIVE',price_override_money:{amount:6200,currency:'USD'}},'local',{subscription_plan_variation_data:{name:'Hosting',phases:[{cadence:'MONTHLY',pricing:{price:{amount:4200,currency:'USD'}}}]}});
 expect(record.amount_cents).toBe(6200);expect(record.cadence).toBe('MONTHLY');expect(record.name).toBe('Hosting');
});
test("hosting subscription uses local 9% default without changing Square price",()=>{const row=subscriptionRecord({id:"s",customer_id:"c",location_id:"l",status:"ACTIVE",price_override_money:{amount:4200,currency:"USD"}},"local",{subscription_plan_data:{name:"Website Hosting"}});expect(row.hosting_tax_default).toBe(9);expect(row.amount_cents).toBe(4200);});
test("non-hosting subscription has no inferred hosting tax",()=>expect(subscriptionRecord({id:"s",customer_id:"c",location_id:"l",status:"ACTIVE"},"local",{subscription_plan_data:{name:"Virtual Assistant"}}).hosting_tax_default).toBeNull());
