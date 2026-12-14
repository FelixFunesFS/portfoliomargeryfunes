import type { Json } from '@/integrations/supabase/types';

export type ProjectInvoice = {
  id: string;
  project_id: string | null;
  status: string;
  amount_cents: number | null;
  paid_cents: number | null;
};

export function textList(value: Json): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && !!item.trim())
    : [];
}

export function linesToList(value: string): string[] {
  return [...new Set(value.split('\n').map(line => line.trim()).filter(Boolean))];
}

export function isMkqHosted(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'margeryfunes.com' || host === 'www.margeryfunes.com' || host === 'mkqconsulting.com' || host === 'www.mkqconsulting.com' || host.endsWith('.mkqconsulting.com');
  } catch {
    return false;
  }
}

export function domainLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function linkedInvoices<T extends { project_id: string | null }>(invoices: T[], projectId: string): T[] {
  return invoices.filter(invoice => invoice.project_id === projectId);
}

export function outstandingCents(invoices: ProjectInvoice[]): number {
  return invoices
    .filter(invoice => ['UNPAID', 'PARTIALLY_PAID', 'OVERDUE'].includes(invoice.status))
    .reduce((sum, invoice) => sum + Math.max(0, (invoice.amount_cents ?? 0) - (invoice.paid_cents ?? 0)), 0);
}

export function isPwaRegistered(review: { project_kind: string; pwa_status: string }): boolean {
  return review.project_kind === 'pwa' || review.pwa_status === 'confirmed';
}

export const deliveryLabel = (status: string) => ({
  live: 'Live', in_work: 'In work', maintenance: 'Maintenance', paused: 'Paused', review_needed: 'Needs review',
}[status] ?? status.replace(/_/g, ' '));

export const pwaLabel = (status: string) => ({
  confirmed: 'PWA confirmed', manifest_only: 'Manifest only', not_found: 'No PWA markers', not_reviewed: 'PWA not reviewed',
}[status] ?? status.replace(/_/g, ' '));

export const prdLabel = (status: string) => ({
  compared: 'Source + PRD compared', partial: 'Partial PRD comparison', not_found: 'PRD not linked',
}[status] ?? status.replace(/_/g, ' '));
