import { useEffect, useState } from 'react';
import { ExternalLink, Save, ShieldCheck, Sparkles, Trash2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { editBlocker, type EditKind, type EditValues, type EditOriginal } from '../../../supabase/functions/_shared/mkq-billing-edits';
export type EditTarget = { kind: EditKind; square_id: string };
type Proposal = { id: string; kind: EditKind; square_id: string; original: EditOriginal; proposed: EditValues; status: string; deleted_at?: string | null; result?: {status:string;version:number} | null };
const money = (v: number | null, currency: string) => v === null ? 'Not reported' : new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v / 100);
export default function BillingEditDesk({ target, invoke, onApplied }: { target: EditTarget | null; invoke: (body: unknown) => Promise<any>; onApplied: () => Promise<void> }) {
  const [showTrash,setShowTrash]=useState(false),[deleteTarget,setDeleteTarget]=useState<Proposal|null>(null);
  const [edit, setEdit] = useState<Proposal | null>(null), [values, setValues] = useState<EditValues | null>(null);
  const [saved, setSaved] = useState<Proposal[]>([]), [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState(''), [command, setCommand] = useState(''), [review, setReview] = useState(false);
  async function loadSaved() {
    const { data, error } = await supabase.from('mkq_billing_edits').select('*').order('created_at', { ascending: false }).limit(50);
    if (error) throw error;
    setSaved((data ?? []).map(d => ({ ...d, kind: d.kind as EditKind, original: d.original as unknown as EditOriginal, proposed: d.proposed as unknown as EditValues, result: d.result as unknown as Proposal['result'] })));
  }
  async function run(fn: () => Promise<void>) { setBusy(true); setMessage(''); try { await fn(); } catch (e) { setMessage(e instanceof Error ? e.message : 'Request failed.'); } finally { setBusy(false); } }
  async function trash(d:Proposal,restore=false){await run(async()=>{await invoke({action:restore?'restore_edit':'delete_edit',id:d.id,confirmed:true});setDeleteTarget(null);if(edit?.id===d.id)setOpen(false);await loadSaved();setMessage(restore?'Proposal restored. Square unchanged.':'Proposal moved to Trash. Square unchanged.');});}
  function display(d: Proposal) { setEdit(d); setValues(d.proposed); setReview(false); setCommand(''); setMessage(''); setOpen(true); }
  useEffect(() => { void loadSaved().catch(e => setMessage(e.message)); }, []);
  useEffect(() => { if (!target) return; setOpen(true); setEdit(null); setValues(null); void run(async () => { const { edit: d } = await invoke({ action: 'open_edit', ...target }); display(d); await loadSaved(); }); }, [target]);
  const update = (patch: Partial<EditValues>) => { setValues(v => v ? { ...v, ...patch } : v); setReview(false); };
  const blocker = edit && values ? editBlocker(edit.kind, edit.original, values) : null;
  const changed = edit && values && JSON.stringify(edit.proposed) !== JSON.stringify(values);
  const fields: { key: keyof EditValues; label: string; format: (v: EditValues) => string }[] = edit?.kind === 'subscription' ? [
    { key: 'amount_cents', label: 'Price per billing period', format: v => money(v.amount_cents, edit.original.currency) },
    { key: 'tax_percent', label: 'Tax added to price', format: v => `${v.tax_percent}%` },
  ] : [
    { key: 'title', label: 'Title', format: v => v.title || '—' }, { key: 'notes', label: 'Client-facing note', format: v => v.notes || '—' },
    { key: 'due_date', label: 'Installment due date', format: v => v.due_date || '—' },
    { key: 'card_enabled', label: 'Accept cards', format: v => v.card_enabled ? 'Yes' : 'No' }, { key: 'ach_enabled', label: 'Accept ACH', format: v => v.ach_enabled ? 'Yes' : 'No' }, { key: 'save_card', label: 'Offer save card', format: v => v.save_card ? 'Yes' : 'No' },
  ];
  return <>
    {saved.length > 0 && <details className="mb-6"><summary className="cursor-pointer py-3 font-medium">Billing edit proposals · {saved.filter(d => d.status === 'draft'&&!d.deleted_at).length} awaiting review</summary><Button variant="outline" onClick={()=>setShowTrash(v=>!v)}><Trash2/>{showTrash?'Show proposals':'Trash'}</Button>{saved.filter(d=>showTrash?!!d.deleted_at:!d.deleted_at).map(d => <div className="portal-record" key={d.id}><div><h3>{d.original.label}</h3><p className="portal-muted">{d.kind} · {d.status === 'failed' || d.status === 'applying' ? 'Check Square before attempting another change' : d.status === 'draft' ? 'Not approved or sent' : 'Applied in Square'}</p></div><div className="portal-actions">{d.deleted_at?<Button variant="outline" disabled={busy} onClick={()=>trash(d,true)}><Undo2/>Restore</Button>:<><Button variant="outline" onClick={() => display(d)}>Review {d.status === 'draft' ? 'draft' : 'result'}</Button>{d.status==='draft'&&<Button variant="outline" size="icon" aria-label={`Delete proposal ${d.original.label}`} disabled={busy} onClick={()=>setDeleteTarget(d)}><Trash2/></Button>}</>}</div></div>)}</details>}
    {message && !open && <p className="portal-error" role="status">{message}</p>}
    <Dialog open={!!deleteTarget} onOpenChange={v=>{if(!v&&!busy)setDeleteTarget(null);}}><DialogContent className="mkq-consulting mkq-portal portal-edit-dialog"><DialogTitle>Delete this edit proposal?</DialogTitle><DialogDescription>Move {deleteTarget?.original.label} to Trash. You can restore it later. Nothing changes in Square.</DialogDescription><div className="portal-actions"><Button variant="outline" disabled={busy} onClick={()=>setDeleteTarget(null)}>Keep proposal</Button><Button disabled={busy} onClick={()=>{if(deleteTarget)void trash(deleteTarget);}}><Trash2/>Move to Trash</Button></div></DialogContent></Dialog>
    <Dialog open={open} onOpenChange={value => { if (!busy) { setOpen(value); setReview(false); } }}>
      <DialogContent className="mkq-consulting mkq-portal portal-edit-dialog" onInteractOutside={e => { if (busy) e.preventDefault(); }} onEscapeKeyDown={e => { if (busy) e.preventDefault(); }}>
        <DialogTitle>{review ? 'Approve billing changes' : edit ? `Edit ${edit.kind}` : 'Opening Square record…'}</DialogTitle>
        <DialogDescription>{edit?.original.label ?? 'Reading the current billing values.'}</DialogDescription>
        {message && <p className="portal-error" role="status">{message}</p>}
        {!edit || !values ? <p>{busy ? 'Reading from Square…' : 'Select a billing record to edit.'}</p> : <>
          <p className="portal-muted">Square status: {edit.original.status.toLowerCase().replace(/_/g, ' ')} · {edit.status === 'draft' ? 'Proposal only — no live changes' : edit.status}</p>
          {edit.status === 'draft' && !review && <>
            <div className="portal-command-row"><label>Describe your changes<textarea value={command} maxLength={1500} disabled={busy} onChange={e => setCommand(e.target.value)} placeholder={edit.kind === 'subscription' ? 'Change hosting to $62 per period and add 9% tax.' : 'Change the balance due date to January 15, 2027 and enable ACH.'} /></label><Button disabled={busy || !command.trim()} onClick={() => run(async () => { const { suggestion } = await invoke({ action: 'interpret_edit', id: edit.id, values, command, request_id: crypto.randomUUID() }); const { clarifications, ...next } = suggestion; setValues(next); setReview(false); setMessage(['AI changes prepared for review. Nothing sent.', ...(clarifications ?? [])].join(' ')); })}><Sparkles />{busy ? 'Working…' : 'Prepare with AI'}</Button></div>
            <fieldset className="portal-form" disabled={busy}>
              {edit.kind === 'invoice' ? <>
                <label>Invoice title<input value={values.title} maxLength={200} onChange={e => update({ title: e.target.value })} /></label>
                <label>Client-facing note<textarea value={values.notes} maxLength={2000} onChange={e => update({ notes: e.target.value })} /></label>
                {edit.original.payment_dates.length > 0 && <div className="portal-fields"><label>Payment installment<select value={values.payment_uid} onChange={e => { const p = edit.original.payment_dates.find(p => p.uid === e.target.value); if (p) update({ payment_uid: p.uid, due_date: p.due_date }); }}>{edit.original.payment_dates.map(p => <option key={p.uid} value={p.uid}>{p.label} · {p.due_date}</option>)}</select></label><label>Due date<input type="date" value={values.due_date} onChange={e => update({ due_date: e.target.value })} /></label></div>}
                {(['card_enabled', 'ach_enabled', 'save_card'] as const).map(key => <label className="portal-check" key={key}><input type="checkbox" checked={values[key]} onChange={e => update({ [key]: e.target.checked })} />{key === 'card_enabled' ? 'Accept cards' : key === 'ach_enabled' ? 'Accept ACH · no surcharge' : 'Offer customer save-card option'}</label>)}
                <p className="portal-note">Invoice total: {money(edit.original.values.amount_cents, edit.original.currency)}. Line items, invoice tax, and recurring invoice schedules are managed in Square. Saving a card does not authorize a charge.</p>
              </> : <>
                <label>Price per billing period ($)<input type="number" min="0.01" step="0.01" disabled={!edit.original.amount_editable} value={values.amount_cents === null ? '' : values.amount_cents / 100} onChange={e => update({ amount_cents: Math.round(Number(e.target.value) * 100) })} /></label>
                {!edit.original.amount_editable && <p className="portal-note">This itemized plan’s price must be edited in Square.</p>}
                <label>Tax added to price (%)<input type="number" min="0" max="100" step="0.0001" value={values.tax_percent} onChange={e => update({ tax_percent: Number(e.target.value), tax_confirmed: false })} /></label>
                <label className="portal-check"><input type="checkbox" checked={values.tax_confirmed} onChange={e => update({ tax_confirmed: e.target.checked })} />I verified this subscription’s tax rate.</label>
                <p className="portal-note">Changes affect future billing under the existing plan and payment authorization; issued invoices stay unchanged. {edit.original.has_saved_card ? 'This subscription already has a saved card in Square.' : 'No saved card is reported.'} Cadence and payment authorization stay unchanged.</p>
              </>}
            </fieldset>
            {blocker && <p className="portal-error">{blocker}</p>}
            <div className="portal-actions"><Button variant="outline" disabled={busy} onClick={() => run(async () => { const { edit: d } = await invoke({ action: 'save_edit', id: edit.id, values }); setEdit(d); await loadSaved(); setMessage('Proposal saved. Nothing changed in Square.'); })}><Save />Save proposal</Button><Button variant="outline" disabled={busy} onClick={()=>{setValues(edit.proposed);setReview(false);}}>Discard changes</Button><Button disabled={busy || !!blocker} onClick={() => run(async () => { const { edit: d } = await invoke({ action: 'save_edit', id: edit.id, values }); setEdit(d); setValues(d.proposed); setReview(true); await loadSaved(); })}><ShieldCheck />Review changes</Button></div>
            {changed && <p className="portal-note">Unsaved changes</p>}
          </>}
          {(review || edit.status !== 'draft') && <>
            <div className="portal-edit-comparison"><div className="portal-total-row"><strong>Current when opened</strong><strong>Proposed</strong></div>{fields.map(f => <div key={f.key}><p className="portal-muted">{f.label}</p><div className="portal-total-row"><span>{f.format(edit.original.values)}</span><strong>{f.format(values)}</strong></div></div>)}</div>
            {edit.status === 'applied' && edit.kind === 'invoice' && edit.result?.status === 'DRAFT' && !review && <Button onClick={() => setReview(true)}><ShieldCheck />Review & send invoice</Button>}
            {review && <><p className="portal-error">{edit.status === 'applied' ? 'Square will publish this approved draft and deliver it using the invoice’s existing delivery method.' : edit.kind === 'invoice' ? edit.original.status === 'DRAFT' ? 'Approval updates the Square draft only. It will not publish or email it.' : 'Approval updates an already issued invoice. Square may notify the client of changes.' : 'Approval changes future recurring billing. Existing saved-card authorization may charge the new amount on the next billing cycle.'}</p><div className="portal-actions"><Button disabled={busy} onClick={() => run(async () => { const { result } = await invoke({ action: edit.status === 'applied' ? 'publish_edit' : 'apply_edit', id: edit.id, confirmed: true }); setEdit({ ...edit, status: 'applied', result }); setReview(false); await Promise.all([loadSaved(), onApplied()]); setMessage('Approved changes applied in Square.'); })}><ShieldCheck />{busy ? 'Applying…' : edit.status === 'applied' ? 'Approve & send invoice' : 'Approve & apply in Square'}</Button><Button variant="outline" disabled={busy} onClick={() => setReview(false)}>Back to edit</Button></div></>}
          </>}
          <Button variant="outline" asChild><a href={edit.kind === 'invoice' ? 'https://app.squareup.com/dashboard/invoices/overview' : 'https://app.squareup.com/dashboard/subscriptions'} target="_blank" rel="noopener noreferrer"><ExternalLink />Open Square</a></Button>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}