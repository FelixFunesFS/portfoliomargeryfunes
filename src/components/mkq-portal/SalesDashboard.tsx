import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';
import { pivot, monthlyRecurringCents, realization, invoiceFigures } from './sales-pivot.js';
type Invoice = Database['public']['Tables']['mkq_square_invoices']['Row'];
type Sub = Database['public']['Tables']['mkq_square_subscriptions']['Row'];
type Client = Database['public']['Tables']['mkq_clients']['Row'];
const usd = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const monthLabel = (k: string) => new Date(`${k}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
export default function SalesDashboard({ invoices, subscriptions, clients }: { invoices: Invoice[]; subscriptions: Sub[]; clients: Client[] }) {
  const today = new Date().toISOString().slice(0, 10), thisMonth = today.slice(0, 7);
  const years = useMemo(() => [...new Set(invoices.map(i => (i.due_date ?? i.created_at ?? '').slice(0, 4)).filter(Boolean))].sort().reverse(), [invoices]);
  const [year, setYear] = useState(today.slice(0, 4)), [groupBy, setGroupBy] = useState<'month' | 'client'>('month'), [open, setOpen] = useState<string>();
  const name = (id: string | null) => clients.find(c => c.id === id)?.name ?? '';
  const data = useMemo(() => pivot(invoices, { groupBy, year: year === 'all' ? undefined : year, clientName: name, today }), [invoices, groupBy, year, clients]);
  const month = useMemo(() => pivot(invoices, { year: thisMonth, today }).total, [invoices]);
  const overdueAll = useMemo(() => invoices.reduce((t, i) => t + (invoiceFigures(i, today)?.overdue ?? 0), 0), [invoices]);
  const mrr = monthlyRecurringCents(subscriptions);
  const cards = [['Monthly recurring', usd(mrr), `${usd(mrr * 12)} annual run rate`], ['Paid this month', usd(month.paid), `${usd(month.billed)} billed`], ['Owed this month', usd(month.owed), `${month.count} invoices due`], ['Overdue', usd(overdueAll), 'All past-due balances']];
  const detail = open ? invoices.filter(i => data.rows.find(r => r.key === open)?.ids.includes(i.id)) : [];
  return <section aria-label="Sales and cashflow" className="portal-sales">
    <div className="portal-kpis">{cards.map(([l, v, s]) => <div key={l} className="portal-kpi"><p className="mkq-label">{l}</p><strong>{v}</strong><span className="portal-muted">{s}</span></div>)}</div>
    <div className="portal-actions portal-slicers">
      <label>Year<select value={year} onChange={e => { setYear(e.target.value); setOpen(undefined); }}><option value="all">All years</option>{years.map(y => <option key={y}>{y}</option>)}</select></label>
      <Button variant={groupBy === 'month' ? 'default' : 'outline'} onClick={() => { setGroupBy('month'); setOpen(undefined); }}>By month</Button>
      <Button variant={groupBy === 'client' ? 'default' : 'outline'} onClick={() => { setGroupBy('client'); setOpen(undefined); }}>By client</Button>
    </div>
    <div className="portal-table-wrap"><table className="portal-pivot"><thead><tr><th>{groupBy === 'month' ? 'Month' : 'Client'}</th><th>Billed</th><th>Paid</th><th>Owed</th><th>Overdue</th><th>Collected</th></tr></thead><tbody>
      {data.rows.map(r => <tr key={r.key} aria-selected={open === r.key} onClick={() => setOpen(open === r.key ? undefined : r.key)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && setOpen(open === r.key ? undefined : r.key)}><th scope="row">{groupBy === 'month' ? monthLabel(r.key) : r.key} <span className="portal-muted">· {r.count}</span></th><td>{usd(r.billed)}</td><td>{usd(r.paid)}</td><td>{usd(r.owed)}</td><td className={r.overdue ? 'portal-overdue' : ''}>{usd(r.overdue)}</td><td>{realization(r)}%</td></tr>)}
      {!data.rows.length && <tr><td colSpan={6} className="portal-empty">No invoices for this period.</td></tr>}
    </tbody><tfoot><tr><th scope="row">Total · {data.total.count}</th><td>{usd(data.total.billed)}</td><td>{usd(data.total.paid)}</td><td>{usd(data.total.owed)}</td><td>{usd(data.total.overdue)}</td><td>{realization(data.total)}%</td></tr></tfoot></table></div>
    {open && <div className="portal-drill"><h2>{groupBy === 'month' ? monthLabel(open) : open} · invoices</h2>{detail.map(i => <p key={i.id} className="portal-muted">#{i.invoice_number ?? '—'} · {name(i.client_id) || 'Unmatched'} · {i.status.toLowerCase().replace(/_/g, ' ')} · {usd(i.amount_cents ?? 0)}{i.public_url && <> · <a href={i.public_url} target="_blank" rel="noopener noreferrer">View</a></>}</p>)}</div>}
    <p className="portal-muted">Figures come from your last Square refresh. Canceled and draft invoices are left out.</p>
  </section>;
}
