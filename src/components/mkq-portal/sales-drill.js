// Read-only audit trail: turns cached Square records into events grouped client → project. Integer cents.
import { invoiceFigures, invoiceMonth, paymentFigures, paymentMonth } from './sales-pivot.js';

const STOP = new Set(['the', 'and', 'llc', 'inc', 'app', 'website', 'web', 'site', 'hosting', 'of', 'for']);
const words = s => (s ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
export const GENERAL = 'General / ad-hoc';

/** Match a record title to the client's project by full name, then by a distinctive name word; otherwise General. */
export function attributeProject(title, clientProjects = []) {
  const text = ` ${(title ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ')} `;
  const full = clientProjects.find(p => p.name && text.includes(` ${p.name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim()} `));
  if (full) return full.name;
  const hits = clientProjects.filter(p => words(p.name).some(w => text.includes(` ${w} `)));
  return hits.length === 1 ? hits[0].name : GENERAL;
}

export function salesEvents(invoices, payments, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const orderIds = new Set(invoices.map(i => i.order_id).filter(Boolean)), out = [];
  for (const i of invoices) { const f = invoiceFigures(i, today); if (f) out.push({ id: i.id, kind: 'invoice', client_id: i.client_id, month: invoiceMonth(i), date: i.due_date ?? (i.created_at ?? '').slice(0, 10), title: i.title || `Invoice #${i.invoice_number ?? '—'}`, number: i.invoice_number, status: i.status, url: i.public_url, ...f }); }
  for (const p of payments) { const f = paymentFigures(p, orderIds); if (f) out.push({ id: p.id, kind: 'payment', client_id: p.client_id, month: paymentMonth(p), date: (p.created_at ?? '').slice(0, 10), title: p.note || (p.source_type ? p.source_type.toLowerCase().replace(/_/g, ' ') : 'Direct payment'), status: p.status, url: p.receipt_url, ...f }); }
  return out;
}

/** KPI card → the exact events behind its number. */
export function metricEvents(events, metric, thisMonth) {
  const m = e => e.month === thisMonth;
  const pick = { paid: e => m(e) && e.paid > 0, direct: e => m(e) && e.kind === 'payment', owed: e => m(e) && e.owed > 0, overdue: e => e.overdue > 0 }[metric];
  const amount = { paid: 'paid', direct: 'paid', owed: 'owed', overdue: 'overdue' }[metric];
  return pick ? { amount, events: events.filter(pick) } : { amount: 'billed', events };
}

/** Client → project → events, with subtotals that add back to the total. */
export function groupEvents(events, { amount = 'billed', clientName = () => '', projects = [] } = {}) {
  const clients = new Map();
  for (const e of events) {
    const cname = clientName(e.client_id) || 'Unmatched client';
    const pname = attributeProject(e.title, projects.filter(p => p.client_id === e.client_id));
    const c = clients.get(cname) ?? { name: cname, total: 0, projects: new Map() };
    const p = c.projects.get(pname) ?? { name: pname, total: 0, events: [] };
    c.total += e[amount]; p.total += e[amount]; p.events.push(e);
    c.projects.set(pname, p); clients.set(cname, c);
  }
  const list = [...clients.values()].map(c => ({ ...c, projects: [...c.projects.values()].map(p => ({ ...p, events: p.events.sort((a, b) => b.date.localeCompare(a.date)) })).sort((a, b) => b.total - a.total) })).sort((a, b) => b.total - a.total);
  return { clients: list, total: list.reduce((t, c) => t + c.total, 0) };
}
