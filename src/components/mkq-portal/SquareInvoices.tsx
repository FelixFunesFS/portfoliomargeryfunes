import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';
import { invoiceKind } from '../../../supabase/functions/_shared/mkq-invoices';
import { invoiceEditable } from '../../../supabase/functions/_shared/mkq-billing-edits';
type Invoice = Database['public']['Tables']['mkq_square_invoices']['Row'];
type Client = Database['public']['Tables']['mkq_clients']['Row'];
const money = (cents: number | null, currency: string | null) => cents === null ? 'Not reported' : new Intl.NumberFormat('en-US', { style: 'currency', currency: currency ?? 'USD' }).format(cents / 100);
export default function SquareInvoices({ invoices, clients, onEdit }: { invoices: Invoice[]; clients: Client[]; onEdit: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);
  const filtered = invoices.filter(i => {
    const name = clients.find(c => c.id === i.client_id)?.name ?? '';
    return `${i.title} ${i.invoice_number} ${name}`.toLowerCase().includes(query.toLowerCase())
      && (kind === 'all' || (kind === 'recurring' ? invoiceKind(i) !== 'invoice' : invoiceKind(i) === kind))
      && (status === 'all' || i.status === status);
  });
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / 25) - 1));
  return <section aria-label="Square invoices">
    <div className="portal-actions"><h2>Square invoices · {invoices.length}</h2><Button variant="outline" className="h-auto min-h-11 whitespace-normal text-left" asChild><a href="https://app.squareup.com/dashboard/invoices/overview" target="_blank" rel="noopener noreferrer"><ExternalLink />Manage recurring schedules in Square</a></Button></div>
    <div className="portal-fields mb-6">
      <label>Find invoice<input type="search" value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder="Client, title, or invoice number" /></label>
      <label>Invoice type<select value={kind} onChange={e => { setKind(e.target.value); setPage(0); }}><option value="all">All invoices</option><option value="recurring">Recurring invoices</option><option value="subscription">Subscription invoices</option><option value="series">Series-numbered invoices</option><option value="invoice">Other invoices</option></select></label>
      <label>Status<select value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}><option value="all">All statuses</option>{[...new Set(invoices.map(i => i.status))].sort().map(s => <option key={s} value={s}>{s.toLowerCase().replace(/_/g, ' ')}</option>)}</select></label>
    </div>
    {kind === 'recurring' || kind === 'series' ? <p className="portal-note">Series-numbered invoices follow Square’s “-R-” numbering; their recurring schedule is managed in Square.</p> : null}
    {!filtered.length ? <p className="portal-empty">{invoices.length ? 'No matching invoices.' : 'No invoices imported yet. Refresh from Square.'}</p> : filtered.slice(currentPage * 25, (currentPage + 1) * 25).map(i => <article className="portal-record" key={i.id}>
      <div><h3>{i.title || 'Square invoice'} · {money(i.amount_cents, i.currency)}</h3><p>{clients.find(c => c.id === i.client_id)?.name ?? 'Unlinked client'} · {i.status.toLowerCase().replace(/_/g, ' ')}</p>
        <p className="portal-muted">#{i.invoice_number ?? '—'} · Due {i.due_date ?? '—'} · {invoiceKind(i) === 'subscription' ? 'Subscription invoice' : invoiceKind(i) === 'series' ? 'Series-numbered invoice' : 'Invoice'}</p>
        <p className="portal-muted">Paid {money(i.paid_cents, i.currency)}{i.scheduled_at ? ` · Scheduled ${new Date(i.scheduled_at).toLocaleDateString()}` : ''}</p></div>
      <div className="portal-actions">{invoiceEditable(i.status) && <Button variant="outline" onClick={() => onEdit(i.id)}>Edit invoice</Button>}{i.public_url && <Button variant="outline" asChild><a href={i.public_url} target="_blank" rel="noopener noreferrer"><ExternalLink />Open invoice</a></Button>}</div>
    </article>)}
    {filtered.length > 25 && <div className="portal-actions"><Button variant="outline" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</Button><span>Page {currentPage + 1} of {Math.ceil(filtered.length / 25)} · {filtered.length} invoices</span><Button variant="outline" disabled={(currentPage + 1) * 25 >= filtered.length} onClick={() => setPage(currentPage + 1)}>Next</Button></div>}
  </section>;
}