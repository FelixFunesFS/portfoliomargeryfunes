export type SearchHub = 'dfw' | 'charleston' | 'remote';
export type SearchProfile = 'ux' | 'operations' | 'platform';

export const SEARCH_PROFILES: { id: SearchProfile; name: string; keywords: string }[] = [
  { id: 'ux', name: 'UX + design engineering', keywords: '"UX designer" OR "UX engineer" OR "design technologist" OR "product designer"' },
  { id: 'operations', name: 'Defense + aviation systems', keywords: '"mission planning" OR "maintenance planning" OR "logistics systems" OR "operations analyst"' },
  { id: 'platform', name: 'Enterprise + AI platforms', keywords: '"platform product manager" OR "AI product manager" OR "internal tools" OR "design systems"' },
];

export const SEARCH_HUBS: Record<SearchHub, { name: string; location: string; employers: { name: string; domain: string }[] }> = {
  dfw: { name: 'Dallas–Fort Worth, TX', location: 'Dallas-Fort Worth, Texas', employers: [
    { name: 'Lockheed Martin', domain: 'lockheedmartinjobs.com' },
    { name: 'American Airlines', domain: 'jobs.aa.com' },
    { name: 'Bell', domain: 'careers.bellflight.com' },
    { name: 'RTX', domain: 'careers.rtx.com' },
    { name: 'L3Harris', domain: 'careers.l3harris.com' },
  ] },
  charleston: { name: 'Charleston, SC', location: 'Charleston, South Carolina', employers: [
    { name: 'Boeing', domain: 'jobs.boeing.com' },
    { name: 'SAIC', domain: 'jobs.saic.com' },
    { name: 'CACI', domain: 'careers.caci.com' },
    { name: 'Booz Allen Hamilton', domain: 'careers.boozallen.com' },
  ] },
  remote: { name: 'Remote · United States', location: 'United States', employers: [] },
};

export type SearchLink = { name: string; detail: string; url: string };

export function careerSearchLinks(hub: SearchHub, keywords: string): SearchLink[] {
  const { location, employers } = SEARCH_HUBS[hub];
  const terms = keywords.trim();
  const place = hub === 'remote' ? 'remote United States' : location;
  const query = `${terms} jobs ${place}`;
  const google = (q: string) => `https://www.google.com/search?${new URLSearchParams({ q })}`;
  const linkedin = new URLSearchParams({ keywords: terms, location });
  if (hub === 'remote') linkedin.set('f_WT', '2');
  const federal = new URLSearchParams({ k: terms, l: location });
  if (hub === 'remote') federal.set('rmi', 'true');
  return [
    { name: 'Google', detail: 'Across career sites and job boards', url: google(query) },
    { name: 'LinkedIn Jobs', detail: hub === 'remote' ? 'Remote filter applied' : 'Location-filtered job search', url: `https://www.linkedin.com/jobs/search/?${linkedin}` },
    { name: 'USAJOBS', detail: 'Federal civilian roles', url: `https://www.usajobs.gov/Search/Results?${federal}` },
    ...employers.flatMap(employer => [
      { name: employer.name, detail: 'Search employer postings on Google', url: google(`site:${employer.domain} ${query}`) },
      { name: `${employer.name} careers`, detail: 'Official career portal · choose location and role', url: `https://${employer.domain}/` },
    ]),
  ];
}

export function normalizePostingUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) return null;
    url.hash = '';
    return url.href;
  } catch { return null; }
}