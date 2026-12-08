// Read-only run rate from imported billing, not permission to create or change a charge.
const EXCLUDED = new Set(['CANCELED', 'DRAFT', 'FAILED', 'REFUNDED']);
const PERIODS = { DAILY: 30, WEEKLY: 52 / 12, EVERY_TWO_WEEKS: 26 / 12, THIRTY_DAYS: 1, MONTHLY: 1, EVERY_TWO_MONTHS: 1 / 2, QUARTERLY: 1 / 3, EVERY_FOUR_MONTHS: 1 / 4, EVERY_SIX_MONTHS: 1 / 6, ANNUAL: 1 / 12, EVERY_TWO_YEARS: 1 / 24 };
const MONTH_PERIODS = { 1: 'MONTHLY', 2: 'EVERY_TWO_MONTHS', 3: 'QUARTERLY', 4: 'EVERY_FOUR_MONTHS', 6: 'EVERY_SIX_MONTHS', 12: 'ANNUAL', 24: 'EVERY_TWO_YEARS' };
const knownAmount = value => Number.isSafeInteger(value) && value >= 0;
const monthIndex = date => /^\d{4}-\d{2}-\d{2}$/.test(date ?? '') ? Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1 : null;
const ordered = rows => [...rows].sort((a, b) => (b.due_date ?? '').localeCompare(a.due_date ?? '') || (b.updated_at ?? '').localeCompare(a.updated_at ?? '') || String(b.id).localeCompare(String(a.id)));

function inferPeriod(rows) {
  const months = [...new Set(rows.map(row => monthIndex(row.due_date)).filter(value => value !== null))].sort((a, b) => a - b);
  const gaps = months.slice(1).map((month, index) => month - months[index]);
  if (!gaps.length) return null;
  // Repeated dates in the same month are installments/revisions, not extra contracts.
  const counts = new Map();
  for (const gap of gaps) counts.set(gap, (counts.get(gap) ?? 0) + 1);
  const best = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  return best && MONTH_PERIODS[best[0]] && best[1] / gaps.length >= 0.6 ? best[0] : null;
}

export function recurringSales(subscriptions, invoices, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const rows = [];
  const currentMonth = monthIndex(today);
  const linked = new Map(), series = new Map();
  for (const invoice of invoices) {
    if (invoice.subscription_id) {
      const group = linked.get(invoice.subscription_id) ?? [];
      group.push(invoice); linked.set(invoice.subscription_id, group);
      continue;
    }
    const match = /^(.*)-R-\d+$/.exec(invoice.invoice_number ?? '');
    if (!match) continue;
    const key = JSON.stringify([invoice.location_id, invoice.client_id, match[1]]);
    const group = series.get(key) ?? [];
    group.push(invoice); series.set(key, group);
  }
  for (const sub of subscriptions) {
    const latest = ordered(linked.get(sub.id) ?? []).find(i => !EXCLUDED.has(i.status) && knownAmount(i.amount_cents) && (!i.currency || i.currency === 'USD'));
    const amount = latest?.amount_cents ?? sub.amount_cents;
    const factor = PERIODS[sub.cadence];
    const supportedCurrency = !sub.currency || sub.currency === 'USD';
    const priced = knownAmount(amount) && factor !== undefined && supportedCurrency;
    const included = sub.status === 'ACTIVE' && priced;
    rows.push({ key: `subscription:${sub.id}`, client_id: sub.client_id, title: sub.name || latest?.title || 'Subscription', source: 'Subscription', cadence: sub.cadence ?? 'UNKNOWN', amount_cents: knownAmount(amount) ? amount : null, monthly_cents: included ? Math.round(amount * factor) : 0, included, reason: included ? (latest ? 'Latest Square invoice' : 'Square plan price; tax may be additional') : sub.status !== 'ACTIVE' ? sub.status.toLowerCase().replace(/_/g, ' ') : 'Price, currency or cadence needs review', due_date: latest?.due_date ?? null, invoice_id: latest?.id ?? null, public_url: latest?.public_url ?? null, discrepancy: latest && knownAmount(sub.amount_cents) && latest.amount_cents !== sub.amount_cents ? `Plan price differs from latest invoice` : '' });
  }
  // Missing subscription records are visible, never treated as a second invoice series.
  for (const [id, group] of linked) {
    if (subscriptions.some(sub => sub.id === id)) continue;
    const latest = ordered(group)[0];
    if (latest) rows.push({ key: `missing:${id}`, client_id: latest.client_id, title: latest.title || 'Subscription invoice', source: 'Subscription', cadence: 'UNKNOWN', amount_cents: latest.amount_cents, monthly_cents: 0, included: false, reason: 'Subscription status unavailable', due_date: latest.due_date, invoice_id: latest.id, public_url: latest.public_url, discrepancy: '' });
  }
  for (const [key, group] of series) {
    const latest = ordered(group)[0];
    if (!latest) continue;
    const period = inferPeriod(group);
    const lastMonth = monthIndex(latest.due_date);
    const recent = period !== null && currentMonth !== null && lastMonth !== null && lastMonth >= currentMonth - period;
    const priced = knownAmount(latest.amount_cents) && (!latest.currency || latest.currency === 'USD');
    const included = !EXCLUDED.has(latest.status) && recent && priced;
    rows.push({ key: `series:${key}`, client_id: latest.client_id, title: latest.title || `Invoice series ${latest.invoice_number?.replace(/-R-\d+$/, '')}`, source: 'Invoice series · inferred', cadence: MONTH_PERIODS[period] ?? 'UNKNOWN', amount_cents: knownAmount(latest.amount_cents) ? latest.amount_cents : null, monthly_cents: included ? Math.round(latest.amount_cents / period) : 0, included, reason: EXCLUDED.has(latest.status) ? `Latest invoice ${latest.status.toLowerCase()}; confirm schedule` : !period ? 'Cadence needs confirmation' : !recent ? 'No recent invoice; confirm schedule' : !priced ? 'Price or currency needs review' : 'Cadence inferred from invoice dates', due_date: latest.due_date, invoice_id: latest.id, public_url: latest.public_url, discrepancy: '' });
  }
  rows.sort((a, b) => Number(b.included) - Number(a.included) || String(a.client_id).localeCompare(String(b.client_id)) || a.title.localeCompare(b.title));
  const total = rows.reduce((sum, row) => sum + row.monthly_cents, 0);
  const monthly = rows.filter(row => ['MONTHLY', 'THIRTY_DAYS'].includes(row.cadence)).reduce((sum, row) => sum + row.monthly_cents, 0);
  return { rows, total, monthly, other: total - monthly, annual: total * 12, reviewCount: rows.filter(row => !row.included && (row.source !== 'Subscription' || !['canceled', 'paused'].includes(row.reason))).length };
}