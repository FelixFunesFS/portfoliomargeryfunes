import { describe, expect, it } from 'bun:test';
import { attributeProject, groupEvents, metricEvents, GENERAL } from './sales-drill.js';
const projects = [{ client_id: 'm', name: 'Poco Coco Retreats' }, { client_id: 'm', name: 'Misty Lister Yoga' }];
describe('sales drill-down', () => {
  it('attributes by project name and falls back to general', () => {
    expect(attributeProject('Poco Coco Retreats hosting', projects)).toBe('Poco Coco Retreats');
    expect(attributeProject('Yoga site hosting', projects)).toBe('Misty Lister Yoga');
    expect(attributeProject('Consultation', projects)).toBe(GENERAL);
  });
  it('project subtotals add up to the card total', () => {
    const ev = [{ id: 1, client_id: 'm', title: 'Poco Coco Retreats', month: '2026-12', date: '2026-12-01', paid: 4200, overdue: 0, owed: 0, kind: 'invoice' }, { id: 2, client_id: 'm', title: 'Yoga', month: '2026-12', date: '2026-12-02', paid: 2000, overdue: 0, owed: 0, kind: 'payment' }, { id: 3, client_id: 'm', title: 'x', month: '2026-11', date: '2026-11-02', paid: 999, overdue: 0, owed: 0, kind: 'invoice' }];
    const { amount, events } = metricEvents(ev, 'paid', '2026-12');
    const g = groupEvents(events, { amount, projects, clientName: () => 'Misty Lister' });
    expect(g.total).toBe(6200);
    expect(g.clients[0].projects.map(p => p.total)).toEqual([4200, 2000]);
  });
});
