import { describe, expect, test } from 'bun:test';
import { mkqCompany, mkqConsultingData, mkqNaics } from './mkqConsultingData';
import { consultingPath } from './portfolioRoutes';

describe('MKQ Consulting bilingual service page', () => {
  test('English and Spanish routes preserve the consulting page', () => {
    expect(consultingPath('en')).toBe('/consulting');
    expect(consultingPath('es')).toBe('/servicios/consulting');
  });
  test('both editions prioritize applications and automation with websites last', () => {
    expect(mkqConsultingData('en').services.items.map(item => item.id)).toEqual(['cloud-applications', 'automation-ai', 'web-hosting']);
    expect(mkqConsultingData('es').services.items.map(item => item.id)).toEqual(['cloud-applications', 'automation-ai', 'web-hosting']);
  });
  test('both editions provide complete website development and hosting deliverables', () => {
    expect(mkqConsultingData('en').services.items.find(item => item.id === 'web-hosting')?.deliverables).toHaveLength(6);
    expect(mkqConsultingData('es').services.items.find(item => item.id === 'web-hosting')?.deliverables).toHaveLength(6);
  });
  test('government procurement uses the selected NAICS categories', () => {
    expect(mkqNaics.map(item => item.code)).toEqual(['541511', '541512', '541519', '541611']);
  });
  test('federal identifiers remain private until procurement', () => {
    expect(mkqCompany.registrationDisclosure).toBe('on-request');
  });
  test('Air Force and Boeing experience is distinguished from company past performance', () => {
    expect(mkqCompany.governmentExperienceType).toBe('founder-pre-mkq');
    expect(mkqCompany.founded).toBe(2021);
  });
});
