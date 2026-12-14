import { useState } from 'react';
import { ArrowUpRight, Copy, LoaderCircle, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export type PostingMatch = { url: string; company: string; title: string; location: string; posting: string; reason: string; gaps: string[]; priority: 'strong' | 'possible' | 'stretch'; checked_at: string; verification?: 'employer-verified' | 'search-sourced'; verification_note?: string };
export type PostingResults = { jobs: PostingMatch[]; checked_at: string; excluded: number; area: string };
const readable = (text: string) => text.replace(/\s*\(?\[[^\]]*\]\(https?:\/\/[^\s)]+\)\)?/g, '').trim();
export default function CareerPostingList({ result, searching, error, busy, onSearch, onAdd }: { result: PostingResults | null; searching: boolean; error: string; busy: boolean; onSearch: () => void; onAdd: (url: string, posting?: PostingMatch) => Promise<boolean> }) {
  const [adding, setAdding] = useState('');
  return <section className="career-postings" aria-label="Matched employer postings" aria-busy={searching}>
    <header><div><p className="career-eyebrow">Employer postings shortlist</p><h3>Matched postings {result && <span>({result.jobs.length})</span>}</h3></div><Button className="career-add" disabled={busy || searching} onClick={onSearch}>{searching ? <LoaderCircle className="animate-spin" /> : <Search />}{searching ? 'Searching and checking…' : result ? 'Search again' : 'Find matched postings'}</Button></header>
    <p className="career-note">{result ? `Checked ${new Date(result.checked_at).toLocaleString()} · ${result.area}` : 'Dallas–Fort Worth and Charleston · Your verified career record'} · On-demand AI search</p>
    {searching && <p role="status" className="career-note">Reading employer postings and checking their links, locations, and closing dates…</p>}
    {error && <div role="alert" className="career-warning">{error}</div>}
    {result && !searching && !result.jobs.length && <div className="career-empty"><Search /><h3>No sourced matches returned</h3><p>Try another role focus or use the employer portals below. Search-sourced postings are retained when employer pages block reading; this does not mean there are no openings.</p></div>}
    {result && result.excluded > 0 && <p className="career-note">{result.excluded} candidate {result.excluded === 1 ? 'posting was' : 'postings were'} excluded because the source, job details, location, or available evidence did not support an individual, current posting in the requested area.</p>}
    <div className="career-posting-list">{result?.jobs.map(job => <article className="career-posting" key={job.url}>
      <div><p className="career-eyebrow">{job.company} · {job.priority === 'strong' ? 'Strong alignment' : job.priority === 'possible' ? 'Possible alignment' : 'Stretch role'}</p><h4>{job.title}</h4><p className="career-posting-location">{job.location}</p><p>{readable(job.reason)}</p>{job.gaps.length > 0 && <div><strong>Requirements to check</strong><ul>{job.gaps.map((gap, i) => <li key={i}>{readable(gap)}</li>)}</ul></div>}<small>{new URL(job.url).hostname} · {job.verification === 'search-sourced' ? 'Search-sourced · Needs confirmation' : 'Employer page checked'}</small>{job.verification === 'search-sourced' && <p className="career-note">{job.verification_note} Paste the full description after saving this lead to review fit or tailor your résumé.</p>}</div>
      <div className="career-posting-actions"><Button variant="outline" asChild><a href={job.url} target="_blank" rel="noopener noreferrer">Company posting<ArrowUpRight /></a></Button><Button variant="outline" size="icon" title="Copy company posting link" aria-label={`Copy link for ${job.title}`} onClick={async () => { try { await navigator.clipboard.writeText(job.url); toast.success('Company link copied.'); } catch { toast.error('Could not copy the link.'); } }}><Copy /></Button><Button disabled={busy || Boolean(adding)} onClick={async () => { setAdding(job.url); try { await onAdd(job.url, job); } finally { setAdding(''); } }}>{adding === job.url ? <LoaderCircle className="animate-spin" /> : <Plus />}Add to pipeline</Button></div>
    </article>)}</div>
    {result?.jobs.length ? <p className="career-note">Alignment is a review aid, not a hiring prediction. Confirm eligibility and availability on the employer page before applying.</p> : null}
  </section>;
}