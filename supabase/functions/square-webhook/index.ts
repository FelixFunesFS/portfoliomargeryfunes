import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 const key=Deno.env.get('SQUARE_WEBHOOK_SIGNATURE_KEY'),url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!key||!url||!service)return json({error:'Webhook configuration incomplete'},500);
 const raw=await req.text(),signature=req.headers.get('x-square-hmacsha256-signature');if(!signature)return json({error:'Missing signature'},403);
 const cryptoKey=await crypto.subtle.importKey('raw',new TextEncoder().encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const mac=await crypto.subtle.sign('HMAC',cryptoKey,new TextEncoder().encode(url+'/functions/v1/square-webhook'+raw));const expected=btoa(String.fromCharCode(...new Uint8Array(mac)));let diff=expected.length^signature.length;for(let i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^(signature.charCodeAt(i)||0);if(diff!==0)return json({error:'Invalid signature'},403);
 try{const event=z.object({event_id:z.string().min(1),type:z.string(),data:z.object({object:z.record(z.unknown())})}).parse(JSON.parse(raw));const db=createClient(url,service);const {data:prior}=await db.from('mkq_webhook_events').select('event_id').eq('event_id',event.event_id).maybeSingle();if(prior)return json({received:true});
 const invoice=z.object({id:z.string(),status:z.string(),public_url:z.string().optional()}).safeParse(event.data.object.invoice);
 const payment=z.object({order_id:z.string(),status:z.string()}).safeParse(event.data.object.payment);
 const subscription=z.object({id:z.string(),status:z.string()}).safeParse(event.data.object.subscription);
 if(invoice.success){const status=invoice.data.status==='PAID'?'paid':invoice.data.status==='CANCELED'?'canceled':invoice.data.status==='DRAFT'?'square_draft':'sent';const {error}=await db.from('mkq_billing_drafts').update({status,...(invoice.data.public_url?{square_invoice_url:invoice.data.public_url}:{})}).eq('square_invoice_id',invoice.data.id);if(error)throw error;}
 // A completed payment alone can be a deposit; invoice status remains authoritative.
 if(payment.success&&payment.data.status==='COMPLETED'){const {data:record}=await db.from('mkq_billing_drafts').select('square_invoice_id').eq('square_order_id',payment.data.order_id).maybeSingle();if(record?.square_invoice_id){const connector=Deno.env.get('SQUARE_CONNECTION_KEY'),token=Deno.env.get('LOVABLE_API_KEY');if(!connector||!token)throw new Error('Square unavailable');const r=await fetch(`https://connector-gateway.lovable.dev/square/v2/invoices/${record.square_invoice_id}`,{headers:{Authorization:`Bearer ${token}`,'X-Connection-Api-Key':connector}});if(!r.ok)throw new Error(`Square status ${r.status}`);const result=await r.json();if(result.invoice?.status==='PAID'){const {error}=await db.from('mkq_billing_drafts').update({status:'paid'}).eq('square_invoice_id',record.square_invoice_id);if(error)throw error;}}}
 if(subscription.success&&subscription.data.status==='CANCELED'){const {error}=await db.from('mkq_billing_drafts').update({status:'canceled'}).eq('square_subscription_id',subscription.data.id);if(error)throw error;}
 const {error}=await db.from('mkq_webhook_events').insert({event_id:event.event_id});if(error&&error.code!=='23505')throw error;return json({received:true});
 }catch{return json({error:'Webhook processing failed; retry delivery'},500);}
});
