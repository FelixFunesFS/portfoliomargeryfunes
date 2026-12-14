import { useEffect, useState } from 'react';
import { ArrowUpRight, Link2, LoaderCircle, MapPin, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { careerSearchLinks, normalizePostingUrl, SEARCH_HUBS, SEARCH_PROFILES, type SearchHub, type SearchProfile } from './careerSearch';
import CareerPostingList, { type PostingMatch, type PostingResults } from './CareerPostingList';

export default function CareerSearchRadar({ busy, onAdd, onSearch, onLoad }: { busy: boolean; onAdd: (url: string, posting?: PostingMatch) => Promise<boolean>; onSearch: (region: 'both' | SearchHub, keywords: string) => Promise<PostingResults>; onLoad: () => Promise<PostingResults | null> }) {
  const [region, setRegion] = useState<'both' | SearchHub>('both');
  const [profile, setProfile] = useState<SearchProfile>('ux');
  const [keywords, setKeywords] = useState(SEARCH_PROFILES[0].keywords);
  const [postingUrl, setPostingUrl] = useState('');
  const [result, setResult] = useState<PostingResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const hubs: SearchHub[] = region === 'both' ? ['dfw', 'charleston'] : [region];
  useEffect(() => { void onLoad().then(setResult).catch(() => setError('Your previous shortlist could not be loaded.')); }, [onLoad]);

  async function search() {
    if (searching || busy) return;
    setSearching(true); setError('');
    try { setResult(await onSearch(region, keywords.trim())); }
    catch (error) { setError(error instanceof Error ? error.message : 'The search could not finish.'); }
    finally { setSearching(false); }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const url = normalizePostingUrl(postingUrl);
    if (!url) { toast.error('Paste a valid http or https posting link.'); return; }
    if (await onAdd(url)) setPostingUrl('');
  }

  return <section className="career-radar" aria-label="Job search radar">
    <header className="career-radar-head">
      <div><p className="career-eyebrow">Opportunity search</p><h2>Search radar</h2><p>Field operations + cloud applications + internal tools</p></div>
      <span className="career-radar-badge"><Search />Live shortlist + employer portals</span>
    </header>

    <div className="career-radar-controls">
      <fieldset><legend>Search area</legend><div className="career-radar-options">
        {([{ id: 'both', name: 'Both locations' }, { id: 'dfw', name: 'Dallas–Fort Worth' }, { id: 'charleston', name: 'Charleston' }, { id: 'remote', name: 'Remote · US' }] as const).map(item => <Button key={item.id} variant="outline" className={region === item.id ? 'is-active' : ''} aria-pressed={region === item.id} onClick={() => setRegion(item.id)}><MapPin />{item.name}</Button>)}
      </div></fieldset>
      <fieldset><legend>Role focus</legend><div className="career-radar-options">
        {SEARCH_PROFILES.map(item => <Button key={item.id} variant="outline" className={profile === item.id ? 'is-active' : ''} aria-pressed={profile === item.id} onClick={() => { setProfile(item.id); setKeywords(item.keywords); }}>{item.name}</Button>)}
      </div></fieldset>
      <label className="career-radar-keywords">Search terms<input value={keywords} onChange={event => setKeywords(event.target.value)} /></label>
    </div>

    <CareerPostingList result={result} searching={searching} error={error} busy={busy || !keywords.trim()} onSearch={() => void search()} onAdd={onAdd} />
    <div className="career-radar-locations">
      {hubs.map(hub => <section key={hub} className="career-radar-location" aria-label={`${SEARCH_HUBS[hub].name} searches`}>
        <header><MapPin /><h3>{SEARCH_HUBS[hub].name}</h3></header>
        <div className="career-radar-sources">{careerSearchLinks(hub, keywords).map(link => <Button key={link.name} variant="ghost" className="career-radar-source" asChild><a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`Search ${link.name} · ${SEARCH_HUBS[hub].name} (opens in new tab)`}><span><strong>{link.name}</strong><small>{link.detail}</small></span><ArrowUpRight /></a></Button>)}</div>
      </section>)}
    </div>

    <form className="career-radar-import" onSubmit={event => void submit(event)}>
      <div><p className="career-eyebrow">Bring a role back</p><h3>Add a posting to your pipeline</h3><p>Search results open in a new tab. No listings are imported automatically.</p></div>
      <label><span>Job posting link</span><div className="career-radar-url"><Link2 /><input type="url" required value={postingUrl} onChange={event => setPostingUrl(event.target.value)} placeholder="https://company.com/careers/job" /></div></label>
      <Button type="submit" className="career-add" disabled={busy || !postingUrl.trim()}>{busy ? <LoaderCircle className="animate-spin" /> : <Plus />}Add to pipeline</Button>
    </form>
  </section>;
}