export type SquareCustomer = {id:string;given_name?:string;family_name?:string;company_name?:string;email_address?:string};
export type LocalClient = {id:string;name:string;email:string;square_customer_id:string|null};
import { hostingTax, isHosting } from './mkq-billing.ts';
export type SquareSubscription = {id:string;customer_id:string;location_id:string;plan_variation_id?:string;plan_id?:string;status:string;start_date?:string;charged_through_date?:string;canceled_date?:string;card_id?:string;price_override_money?:{amount:number;currency:string}};
export type CatalogPlan = {id?:string;subscription_plan_data?:{name?:string;phases?:PlanPhase[]};subscription_plan_variation_data?:{name?:string;phases?:PlanPhase[]}};
type PlanPhase = {ordinal?:number;cadence?:string;recurring_price_money?:{amount:number;currency:string};pricing?:{price?:{amount:number;currency:string}}};
export function customerName(c:SquareCustomer){return [c.given_name,c.family_name].filter(Boolean).join(' ').trim()||c.company_name||'Square customer';}
export function matchClient(c:SquareCustomer,clients:LocalClient[]){
 const linked=clients.find(l=>l.square_customer_id===c.id);if(linked)return linked;
 const email=c.email_address?.trim().toLowerCase();
 const matches=clients.filter(l=>!l.square_customer_id&&(email?l.email.trim().toLowerCase()===email:!l.email&&l.name.trim().toLowerCase()===customerName(c).toLowerCase()));
 return matches.length===1?matches[0]:undefined;
}
export async function squarePages<T>(read:(cursor?:string)=>Promise<{items:T[];cursor?:string}>):Promise<T[]>{
 const items:T[]=[],seen=new Set<string>();let cursor:string|undefined;
 do{const page=await read(cursor);items.push(...page.items);cursor=page.cursor;if(cursor){if(seen.has(cursor))throw new Error('Square repeated a page. Refresh stopped safely.');seen.add(cursor);}}while(cursor);
 return items;
}
export function subscriptionRecord(s:SquareSubscription,clientId:string,plan?:CatalogPlan){
 const data=plan?.subscription_plan_variation_data??plan?.subscription_plan_data;
 const phases=[...(data?.phases??[])].sort((a,b)=>(a.ordinal??0)-(b.ordinal??0));
 const phase=phases[phases.length-1];
 const price=s.price_override_money??phase?.pricing?.price??phase?.recurring_price_money;
 const name=data?.name||'Square subscription';
 return {id:s.id,client_id:clientId,location_id:s.location_id,plan_id:s.plan_variation_id??s.plan_id??null,name,status:s.status,cadence:phase?.cadence??null,amount_cents:price?.amount??null,currency:price?.currency??null,start_date:s.start_date??null,charged_through_date:s.charged_through_date??null,canceled_date:s.canceled_date??null,has_saved_card:!!s.card_id,hosting_tax_default:isHosting(name)?hostingTax.total:null,synced_at:new Date().toISOString()};
}