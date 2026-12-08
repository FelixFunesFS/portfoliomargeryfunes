import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';
import { salesPivot, monthlyRecurringCents, realization, invoiceFigures } from './sales-pivot.js';

type Invoice = Database['public']['Tables']['mkq_square_invoices']['Row'];
type Payment = Database['public']['Tables']['mkq_square_payments']['Row'];
type Sub = Database['public']['Tables']['mkq_square_subscriptions']['Row'];
type Client = Database['public']['Tables']['mkq_clients']['Row'];
type Source = 'all' | 'invoice' | 'direct';
const usd = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const monthLabel = (k: string) => new Date(`${k}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const sourceLabel = (source: string) => source ? source.toLowerCase().replace(/_/g, ' ') : 'Square payment';

export default function SalesDashboard({ invoices, payments, subscriptions, clients }: { invoices: Invoice[]; payments: Payment[]; subscriptions: Sub[]; clients: Client[] }) {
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
  const mrr = monthlyRecurringCents(subscriptions);
  const unpricedActive = subscriptions.filter(s => s.status === 'ACTIVE' && s.amount_cents === null).length;
  const cards = [
    ['Monthly recurring', usd(mrr), `${usd(mrr * 12)} annual run rate${unpricedActive ? ` · ${unpricedActive} active ${unpricedActive === 1 ? 'plan' : 'plans'} unpriced` : ''}`],
    ['Paid this month', usd(month.paid), `${usd(month.billed)} invoiced or paid directly`],
    ['Direct this month', usd(directMonth.paid), `${directMonth.count} non-invoice ${directMonth.count === 1 ? 'payment' : 'payments'}`],
    ['Owed this month', usd(month.owed), `${month.count} sales ${month.count === 1 ? 'record' : 'records'} this month`],
    ['Overdue', usd(overdueAll), 'All past-due invoice balances'],
  ];
  const selected = open ? data.rows.find(r => r.key === open) : undefined;
  const invoiceDetail = selected ? invoices.filter(i => selected.invoiceIds.includes(i.id)) : [];
  const paymentDetail = selected ? payments.filter(p => selected.paymentIds.includes(p.id)) : [];
  const resetOpen = () => setOpen(undefined);

  return <section aria-label="Sales and cashflow" className="portal-sales">
    <div className="portal-kpis">{cards.map(([label, value, subtext]) => <div key={label} className="portal-kpi"><p className="mkq-label">{label}</p><strong>{value}</strong><span className="portal-muted">{subtext}</span></div>)}</div>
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
    {selected && <div className="portal-drill"><h2>{groupBy === 'month' ? monthLabel(selected.key) : selected.key} · sales records</h2>
      {invoiceDetail.map(invoice => <p key={invoice.id} className="portal-sales-detail"><span><strong>Invoice</strong> · #{invoice.invoice_number ?? '—'} · {name(invoice.client_id) || 'Unmatched'} · {invoice.status.toLowerCase().replace(/_/g, ' ')}</span><span>{usd(invoice.amount_cents ?? 0)}{invoice.public_url && <> · <a href={invoice.public_url} target="_blank" rel="noopener noreferrer">View invoice</a></>}</span></p>)}
      {paymentDetail.map(payment => <p key={payment.id} className="portal-sales-detail"><span><strong>Direct payment</strong> · {sourceLabel(payment.source_type)} · {name(payment.client_id) || 'Unmatched'} · {payment.created_at ? new Date(payment.created_at).toLocaleDateString('en-US') : 'Date unavailable'}{payment.refunded_cents > 0 && ` · ${usd(payment.refunded_cents)} refunded`}</span><span>{usd(Math.max((payment.amount_cents ?? 0) - payment.refunded_cents, 0))}{payment.receipt_url && <> · <a href={payment.receipt_url} target="_blank" rel="noopener noreferrer">View receipt</a></>}</span></p>)}
    </div>}
    <p className="portal-muted">Figures come from your last Square refresh. Completed direct payments are included once; payments attached to imported invoices are excluded. Refunds reduce direct-payment totals. Canceled and draft invoices are left out.{unpricedActive ? ' Active subscriptions without a known price are not included in monthly recurring revenue.' : ''}</p>
  </section>;
}
