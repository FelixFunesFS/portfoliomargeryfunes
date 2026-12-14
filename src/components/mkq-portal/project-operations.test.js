import { describe, expect, test } from 'bun:test';
import { isMkqHosted, isPwaRegistered, linesToList, linkedInvoices, outstandingCents, textList } from './projectOperations.ts';

describe('project operations register', () => {
  test('only explicitly linked invoices attach to a project', () => {
    const invoices = [{ id: 'a', project_id: 'p1' }, { id: 'b', project_id: 'p2' }, { id: 'c', project_id: null }];
    expect(linkedInvoices(invoices, 'p1').map(invoice => invoice.id)).toEqual(['a']);
  });

  test('outstanding balance excludes paid, canceled, and scheduled invoices', () => {
    const invoice = (status, amount_cents, paid_cents = 0) => ({ id: status, project_id: 'p', status, amount_cents, paid_cents });
    expect(outstandingCents([
      invoice('UNPAID', 4494), invoice('PARTIALLY_PAID', 10000, 2500), invoice('PAID', 5000, 5000),
      invoice('CANCELED', 8000), invoice('SCHEDULED', 15435), invoice('OVERDUE', 2200),
    ])).toBe(14194);
  });

  test('owner-hosted properties include MKQ subdomains and the portfolio only', () => {
    expect(isMkqHosted('https://vitality.mkqconsulting.com/')).toBe(true);
    expect(isMkqHosted('https://margeryfunes.com/')).toBe(true);
    expect(isMkqHosted('https://www.drake.fitness/')).toBe(false);
    expect(isMkqHosted('not a url')).toBe(false);
  });

  test('PWA register includes confirmed internal tools but not manifest-only websites', () => {
    expect(isPwaRegistered({ project_kind: 'internal_tool', pwa_status: 'confirmed' })).toBe(true);
    expect(isPwaRegistered({ project_kind: 'website', pwa_status: 'manifest_only' })).toBe(false);
    expect(isPwaRegistered({ project_kind: 'pwa', pwa_status: 'not_reviewed' })).toBe(true);
  });

  test('review lists contain trimmed, unique strings rather than arbitrary JSON', () => {
    expect(linesToList(' Booking \n\nWaitlists\nBooking ')).toEqual(['Booking', 'Waitlists']);
    expect(textList(['Booking', '', 42, null, 'Waivers'])).toEqual(['Booking', 'Waivers']);
    expect(textList({ text: 'Booking' })).toEqual([]);
  });
});
