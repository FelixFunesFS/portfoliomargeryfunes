// URL decisions are deterministic: page metadata is evidence, not instructions.
const aggregators = ['linkedin.com', 'indeed.com', 'glassdoor.com', 'ziprecruiter.com', 'google.com', 'bing.com', 'monster.com', 'simplyhired.com', 'talent.com', 'jooble.org'];
const ats = ['myworkdayjobs.com', 'greenhouse.io', 'lever.co', 'ashbyhq.com', 'taleo.net', 'icims.com', 'smartrecruiters.com', 'jobvite.com', 'successfactors.com', 'brassring.com', 'applytojob.com'];
const matches = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);
export const isAggregator = (url: string) => aggregators.some(domain => matches(new URL(url).hostname, domain));

export function publicPostingUrl(value: unknown, base?: string): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.replace(/&amp;/g, '&').trim(), base);
    const host = url.hostname.toLowerCase();
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || (url.port && !['80', '443'].includes(url.port))) return null;
    // Reject literal IPs and internal hostnames; fetch also checks DNS answers.
    if (!host.includes('.') || host.includes(':') || /^[\d.]+$/.test(host) || /\.(localhost|local|internal|test)$/.test(host)) return null;
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) if (/^(utm_|gclid$|fbclid$)/i.test(key)) url.searchParams.delete(key);
    return url.href;
  } catch { return null; }
}

const attrs = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
export function jobPostingRecords(html: string): Record<string, unknown>[] {
  const jobs: Record<string, unknown>[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) { value.forEach(walk); return; }
    if (!value || typeof value !== 'object') return;
    const item = value as Record<string, unknown>;
    const types = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
    if (types.some(type => type === 'JobPosting' || type === 'https://schema.org/JobPosting')) jobs.push(item);
    if (item['@graph']) walk(item['@graph']);
  };
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (attrs(m[1]).type?.toLowerCase() !== 'application/ld+json') continue;
    try { walk(JSON.parse(m[2])); } catch { /* malformed metadata is not evidence */ }
  }
  return jobs;
}

export function directPostingCandidates(html: string, source: string): string[] {
  const jobs = jobPostingRecords(html);
  const organizations = jobs.flatMap(job => {
    const org = job.hiringOrganization;
    return org && typeof org === 'object' && !Array.isArray(org) ? [publicPostingUrl((org as Record<string, unknown>).url)] : [];
  }).filter((url): url is string => Boolean(url));
  const values: unknown[] = jobs.flatMap(job => [job.url, job.sameAs]);
  for (const m of html.matchAll(/<(?:link|meta)\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    if (a.rel?.toLowerCase().split(/\s+/).includes('canonical')) values.push(a.href);
    if (a.property?.toLowerCase() === 'og:url') values.push(a.content);
  }
  // Only explicit application links to recognized ATS sites, not arbitrary links.
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const target = publicPostingUrl(attrs(m[1]).href, source);
    if (target && /apply|application/i.test(m[2].replace(/<[^>]*>/g, ' ')) && ats.some(domain => matches(new URL(target).hostname, domain))) values.push(target);
  }
  values.push(source);
  return [...new Set(values.flat().map(value => publicPostingUrl(value, source)).filter((url): url is string => {
    if (!url || isAggregator(url)) return false;
    const target = new URL(url), origin = new URL(source);
    if (target.pathname.replace(/\/$/, '').split('/').filter(Boolean).length < 2) return false;
    return (!isAggregator(source) && target.hostname === origin.hostname)
      || ats.some(domain => matches(target.hostname, domain))
      || organizations.some(org => target.hostname === new URL(org).hostname);
  }))];
}

export function publicIp(address: string): boolean {
  if (address.includes(':')) return /^2[0-9a-f]{3}:/i.test(address); // global unicast only
  const p = address.split('.').map(Number);
  if (p.length !== 4 || p.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  return !(p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224
    || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31)
    || (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127)
    || (p[0] === 192 && p[1] === 0) || (p[0] === 198 && (p[1] === 18 || p[1] === 19)));
}

export async function fetchPosting(value: string): Promise<{ url: string; html: string }> {
  let url = publicPostingUrl(value);
  for (let hop = 0; hop < 6; hop++) {
    if (!url) throw new Error('Use a public company posting link.');
    const host = new URL(url).hostname;
    const answers = await Promise.allSettled([Deno.resolveDns(host, 'A'), Deno.resolveDns(host, 'AAAA')]);
    const addresses = answers.flatMap(answer => answer.status === 'fulfilled' ? answer.value : []);
    if (!addresses.length || addresses.some(address => !publicIp(address))) throw new Error('Use a public company posting link.');
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'text/html' } });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const next = publicPostingUrl(response.headers.get('location'), url);
      await response.body?.cancel();
      url = next;
      continue;
    }
    if (!response.ok) { await response.body?.cancel(); throw new Error(`This site blocks automated reading (${response.status}). Paste the job description instead.`); }
    if (!/text\/html|application\/xhtml/i.test(response.headers.get('content-type') ?? '')) { await response.body?.cancel(); throw new Error('This link is not a readable job page.'); }
    const reader = response.body?.getReader();
    if (!reader) throw new Error('The job page is empty.');
    const decoder = new TextDecoder();
    let html = '', bytes = 0;
    try {
      while (bytes < 1500000) {
        const part = await reader.read();
        if (part.done) break;
        bytes += part.value.length;
        html += decoder.decode(part.value, { stream: true });
      }
    } finally { await reader.cancel(); }
    return { url, html: html.slice(0, 600000) };
  }
  throw new Error('This posting redirects too many times. Paste the company link instead.');
}

export async function resolveDirectPosting(source: { url: string; html: string }, read = fetchPosting) {
  const originalJobs = jobPostingRecords(source.html);
  const title = typeof originalJobs[0]?.title === 'string' ? originalJobs[0].title.toLowerCase().replace(/\W+/g, '') : '';
  for (const url of directPostingCandidates(source.html, source.url).slice(0, 3)) {
    try {
      const target = url === source.url ? source : await read(url);
      if (isAggregator(target.url) || !directPostingCandidates(target.html, target.url).includes(target.url)) continue;
      const jobs = jobPostingRecords(target.html);
      const hasStructuredJob = jobs.length === 1 && typeof jobs[0].description === 'string' && jobs[0].description.length >= 200;
      // Greenhouse's current public pages render a real application form without JSON-LD.
      const heading = target.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]*>/g, '').trim();
      const host = new URL(target.url).hostname;
      const nativeGreenhouseJob = matches(host, 'greenhouse.io') && /\/jobs\/\d+\/?$/.test(new URL(target.url).pathname)
        && Boolean(heading) && /<form\b[^>]*\bid=["']application-form["']/i.test(target.html)
        && /<title>Job Application for /i.test(target.html);
      if (!hasStructuredJob && !nativeGreenhouseJob) continue;
      const targetTitle = hasStructuredJob ? jobs[0].title : heading;
      if (title && (typeof targetTitle !== 'string' || targetTitle.toLowerCase().replace(/\W+/g, '') !== title)) continue;
      return target;
    } catch { /* preserve the original posting when verification fails */ }
  }
  return null;
}