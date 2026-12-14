import { useMemo, useState } from 'react';
import { ExternalLink, FileText, Globe2, Pencil, RefreshCw, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { deliveryLabel, domainLabel, isMkqHosted, isPwaRegistered, linesToList, linkedInvoices, outstandingCents, prdLabel, pwaLabel, textList } from './projectOperations';

type Project = Database['public']['Tables']['mkq_projects']['Row'];
type Client = Database['public']['Tables']['mkq_clients']['Row'];
type Review = Database['public']['Tables']['mkq_project_reviews']['Row'];
type Invoice = Database['public']['Tables']['mkq_square_invoices']['Row'];
type Subscription = Database['public']['Tables']['mkq_square_subscriptions']['Row'];
type Filter = 'all' | 'pwa' | 'in_work' | 'hosted' | 'websites';
type ReviewForm = {
  delivery_status: string; project_kind: string; pwa_status: string; prd_status: string; domain_status: string;
  summary: string; source_reference: string; source_commit: string;
  features: string; bugs: string; edge_cases: string; requested: string; deferred: string;
};

const money = (cents: number, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
const date = (value: string | null) => value ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No date';
const kindLabel = (kind: string) => ({ pwa: 'PWA', web_app: 'Web app', website: 'Website', internal_tool: 'Internal tool' }[kind] ?? kind);

function blankForm(project: Project, review?: Review): ReviewForm {
  return {
    delivery_status: review?.delivery_status ?? (project.url ? 'live' : 'review_needed'),
    project_kind: review?.project_kind ?? 'website', pwa_status: review?.pwa_status ?? 'not_reviewed',
    prd_status: review?.prd_status ?? 'not_found', domain_status: review?.domain_status ?? (project.url ? 'unverified' : 'none'),
    summary: review?.summary ?? project.scope, source_reference: review?.source_reference ?? project.source_project_id ?? '',
    source_commit: review?.source_commit ?? '', features: review ? textList(review.features).join('\n') : '',
    bugs: review ? textList(review.bugs).join('\n') : '', edge_cases: review ? textList(review.edge_cases).join('\n') : '',
    requested: review ? textList(review.requested).join('\n') : '', deferred: review ? textList(review.deferred).join('\n') : '',
  };
}

function EvidenceList({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return <div className="portal-evidence-group"><h4>{title}<span>{items.length}</span></h4>{items.length ? <ul>{items.map(item => <li key={item}>{item}</li>)}</ul> : <p>{empty}</p>}</div>;
}

export default function ProjectOperations({ projects, clients, reviews, invoices, subscriptions, onChanged }: {
  projects: Project[]; clients: Client[]; reviews: Review[]; invoices: Invoice[]; subscriptions: Subscription[]; onChanged: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ReviewForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const reviewMap = useMemo(() => new Map(reviews.map(review => [review.project_id, review])), [reviews]);
  const hosted = projects.filter(project => isMkqHosted(project.url));
  const liveDomains = projects.filter(project => reviewMap.get(project.id)?.domain_status === 'live');
  const pwas = reviews.filter(isPwaRegistered);
  const inWork = reviews.filter(review => review.delivery_status === 'in_work');
  const projectInvoices = invoices.filter(invoice => !!invoice.project_id);
  const openBalance = outstandingCents(projectInvoices);
  const visible = projects.filter(project => {
    const review = reviewMap.get(project.id);
    if (filter === 'pwa') return !!review && isPwaRegistered(review);
    if (filter === 'in_work') return review?.delivery_status === 'in_work';
    if (filter === 'hosted') return isMkqHosted(project.url);
    if (filter === 'websites') return review?.project_kind === 'website';
    return true;
  });

  function edit(project: Project) {
    setEditing(project); setForm(blankForm(project, reviewMap.get(project.id))); setError('');
  }
  function update(patch: Partial<ReviewForm>) { setForm(current => current ? { ...current, ...patch } : current); }
  async function save(event: React.FormEvent) {
    event.preventDefault(); if (!editing || !form) return; setSaving(true); setError('');
    const now = new Date().toISOString();
    const value = {
      project_id: editing.id, delivery_status: form.delivery_status, project_kind: form.project_kind,
      pwa_status: form.pwa_status, prd_status: form.prd_status, domain_status: form.domain_status,
      summary: form.summary.trim(), source_reference: form.source_reference.trim(), source_commit: form.source_commit.trim(),
      features: linesToList(form.features), bugs: linesToList(form.bugs), edge_cases: linesToList(form.edge_cases),
      requested: linesToList(form.requested), deferred: linesToList(form.deferred), reviewed_at: now, updated_at: now,
    };
    const { error: saveError } = await supabase.from('mkq_project_reviews').upsert(value, { onConflict: 'project_id' });
    if (saveError) { setError(saveError.message); setSaving(false); return; }
    try { await onChanged(); setEditing(null); setForm(null); } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Saved, but the register could not refresh.'); }
    setSaving(false);
  }

  return <section className="portal-operations" aria-label="Project operations overview">
    <div className="portal-ops-lead"><div><p className="mkq-label">Delivery register</p><h2>Live domains, product reality, and linked billing.</h2><p>Source evidence is separated from PRD gaps and owner-confirmed work. Billing links are explicit; client-level guesses are not attached.</p></div><span>{reviews.length} reviewed · {projects.length} registered</span></div>
    <div className="portal-ops-metrics">
      <div><span>Live custom addresses</span><strong>{liveDomains.length}</strong><small>HTTP checked in this audit</small></div>
      <div><span>PWA register</span><strong>{pwas.length}</strong><small>{reviews.filter(review => review.pwa_status === 'confirmed').length} with confirmed PWA evidence</small></div>
      <div><span>Actively in work</span><strong>{inWork.length}</strong><small>Delivery status, not invoice status</small></div>
      <div><span>Open linked balance</span><strong>{money(openBalance)}</strong><small>Unpaid, partial, and overdue only</small></div>
    </div>
    <div className="portal-hosted-summary"><div><Globe2 /><h3>On MKQ-managed domains</h3></div><p>{hosted.length} properties on margeryfunes.com or mkqconsulting.com subdomains.</p><div className="portal-hosted-links">{hosted.map(project => <a key={project.id} href={project.url} target="_blank" rel="noopener noreferrer"><strong>{project.name}</strong><span>{domainLabel(project.url)}</span></a>)}</div></div>
    <div className="portal-project-filters" role="group" aria-label="Filter project register">
      {([['all', 'All projects'], ['pwa', 'PWAs'], ['in_work', 'In work'], ['hosted', 'MKQ hosted'], ['websites', 'Websites']] as const).map(([value, label]) => <Button key={value} variant={filter === value ? 'default' : 'outline'} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</Button>)}
    </div>
    <div className="portal-project-list">{visible.map(project => {
      const review = reviewMap.get(project.id); const client = clients.find(item => item.id === project.client_id);
      const linked = linkedInvoices(invoices, project.id).sort((a, b) => (b.due_date ?? '').localeCompare(a.due_date ?? ''));
      const subs = subscriptions.filter(subscription => subscription.project_id === project.id);
      const balance = outstandingCents(linked);
      return <article className="portal-project-card" key={project.id}>
        <div className="portal-project-head"><div><p className="mkq-label">{client?.name ?? 'Client unavailable'} · {review ? kindLabel(review.project_kind) : 'Unclassified'}</p><h3>{project.name}</h3></div><div className="portal-project-badges"><span className={`portal-delivery portal-delivery-${review?.delivery_status ?? 'review_needed'}`}>{deliveryLabel(review?.delivery_status ?? 'review_needed')}</span>{review && <span>{pwaLabel(review.pwa_status)}</span>}</div></div>
        <p className="portal-project-summary">{review?.summary || project.scope}</p>
        <div className="portal-project-meta"><span>{project.url ? domainLabel(project.url) : 'No custom address verified'}</span><span>{prdLabel(review?.prd_status ?? 'not_found')}</span><span>{linked.length} invoices · {subs.length} subscriptions</span>{balance > 0 && <strong>{money(balance)} open</strong>}</div>
        <div className="portal-actions"><Button variant="outline" onClick={() => edit(project)}><Pencil />{review ? 'Update status' : 'Add status review'}</Button>{project.url && <a className="portal-domain-link" href={project.url} target="_blank" rel="noopener noreferrer">Open live property <ExternalLink /></a>}</div>
        <details className="portal-project-details"><summary>Delivery evidence & PRD notes</summary><div className="portal-evidence-grid">
          <EvidenceList title="Shipped / implemented" items={review ? textList(review.features) : []} empty="No source-backed feature list recorded yet." />
          <EvidenceList title="Current bugs / gaps" items={review ? textList(review.bugs) : []} empty="No current bug recorded in this review; this is not a zero-bug guarantee." />
          <EvidenceList title="Edge cases handled" items={review ? textList(review.edge_cases) : []} empty="No code-backed edge cases recorded yet." />
          <EvidenceList title="Requested / in work" items={review ? textList(review.requested) : []} empty="No requested work recorded." />
          <EvidenceList title="Deferred" items={review ? textList(review.deferred) : []} empty="No explicitly deferred scope recorded." />
        </div><p className="portal-source-note">{review?.source_reference ? `Source: ${review.source_reference}` : 'Source project not linked.'}{review?.source_commit ? ` · Snapshot ${review.source_commit}` : ''}{review ? ` · Reviewed ${new Date(review.reviewed_at).toLocaleDateString()}` : ''}</p></details>
        <details className="portal-project-details"><summary>Attached Square billing <span>{money(balance)} open</span></summary><div className="portal-project-billing">
          {subs.map(subscription => <div className="portal-billing-row" key={subscription.id}><RefreshCw /><div><strong>{subscription.name}</strong><p>{subscription.status.toLowerCase()} · {subscription.cadence?.toLowerCase() ?? 'cadence unavailable'} · {subscription.amount_cents === null ? 'Plan price unavailable; check linked invoices' : money(subscription.amount_cents, subscription.currency ?? 'USD')}</p></div><span>Paid through {date(subscription.charged_through_date)}</span></div>)}
          {linked.map(invoice => <div className="portal-billing-row" key={invoice.id}><FileText /><div><strong>{invoice.invoice_number ? `#${invoice.invoice_number} · ` : ''}{invoice.title}</strong><p>{invoice.status.toLowerCase().replace(/_/g, ' ')} · Due {date(invoice.due_date)} · {money(invoice.paid_cents ?? 0, invoice.currency ?? 'USD')} paid</p></div><div><strong>{money(invoice.amount_cents ?? 0, invoice.currency ?? 'USD')}</strong>{invoice.public_url && <a href={invoice.public_url} target="_blank" rel="noopener noreferrer">Open invoice <ExternalLink /></a>}</div></div>)}
          {!linked.length && !subs.length && <p className="portal-empty">No explicitly linked billing. Unlinked client invoices are not guessed into this project.</p>}
        </div></details>
      </article>;
    })}</div>
    <Dialog open={!!editing} onOpenChange={open => { if (!open && !saving) { setEditing(null); setForm(null); } }}>
      <DialogContent className="mkq-consulting mkq-portal portal-edit-dialog portal-review-dialog"><DialogHeader><DialogTitle>Update {editing?.name}</DialogTitle><DialogDescription>One list item per line. Record evidence and known scope only. This updates the private register; it never changes Square or the live project.</DialogDescription></DialogHeader>
        {form && <form onSubmit={save} className="portal-review-form"><div className="portal-fields"><label>Delivery status<select value={form.delivery_status} onChange={event => update({ delivery_status: event.target.value })}><option value="live">Live</option><option value="in_work">In work</option><option value="maintenance">Maintenance</option><option value="paused">Paused</option><option value="review_needed">Needs review</option></select></label><label>Project type<select value={form.project_kind} onChange={event => update({ project_kind: event.target.value })}><option value="pwa">PWA</option><option value="web_app">Web app</option><option value="website">Website</option><option value="internal_tool">Internal tool</option></select></label><label>PWA evidence<select value={form.pwa_status} onChange={event => update({ pwa_status: event.target.value })}><option value="confirmed">Confirmed</option><option value="manifest_only">Manifest only</option><option value="not_found">No PWA markers found</option><option value="not_reviewed">Not reviewed</option></select></label><label>PRD comparison<select value={form.prd_status} onChange={event => update({ prd_status: event.target.value })}><option value="compared">Source + PRD compared</option><option value="partial">Partial comparison</option><option value="not_found">PRD not linked</option></select></label><label>Domain check<select value={form.domain_status} onChange={event => update({ domain_status: event.target.value })}><option value="live">Live</option><option value="unreachable">Unreachable</option><option value="unverified">Unverified</option><option value="none">No custom address</option></select></label></div>
          <label>Status summary<textarea required value={form.summary} onChange={event => update({ summary: event.target.value })} /></label><div className="portal-fields"><label>Source project or reference<input value={form.source_reference} onChange={event => update({ source_reference: event.target.value })} /></label><label>Source snapshot / commit<input value={form.source_commit} onChange={event => update({ source_commit: event.target.value })} /></label></div>
          {([['features', 'Shipped / implemented'], ['bugs', 'Current bugs / gaps'], ['edge_cases', 'Edge cases handled'], ['requested', 'Requested / in work'], ['deferred', 'Deferred']] as const).map(([key, label]) => <label key={key}>{label}<textarea value={form[key]} onChange={event => update({ [key]: event.target.value })} placeholder="One confirmed item per line" /></label>)}
          {error && <p role="alert" className="portal-error">{error}</p>}<DialogFooter><Button type="button" variant="outline" disabled={saving} onClick={() => { setEditing(null); setForm(null); }}>Cancel</Button><Button type="submit" disabled={saving || !form.summary.trim()}><Save />{saving ? 'Saving…' : 'Save status update'}</Button></DialogFooter>
        </form>}
      </DialogContent>
    </Dialog>
  </section>;
}
