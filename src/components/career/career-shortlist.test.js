import { expect, test, mock } from 'bun:test';
mock.module('npm:@lovable.dev/ai-gateway@0.2.1', () => ({ streamResponse: () => {} }));
const { locationMatches, currentSingleJob } = await import('../../../supabase/functions/career-desk/searchPostings');
test('matches both requested metros but not unrelated cities', () => {
  expect(locationMatches('Fort Worth, Texas', 'both')).toBe(true);
  expect(locationMatches('North Charleston, SC', 'both')).toBe(true);
  expect(locationMatches('Houston, Texas', 'both')).toBe(false);
  expect(locationMatches('Dallas, TX', 'charleston')).toBe(false);
});
test('does not count remote as either local metro', () => {
  expect(locationMatches('Remote · United States', 'both')).toBe(false);
  expect(locationMatches('Remote · United States', 'remote')).toBe(true);
});
test('excludes expired employer postings and multi-job search pages', () => {
  const job = { '@type': 'JobPosting', title: 'UX Engineer', description: 'Build accessible enterprise operations applications. '.repeat(8), validThrough: '2026-12-13' };
  const html = value => `<script type="application/ld+json">${JSON.stringify(value)}</script>`;
  expect(currentSingleJob(html(job), new Date('2026-12-14T01:21:00Z'))).toBeNull();
  expect(currentSingleJob(html({ ...job, validThrough: '2026-12-14' }), new Date('2026-12-14T01:21:00Z'))?.title).toBe('UX Engineer');
  expect(currentSingleJob(html([job, job]))).toBeNull();
});