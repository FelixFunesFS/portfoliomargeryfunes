import { describe, expect, test } from 'bun:test';
import { directPostingCandidates, publicPostingUrl, publicIp, resolveDirectPosting } from '../../../supabase/functions/career-desk/postingLinks';

const description = 'Design accessible enterprise interfaces and partner with engineers on research, prototypes, and production delivery. '.repeat(4);
const page = (url, title = 'Lead UX Engineer') => `<link href="${url}" rel="canonical"><script type="application/ld+json">${JSON.stringify({ '@type': 'JobPosting', title, url, description, directApply: true, hiringOrganization: { name: 'Acme', url: 'https://acme.com' } })}</script>`;

describe('direct employer posting resolution', () => {
  test('recognizes current Greenhouse native application forms without JSON-LD', async () => {
    const url = 'https://job-boards.greenhouse.io/acme/jobs/123';
    expect((await resolveDirectPosting({ url, html: '<title>Job Application for UX Engineer at Acme</title><h1>UX Engineer</h1><form id="application-form"></form>' }))?.url).toBe(url);
    expect(await resolveDirectPosting({ url, html: '<title>Search jobs</title><h1>Careers</h1>' })).toBeNull();
  });
  test('resolves a company posting from aggregator structured metadata', async () => {
    const direct = 'https://acme.com/careers/jobs/123';
    const result = await resolveDirectPosting({ url: 'https://www.indeed.com/viewjob?jk=123', html: page(direct) }, async url => ({ url, html: page(url) }));
    expect(result?.url).toBe(direct);
  });
  test('accepts a recognized ATS application link when its job is verified', async () => {
    const direct = 'https://jobs.lever.co/acme/123';
    const result = await resolveDirectPosting({ url: 'https://www.linkedin.com/jobs/view/123', html: `<a href="${direct}">Apply now</a>` }, async url => ({ url, html: page(url) }));
    expect(result?.url).toBe(direct);
  });
  test('handles relative canonical links and strips only tracking parameters', () => {
    expect(directPostingCandidates('<link rel="canonical" href="/careers/job/123?utm_source=google&amp;req=123">', 'https://acme.com/careers/job/123'))
      .toContain('https://acme.com/careers/job/123?req=123');
  });
  test('does not treat directApply true, aggregator URLs, or employer homepages as direct posting URLs', () => {
    expect(directPostingCandidates(page('https://acme.com'), 'https://www.indeed.com/viewjob?jk=123')).toEqual([]);
    expect(directPostingCandidates(page('https://www.linkedin.com/jobs/view/123'), 'https://www.indeed.com/viewjob?jk=123')).toEqual([]);
  });
  test('preserves the source when the direct page blocks reading', async () => {
    const result = await resolveDirectPosting({ url: 'https://www.indeed.com/viewjob?jk=123', html: page('https://acme.com/careers/job/123') }, async () => { throw new Error('403'); });
    expect(result).toBeNull();
  });
  test('rejects a different job and generic career search pages', async () => {
    const source = { url: 'https://www.indeed.com/viewjob?jk=123', html: page('https://acme.com/careers/job/123') };
    expect(await resolveDirectPosting(source, async url => ({ url, html: page(url, 'Accountant') }))).toBeNull();
    expect(await resolveDirectPosting(source, async url => ({ url, html: '<h1>Search jobs</h1>' }))).toBeNull();
  });
  test('rejects unrelated canonical destinations without employer evidence', () => {
    expect(directPostingCandidates('<link rel="canonical" href="https://unrelated.com/job/123">', 'https://www.indeed.com/viewjob?jk=123')).toEqual([]);
  });
  test('blocks internal addresses, credentials, nonweb links and private DNS answers', () => {
    for (const url of ['http://127.0.0.1/job/123', 'http://169.254.169.254/latest/meta-data', 'https://owner:secret@acme.com/job/123', 'javascript:alert(1)', 'http://server.internal/job/123']) expect(publicPostingUrl(url)).toBeNull();
    for (const ip of ['127.0.0.1', '10.0.0.1', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '::1', 'fc00::1']) expect(publicIp(ip)).toBe(false);
    expect(publicIp('8.8.8.8')).toBe(true);
  });
});