import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';
import { salesPivot, realization, invoiceFigures } from './sales-pivot.js';
import { recurringSales } from './recurring-sales.js';
import { salesEvents, metricEvents, groupEvents } from './sales-drill.js';

type Invoice = Database['public']['Tables']['mkq_square_invoices']['Row'];
type Payment = Database['public']['Tables']['mkq_square_payments']['Row'];
type Sub = Database['public']['Tables']['mkq_square_subscriptions']['Row'];
type Client = Database['public']['Tables']['mkq_clients']['Row'];
type Project = Database['public']['Tables']['mkq_projects']['Row'];
type Metric = 'recurring' | 'paid' | 'direct' | 'owed' | 'overdue';
type Group = ReturnType<typeof groupEvents>;
type Source = 'all' | 'invoice' | 'direct';
const usd = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const monthLabel = (k: string) => new Date(`${k}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const sourceLabel = (source: string) => source ? source.toLowerCase().replace(/_/g, ' ') : 'Square payment';

export default function SalesDashboard({ invoices, payments, subscriptions, clients, projects = [] }: { invoices: Invoice[]; payments: Payment[]; subscriptions: Sub[]; clients: Client[]; projects?: Project[] }) {
  const today = new Date().toISOString().slice(0, 10), thisMonth = today.slice(0, 7);
  const years = useMemo(() => [...new Set([
    ...invoices.map(i => (i.due_date ?? i.created_at ?? '').slice(0, 4)),
    ...payments.map(p => (p.created_at ?? '').slice(0, 4)),
  ].filter(Boolean))].sort().reverse(), [invoices, payments]);
  const [year, setYear] = useState(today.slice(0, 4));
  const [groupBy, setGroupBy] = useState<'month' | 'client'>('month');
  const [source, setSource] = useState<Source>('all');
  const [open, setOpen] = useState<string>();
  const name = (id: string | null) => clients.find(c => c.id === id)?.name ?? '';
  const options = useMemo(() => ({ groupBy, year: year === 'all' ? undefined : year, source, clientName: name, today }), [groupBy, year, source, clients, today]);
  const data = useMemo(() => salesPivot(invoices, payments, options), [invoices, payments, options]);
  const month = useMemo(() => salesPivot(invoices, payments, { year: thisMonth, today }).total, [invoices, payments, thisMonth, today]);
  const directMonth = useMemo(() => salesPivot(invoices, payments, { year: thisMonth, source: 'direct', today }).total, [invoices, payments, thisMonth, today]);
  const overdueAll = useMemo(() => invoices.reduce((t, i) => t + (invoiceFigures(i, today)?.overdue ?? 0), 0), [invoices, today]);
  const recurring = useMemo(() => recurringSales(subscriptions, invoices, { today }), [subscriptions, invoices, today]);
  const [showRecurring, setShowRecurring] = useState(false);
  const [showExcluded, setShowExcluded] = useState(false);
  const recurringRows = recurring.rows.filter(row => showExcluded || row.included);
  const events = useMemo(() => salesEvents(invoices, payments, { today }), [invoices, payments, today]);
  const [metric, setMetric] = useState<Metric>();
  const metricGroup = useMemo(() => { if (!metric || metric === 'recurring') return undefined; const { amount, events: list } = metricEvents(events, metric, thisMonth); return groupEvents(list, { amount, clientName: name, projects }); }, [events, metric, thisMonth, clients, projects]);
  const pickCard = (m: Metric) => { if (m === 'recurring') { setShowRecurring(metric !== 'recurring'); setMetric(metric === 'recurring' ? undefined : m); } else { setMetric(metric === m ? undefined : m); setShowRecurring(false); } };
  const cards: [Metric, string, string, string][] = [
    ['recurring', 'Monthly recurring', usd(recurring.total), `${usd(recurring.monthly)} monthly bills + ${usd(recurring.other)} other cadence equivalents · ${usd(recurring.annual)} annual run rate`],
    ['paid', 'Paid this month', usd(month.paid), `${usd(month.billed)} invoiced or paid directly`],
    ['direct', 'Direct this month', usd(directMonth.paid), `${directMonth.count} non-invoice ${directMonth.count === 1 ? 'payment' : 'payments'}`],
    ['owed', 'Owed this month', usd(month.owed), `${month.count} sales ${month.count === 1 ? 'record' : 'records'} this month`],
    ['overdue', 'Overdue', usd(overdueAll), 'All past-due invoice balances'],
  ];
  const selected = open ? data.rows.find(r => r.key === open) : undefined;
  const resetOpen = () => setOpen(undefined);

  return <section aria-label="Sales and cashflow" className="portal-sales">
    <div className="portal-kpis">{cards.map(([key, label, value, subtext]) => <button type="button" key={key} className="portal-kpi" aria-pressed={metric === key} onClick={() => pickCard(key)}><p className="mkq-label">{label}</p><strong>{value}</strong><span className="portal-muted">{subtext}</span><span className="portal-kpi-hint">{metric === key ? 'Hide breakdown' : 'See what makes this up'}</span></button>)}</div>
    {metricGroup && <Ledger title={`${cards.find(c => c[0] === metric)?.[1]} · by client and project`} group={metricGroup} onClose={() => setMetric(undefined)} />}
    <div className="portal-actions portal-recurring-actions"><Button variant="outline" aria-expanded={showRecurring} aria-controls="recurring-breakdown" onClick={() => { setShowRecurring(!showRecurring); setMetric(showRecurring ? undefined : 'recurring'); }}>{showRecurring ? 'Hide recurring breakdown' : 'View recurring breakdown'}</Button>{recurring.reviewCount > 0 && <span className="portal-muted">{recurring.reviewCount} billing records need review</span>}</div>
    {showRecurring && <section id="recurring-breakdown" aria-label="Recurring billing breakdown" className="portal-recurring">
      <div className="portal-actions"><h2>Recurring billing breakdown</h2><Button variant={showExcluded ? 'default' : 'outline'} aria-pressed={showExcluded} onClick={() => setShowExcluded(!showExcluded)}>{showExcluded ? 'Included only' : 'Show excluded / needs review'}</Button></div>
      <div className="portal-table-wrap"><table className="portal-pivot portal-recurring-table"><thead><tr><th>Client / service</th><th>Billing source</th><th>Cadence</th><th>Bill amount</th><th>Monthly equivalent</th></tr></thead><tbody>
        {recurringRows.map(row => <tr key={row.key}><th scope="row"><strong>{name(row.client_id) || 'Unmatched client'}</strong><span className="portal-muted">{row.title}</span><span className="portal-muted">{row.included ? row.reason : `Excluded · ${row.reason}`}{row.discrepancy ? ` · ${row.discrepancy}` : ''}{row.due_date ? ` · Last / next due ${row.due_date}` : ''}</span>{row.public_url && <a href={row.public_url} target="_blank" rel="noopener noreferrer">View source invoice</a>}</th><td>{row.source}</td><td>{row.cadence.toLowerCase().replace(/_/g, ' ')}</td><td>{row.amount_cents === null ? 'Unknown' : usd(row.amount_cents)}</td><td>{row.included ? usd(row.monthly_cents) : 'Not counted'}</td></tr>)}
        {!recurringRows.length && <tr><td colSpan={5}>No recurring billing in this view.</td></tr>}
      </tbody><tfoot><tr><th scope="row" colSpan={4}>Monthly recurring total</th><td>{usd(recurring.total)}</td></tr></tfoot></table></div>
      <p className="portal-muted">Latest Square invoice totals include any billed taxes; plan prices are used only when no invoice amount is available. Annual and other cadences are divided into monthly equivalents. Invoice-series cadence is inferred from dates, not a verified active contract. Latest canceled or stale series are excluded pending confirmation. This run rate is independent of the sales year and source filters.</p>
    </section>}
    <div className="portal-actions portal-slicers">
      <label>Year<select value={year} onChange={e => { setYear(e.target.value); resetOpen(); }}><option value="all">All years</option>{years.map(y => <option key={y}>{y}</option>)}</select></label>
      <label>Source<select value={source} onChange={e => { setSource(e.target.value as Source); resetOpen(); }}><option value="all">All sales</option><option value="invoice">Invoices</option><option value="direct">Direct payments</option></select></label>
      <Button variant={groupBy === 'month' ? 'default' : 'outline'} onClick={() => { setGroupBy('month'); resetOpen(); }}>By month</Button>
      <Button variant={groupBy === 'client' ? 'default' : 'outline'} onClick={() => { setGroupBy('client'); resetOpen(); }}>By client</Button>
    </div>
    <div className="portal-table-wrap"><table className="portal-pivot"><thead><tr><th>{groupBy === 'month' ? 'Month' : 'Client'}</th><th>Sales / billed</th><th>Paid</th><th>Owed</th><th>Overdue</th><th>Collected</th></tr></thead><tbody>
      {data.rows.map(row => <tr key={row.key} aria-selected={open === row.key} onClick={() => setOpen(open === row.key ? undefined : row.key)} tabIndex={0} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(open === row.key ? undefined : row.key))}><th scope="row">{groupBy === 'month' ? monthLabel(row.key) : row.key} <span className="portal-muted">· {row.count}</span></th><td>{usd(row.billed)}</td><td>{usd(row.paid)}</td><td>{usd(row.owed)}</td><td className={row.overdue ? 'portal-overdue' : ''}>{usd(row.overdue)}</td><td>{realization(row)}%</td></tr>)}
      {!data.rows.length && <tr><td colSpan={6} className="portal-empty">No sales for this period and source.</td></tr>}
    </tbody><tfoot><tr><th scope="row">Total · {data.total.count}</th><td>{usd(data.total.billed)}</td><td>{usd(data.total.paid)}</td><td>{usd(data.total.owed)}</td><td>{usd(data.total.overdue)}</td><td>{realization(data.total)}%</td></tr></tfoot></table></div>
    {data.total.refunded > 0 && <p className="portal-muted">Refunds reduced these direct-payment totals by {usd(data.total.refunded)}.</p>}
    {selected && <Ledger title={`${groupBy === 'month' ? monthLabel(selected.key) : selected.key} · by client and project`} group={groupEvents(events.filter(e => selected.invoiceIds.includes(e.id) || selected.paymentIds.includes(e.id)), { clientName: name, projects })} onClose={resetOpen} />}
    <p className="portal-muted">Figures come from your last Square refresh. Completed direct payments are included once; payments attached to imported invoices are excluded. Refunds reduce direct-payment totals. Canceled and draft invoices are left out. Monthly recurring includes subscriptions and recent recurring invoice series once; unknown prices or cadences are flagged for review, not guessed.</p>
  </section>;
}

function Ledger({ title, group, onClose }: { title: string; group: Group; onClose: () => void }) {
  const [open, setOpen] = useState<string[]>(group.clients.length === 1 ? [group.clients[0].name] : []);
  const toggle = (k: string) => setOpen(o => o.includes(k) ? o.filter(x => x !== k) : [...o, k]);
  return <section className="portal-drill" aria-label={title}>
    <div className="portal-actions"><h2>{title}</h2><Button variant="outline" onClick={onClose}>Close</Button></div>
    {!group.clients.length && <p className="portal-empty">No records behind this number.</p>}
    {group.clients.map(c => <div key={c.name} className="portal-ledger-client">
      <button type="button" className="portal-ledger-row" aria-expanded={open.includes(c.name)} onClick={() => toggle(c.name)}><strong>{c.name}</strong><span>{usd(c.total)}</span></button>
      {open.includes(c.name) && c.projects.map(p => <div key={p.name} className="portal-ledger-project">
        <p className="portal-ledger-row"><span>{p.name} <span className="portal-muted">· {p.events.length} {p.events.length === 1 ? 'event' : 'events'}</span></span><span>{usd(p.total)}</span></p>
        {p.events.map(e => <p key={e.id} className="portal-sales-detail"><span><strong>{e.kind === 'invoice' ? 'Invoice' : 'Direct payment'}</strong> · {e.date || 'No date'} · {e.title}{e.number ? ` · #${e.number}` : ''} · {e.overdue ? 'overdue' : e.status.toLowerCase().replace(/_/g, ' ')}{e.refunded ? ` · ${usd(e.refunded)} refunded` : ''}</span><span>{usd(e.billed)}{e.url && <> · <a href={e.url} target="_blank" rel="noopener noreferrer">{e.kind === 'invoice' ? 'View invoice' : 'View receipt'}</a></>}</span></p>)}
      </div>)}
    </div>)}
    {group.clients.length > 0 && <p className="portal-ledger-row portal-ledger-total"><strong>Total</strong><strong>{usd(group.total)}</strong></p>}
  </section>;
}
