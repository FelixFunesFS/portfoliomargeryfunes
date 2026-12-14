import { expect, test, mock } from 'bun:test';
mock.module('npm:@lovable.dev/ai-gateway@0.2.1', () => ({ streamResponse: () => {} }));
const { locationMatches, currentSingleJob, checkPosting, matchingTitles, individualPostingUrl } = await import('../../../supabase/functions/career-desk/searchPostings');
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
const candidate = { url: 'https://jobs.example.com/job/fort-worth/ux-engineer/123', company: 'Example', title: 'Senior UX Engineer', location: 'Fort Worth, Texas', reason: 'Internal tools experience', gaps: ['Confirm degree requirement'], priority: 'possible' };
const blocked = async () => { throw new Error('403'); };
const unresolved = async () => null;
const employerPage = overrides => ({ url: candidate.url, html: `<script type="application/ld+json">${JSON.stringify({ '@type': 'JobPosting', title: candidate.title, description: 'Build accessible enterprise operations applications. '.repeat(8), jobLocation: { address: { addressLocality: 'Fort Worth', addressRegion: 'TX' } }, ...overrides })}</script>` });
test('retains a blocked DFW employer posting as a lead without full requirements', async () => {
  const result = await checkPosting(candidate, 'dfw', blocked, unresolved);
  expect(result?.url).toBe(candidate.url);
  expect(result?.verification).toBe('search-sourced');
  expect(result?.posting).toBe('');
});
test('retains an individual JavaScript ATS page without structured data', async () => {
  const result = await checkPosting(candidate, 'dfw', async () => ({ url: candidate.url, html: '<div id="app"></div>' }), unresolved);
  expect(result?.verification).toBe('search-sourced');
});
test('verifies structured employer requirements despite title punctuation and abbreviation', async () => {
  const result = await checkPosting(candidate, 'dfw', async () => employerPage({ title: 'Sr. UX Engineer' }), unresolved);
  expect(result?.verification).toBe('employer-verified');
  expect(result?.posting).toContain('Build accessible enterprise operations');
  expect(matchingTitles('Senior UX Engineer', 'Senior UX Engineer - Aeronautics')).toBe(true);
  expect(matchingTitles('Senior UX Engineer', 'Senior Software Engineer')).toBe(false);
});
test('does not revive expired employer postings as search leads', async () => {
  expect(await checkPosting(candidate, 'dfw', async () => employerPage({ validThrough: '2020-01-01' }), unresolved)).toBeNull();
});
test('does not retain known closure pages', async () => {
  expect(await checkPosting(candidate, 'dfw', async () => ({ url: candidate.url, html: '<h1>This job is no longer available</h1>' }), unresolved)).toBeNull();
});
test('does not retain missing or removed employer pages as blocked leads', async () => {
  for (const status of [404, 410]) expect(await checkPosting(candidate, 'dfw', async () => { throw new Error(`This site blocks automated reading (${status}).`); }, unresolved)).toBeNull();
});
test('rejects conflicting employer location and title rather than falling back', async () => {
  expect(await checkPosting(candidate, 'dfw', async () => employerPage({ jobLocation: { address: { addressLocality: 'Houston', addressRegion: 'TX' } } }), unresolved)).toBeNull();
  expect(await checkPosting(candidate, 'dfw', async () => employerPage({ title: 'Aircraft Mechanic' }), unresolved)).toBeNull();
});
test('keeps employer search pages and aggregator links out of the shortlist', async () => {
  for (const url of ['https://jobs.example.com/search', 'https://jobs.example.com/', 'https://www.indeed.com/viewjob?jk=123']) {
    expect(individualPostingUrl(url)).toBe(false);
    expect(await checkPosting({ ...candidate, url }, 'dfw', blocked, unresolved)).toBeNull();
  }
  expect(individualPostingUrl('https://company.taleo.net/careersection/2/jobdetail.ftl?job=123')).toBe(true);
});
test('includes nearby DFW suburbs without accepting other metros', async () => {
  for (const location of ['Grapevine, TX', 'Ft. Worth, TX', 'Bedford, Texas', 'Keller, TX', 'Lewisville, TX']) expect(locationMatches(location, 'dfw')).toBe(true);
  expect(await checkPosting({ ...candidate, location: 'Austin, TX' }, 'dfw', blocked, unresolved)).toBeNull();
});