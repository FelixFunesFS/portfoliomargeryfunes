import { describe, expect, test } from 'bun:test';
import { careerSearchLinks, normalizePostingUrl } from './careerSearch';

describe('career search destinations', () => {
  test('targets Dallas–Fort Worth independently', () => {
    const links = careerSearchLinks('dfw', 'UX engineer');
    expect(new URL(links[0].url).searchParams.get('q')).toBe('UX engineer jobs Dallas-Fort Worth, Texas');
    expect(new URL(links[1].url).searchParams.get('location')).toBe('Dallas-Fort Worth, Texas');
    expect(new URL(links.find(link => link.name === 'Lockheed Martin').url).searchParams.get('q')).toContain('site:lockheedmartinjobs.com');
  });
  test('targets Charleston independently', () => {
    const links = careerSearchLinks('charleston', 'maintenance planning');
    expect(new URL(links[0].url).searchParams.get('q')).toBe('maintenance planning jobs Charleston, South Carolina');
    expect(new URL(links[2].url).searchParams.get('l')).toBe('Charleston, South Carolina');
    expect(links.some(link => link.name === 'Boeing')).toBe(true);
    expect(links.some(link => link.name === 'American Airlines')).toBe(false);
  });
  test('applies remote filters only to the remote search', () => {
    expect(new URL(careerSearchLinks('remote', 'product designer')[1].url).searchParams.get('f_WT')).toBe('2');
    expect(new URL(careerSearchLinks('dfw', 'product designer')[1].url).searchParams.has('f_WT')).toBe(false);
  });
  test('preserves custom search terms and reserved characters', () => {
    expect(new URL(careerSearchLinks('dfw', 'React & TypeScript + UX')[1].url).searchParams.get('keywords')).toBe('React & TypeScript + UX');
  });
  test('offers official employer portals separately from Google site searches', () => {
    expect(careerSearchLinks('dfw', 'UX engineer').find(link => link.name === 'American Airlines careers')?.url).toBe('https://jobs.aa.com/');
    expect(careerSearchLinks('charleston', 'UX engineer').find(link => link.name === 'Boeing careers')?.url).toBe('https://jobs.boeing.com/');
  });
});

describe('posting URL handoff', () => {
  test('accepts web posting URLs and removes fragments for duplicate matching', () => {
    expect(normalizePostingUrl(' https://jobs.aa.com/job/123#apply ')).toBe('https://jobs.aa.com/job/123');
  });
  test('rejects non-web links and embedded credentials', () => {
    expect(normalizePostingUrl('javascript:alert(1)')).toBeNull();
    expect(normalizePostingUrl('https://user:password@example.com/job')).toBeNull();
    expect(normalizePostingUrl('not a link')).toBeNull();
  });
});