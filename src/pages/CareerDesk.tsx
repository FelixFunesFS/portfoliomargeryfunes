import { useCallback, useEffect, useMemo, useState } from 'react';
import { FunctionsHttpError, type User } from '@supabase/supabase-js';
import {
  ArrowLeft, ArrowUpRight, BriefcaseBusiness, CalendarClock, Check, ChevronRight,
  CircleAlert, FileText, LoaderCircle, LogOut, Plus, Search, Sparkles, Target, Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import PortalAuth from '@/components/mkq-portal/PortalAuth';
import { resumeData } from '@/components/sillage/resumeData';
import CareerMaterialCard from '@/components/career/CareerMaterialCard';
import CareerSearchRadar from '@/components/career/CareerSearchRadar';
import type { PostingMatch, PostingResults } from '@/components/career/CareerPostingList';
import { normalizePostingUrl } from '@/components/career/careerSearch';
import '@/components/sillage/mkq.css';
import '@/components/mkq-portal/portal.css';
import '@/components/career/career.css';

type Job = Database['public']['Tables']['career_jobs']['Row'];
type Material = Database['public']['Tables']['career_materials']['Row'];
type Fit = { score: number; summary: string; strengths: string[]; gaps: string[]; emphasize: string[]; resume_pages?: 1 | 2; length_reason?: string };
type DeleteTarget = { kind: 'job' | 'material'; id: string; label: string };
const STAGES = ['saved', 'applied', 'contacted', 'interview', 'offer', 'closed'] as const;
const record = JSON.stringify(resumeData('en'));
const stageName = (stage: string) => stage.charAt(0).toUpperCase() + stage.slice(1);
const dateLabel = (date: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${date}T12:00:00`));

function readFit(value: Job['fit']): Fit | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const fit = value as Record<string, unknown>;
  if (typeof fit.score !== 'number' || typeof fit.summary !== 'string') return null;
  if (![fit.strengths, fit.gaps, fit.emphasize].every(items => Array.isArray(items))) return null;
  return fit as Fit;
}

async function call(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('career-desk', { body: { ...body, record } });
  if (error) {
    let text = error.message;
    if (error instanceof FunctionsHttpError) {
      try { text = JSON.parse(await error.context.text()).error ?? text; } catch { /* keep the original message */ }
    }
    throw new Error(typeof text === 'string' ? text : 'Request failed.');
  }
  return data;
}

async function loadPostingResults(): Promise<PostingResults | null> {
  const { data, error } = await supabase.from('mkq_ai_requests').select('result').eq('command', 'career-search').eq('status', 'done').order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  const result = data?.result;
  if (!result || typeof result !== 'object' || Array.isArray(result) || !('jobs' in result) || !Array.isArray(result.jobs)) return null;
  return result as unknown as PostingResults;
}

export default function CareerDesk() {
  const [user, setUser] = useState<User | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [openId, setOpenId] = useState<string>();
  const [busy, setBusy] = useState('');
  const [warn, setWarn] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<'all' | typeof STAGES[number]>('all');
  const [detailTab, setDetailTab] = useState('overview');
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [workspaceView, setWorkspaceView] = useState<'pipeline' | 'search'>('pipeline');

  useEffect(() => {
    const hydrate = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      if (currentUser) {
        const { data } = await supabase.rpc('claim_mkq_owner');
        setAllowed(data === true);
      } else setAllowed(false);
      setLoading(false);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => setTimeout(hydrate, 0));
    void hydrate();
    return () => subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const [jobResult, materialResult] = await Promise.all([
      supabase.from('career_jobs').select('*').order('created_at', { ascending: false }),
      supabase.from('career_materials').select('*').order('created_at', { ascending: false }),
    ]);
    if (jobResult.error || materialResult.error) {
      toast.error(jobResult.error?.message ?? materialResult.error?.message ?? 'Could not load your career desk.');
      return;
    }
    setJobs(jobResult.data ?? []);
    setMaterials(materialResult.data ?? []);
  }, []);
  useEffect(() => { if (allowed) void load(); }, [allowed, load]);

  const job = jobs.find(item => item.id === openId);
  const fit = readFit(job?.fit ?? null);
  const jobMaterials = useMemo(() => materials.filter(item => item.job_id === openId), [materials, openId]);
  const filteredJobs = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return jobs.filter(item => (stage === 'all' || item.stage === stage)
      && (!needle || `${item.title} ${item.company} ${item.notes}`.toLowerCase().includes(needle)));
  }, [jobs, query, stage]);
  const today = new Date().toISOString().slice(0, 10);
  const activeCount = jobs.filter(item => item.stage !== 'closed').length;
  const followUpCount = jobs.filter(item => item.follow_up_on && item.follow_up_on <= today && item.stage !== 'closed').length;

  function selectJob(id: string) {
    if (dirty && id !== openId) { toast.info('Save your role changes before switching roles.'); return; }
    setOpenId(id);
    setDetailTab('overview');
    setWarn([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function updateJob(values: Partial<Job>) {
    if (!job) return;
    setJobs(items => items.map(item => item.id === job.id ? { ...item, ...values } : item));
    setDirty(true);
  }
  async function saveJob() {
    if (!job || busy) return;
    setBusy('save-job');
    const values = { title: job.title, company: job.company, url: job.url, stage: job.stage, follow_up_on: job.follow_up_on, posting: job.posting, notes: job.notes, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from('career_jobs').update(values).eq('id', job.id).select().single();
    setBusy('');
    if (error) { toast.error(error.message); return; }
    setJobs(items => items.map(item => item.id === job.id ? data : item));
    setDirty(false);
    toast.success('Role details saved.');
  }
  async function addJob(url = '', posting?: PostingMatch): Promise<boolean> {
    if (!user || busy) return false;
    if (dirty) { toast.info('Save your current role changes first.'); return false; }
    const existing = url ? jobs.find(item => normalizePostingUrl(item.url) === url) : undefined;
    if (existing) {
      selectJob(existing.id);
      setWorkspaceView('pipeline');
      toast.info('This posting is already in your pipeline.');
      return true;
    }
    setBusy('add-job');
    const { data, error } = await supabase.from('career_jobs').insert({ user_id: user.id, title: posting?.title ?? 'New role', company: posting?.company ?? '', posting: posting?.verification === 'search-sourced' ? '' : posting?.posting ?? '', url }).select().single();
    setBusy('');
    if (error) { toast.error(error.message); return false; }
    setJobs(items => [data, ...items]);
    setOpenId(data.id);
    setDetailTab('overview');
    setStage('all');
    setQuery('');
    setWorkspaceView('pipeline');
    toast.success(posting?.verification === 'search-sourced' ? 'Lead saved. Open the company link and paste the full description before reviewing fit.' : posting ? 'Employer posting saved. Review fit before tailoring.' : url ? 'Posting link saved. Use Extract from link to read the role.' : 'New role added. Paste the posting to get started.');
    return true;
  }
  async function extract() {
    if (!job || busy) return;
    if (!/^https?:\/\//i.test(job.url.trim())) { toast.info('Paste the posting link first.'); return; }
    setBusy('extract');
    try {
      const { extracted } = await call({ action: 'extract', job_id: job.id, request_id: crypto.randomUUID(), url: job.url.trim() });
      const directUrl = normalizePostingUrl(extracted.direct_url ?? '');
      updateJob({ company: extracted.company || job.company, title: extracted.title || job.title, posting: extracted.posting, ...(directUrl ? { url: directUrl } : {}) });
      toast.success(directUrl ? 'Company posting link verified. Review the details, then save.' : 'Posting pulled in. Review it, then save role details.');
      if (!directUrl) toast.info('A direct company link could not be verified. Your original link is unchanged.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'The posting could not be read.');
    } finally { setBusy(''); }
  }
  async function ai(action: 'fit' | 'resume' | 'pitch') {
    if (!job || busy) return;
    if (dirty) { toast.info('Save the role details before running a review or draft.'); setDetailTab('overview'); return; }
    if (!job.posting.trim()) { toast.info('Paste the full job posting first.'); setDetailTab('overview'); return; }
    setBusy(action);
    setWarn([]);
    try {
      const result = await call({ action, job_id: job.id, request_id: crypto.randomUUID() });
      if (result.fit) {
        setJobs(items => items.map(item => item.id === job.id ? { ...item, fit: result.fit } : item));
        setDetailTab('match');
        toast.success('Your match review is ready.');
      }
      if (result.material) {
        setMaterials(items => [result.material, ...items]);
        setWarn(result.unverified ?? []);
        setDetailTab('materials');
        toast.success(`${action === 'resume' ? 'Résumé' : 'Pitch'} draft ready for your review.`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'The AI request failed.');
    } finally { setBusy(''); }
  }
  async function saveMaterial(material: Material): Promise<boolean> {
    if (busy) return false;
    setBusy(`material:${material.id}`);
    const { error } = await supabase.from('career_materials').update({ content: material.content }).eq('id', material.id);
    setBusy('');
    if (error) { toast.error(error.message); return false; }
    toast.success('Draft edits saved.');
    return true;
  }
  async function copyMaterial(material: Material) {
    try { await navigator.clipboard.writeText(material.content); toast.success('Draft text copied.'); }
    catch { toast.error('Copy failed. You can select the text in Edit view instead.'); }
  }
  async function downloadMaterial(material: Material) {
    if (!job || busy) return;
    setBusy(`pdf:${material.id}`);
    try {
      const { downloadCareerPdf } = await import('@/components/career/careerPdf');
      downloadCareerPdf(material.content, material.kind, job.company);
      toast.success('Formatted PDF downloaded.');
    } catch { toast.error('The PDF could not be created. Try again.'); }
    finally { setBusy(''); }
  }
  async function confirmDelete() {
    if (!deleteTarget || busy) return;
    const target = deleteTarget;
    setBusy(`delete:${target.id}`);
    if (target.kind === 'job') {
      const { error } = await supabase.from('career_jobs').delete().eq('id', target.id);
      if (error) { toast.error(error.message); setBusy(''); return; }
      setJobs(items => items.filter(item => item.id !== target.id));
      setMaterials(items => items.filter(item => item.job_id !== target.id));
      setOpenId(undefined);
      setDirty(false);
      toast.success('Role and its drafts deleted.');
    } else {
      const { error } = await supabase.from('career_materials').delete().eq('id', target.id);
      if (error) { toast.error(error.message); setBusy(''); return; }
      setMaterials(items => items.filter(item => item.id !== target.id));
      toast.success('Draft deleted.');
    }
    setBusy('');
    setDeleteTarget(null);
  }

  if (loading) return <main className="mkq-consulting mkq-portal career-gate"><LoaderCircle className="animate-spin" /><p>Opening your career desk…</p></main>;
  if (!user) return <main className="mkq-consulting mkq-portal career-gate"><PortalAuth /></main>;
  if (!allowed) return <main className="mkq-consulting mkq-portal career-gate"><CircleAlert /><h1>Owner access required</h1><p>This account is not authorized for the private career desk.</p></main>;

  return <main className={`mkq-consulting mkq-portal career-desk${job && workspaceView === 'pipeline' ? ' has-open' : ''}`}>
    <header className="career-topbar">
      <a className="career-brand" href="/consulting/portal" aria-label="MKQ owner portal"><strong>MKQ</strong><span>Owner workspace</span></a>
      <nav aria-label="Owner workspace links">
        <a href="/consulting/portal"><BriefcaseBusiness />Billing portal</a>
        <Button variant="ghost" onClick={async () => { await supabase.auth.signOut(); }}><LogOut />Sign out</Button>
      </nav>
    </header>

    <div className="career-shell">
      <header className="career-head">
        <div>
          <p className="career-eyebrow"><span />Private · Career desk</p>
          <h1>Career desk</h1>
          <p className="career-intro">Track each opportunity, review the match, and keep every application ready to send.</p>
        </div>
        <Button className="career-add" onClick={() => void addJob()} disabled={Boolean(busy)}><Plus />Add opportunity</Button>
      </header>

      <section className="career-metrics" aria-label="Career desk summary">
        <div><span>Active roles</span><strong>{activeCount}</strong><small>Across your pipeline</small></div>
        <div className={followUpCount ? 'needs-attention' : ''}><span>Follow-ups due</span><strong>{followUpCount}</strong><small>{followUpCount ? 'Worth your attention' : 'Nothing overdue'}</small></div>
        <div><span>Application drafts</span><strong>{materials.length}</strong><small>Résumés and pitches</small></div>
      </section>

      <nav className="career-workspace-nav" aria-label="Career desk views">
        <Button variant="ghost" className={workspaceView === 'pipeline' ? 'is-active' : ''} aria-pressed={workspaceView === 'pipeline'} onClick={() => setWorkspaceView('pipeline')}><BriefcaseBusiness />Pipeline</Button>
        <Button variant="ghost" className={workspaceView === 'search' ? 'is-active' : ''} aria-pressed={workspaceView === 'search'} onClick={() => setWorkspaceView('search')}><Search />Search radar</Button>
      </nav>
      <div hidden={workspaceView !== 'search'}><CareerSearchRadar busy={Boolean(busy)} onAdd={addJob} onLoad={loadPostingResults} onSearch={(region, keywords) => call({ action: 'search', request_id: crypto.randomUUID(), region, keywords })} /></div>
      <div hidden={workspaceView !== 'pipeline'}>
      <div className="career-workspace">
        <aside className="career-pipeline" aria-label="Opportunity pipeline">
          <div className="career-pipeline-head"><div><p className="career-eyebrow">Pipeline</p><h2>Opportunities <span>{jobs.length}</span></h2></div><Target /></div>
          <label className="career-search"><span className="sr-only">Search opportunities</span><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search roles or companies" /></label>
          <div className="career-stage-filters" aria-label="Filter by stage">
            <button className={stage === 'all' ? 'is-active' : ''} onClick={() => setStage('all')} aria-pressed={stage === 'all'}>All <span>{jobs.length}</span></button>
            {STAGES.map(item => <button key={item} className={stage === item ? 'is-active' : ''} onClick={() => setStage(item)} aria-pressed={stage === item}>{stageName(item)} <span>{jobs.filter(jobItem => jobItem.stage === item).length}</span></button>)}
          </div>
          <div className="career-job-list">
            {filteredJobs.map(item => {
              const itemFit = readFit(item.fit);
              const due = item.follow_up_on && item.follow_up_on <= today && item.stage !== 'closed';
              return <button key={item.id} className={`career-card${item.id === openId ? ' is-open' : ''}`} onClick={() => selectJob(item.id)} aria-current={item.id === openId ? 'true' : undefined}>
                <span className="career-card-top"><span className={`career-stage stage-${item.stage}`}>{stageName(item.stage)}</span>{itemFit && <span className="career-card-fit">{itemFit.score}<small>/100</small></span>}</span>
                <strong>{item.title || 'Untitled role'}</strong>
                <span className="career-card-company">{item.company || 'Company not added'}</span>
                <span className="career-card-foot">{item.follow_up_on ? <span className={due ? 'is-due' : ''}><CalendarClock />{due ? 'Follow up · ' : ''}{dateLabel(item.follow_up_on)}</span> : <span>No follow-up date</span>}<ChevronRight /></span>
              </button>;
            })}
            {!filteredJobs.length && <div className="career-empty"><Search /><h3>No matching roles</h3><p>Try another search or stage.</p><Button variant="outline" size="sm" onClick={() => { setQuery(''); setStage('all'); }}>Clear filters</Button></div>}
          </div>
        </aside>

        {job ? <section className="career-detail" aria-label={`${job.title} workspace`}>
          <header className="career-detail-head">
            <Button className="career-back" variant="ghost" size="sm" onClick={() => { if (dirty) toast.info('Save your role changes before going back.'); else setOpenId(undefined); }}><ArrowLeft />Pipeline</Button>
            <div className="career-detail-title"><p className="career-eyebrow">{job.company || 'New opportunity'} <span>/</span> {stageName(job.stage)}</p><h2>{job.title || 'Untitled role'}</h2>{dirty && <span className="career-unsaved">Unsaved role changes</span>}</div>
            <div className="career-detail-head-actions">
              {job.url && <Button variant="outline" size="sm" asChild><a href={job.url} target="_blank" rel="noreferrer">Open posting<ArrowUpRight /></a></Button>}
              <Button variant="ghost" size="icon" aria-label="Delete this role" onClick={() => setDeleteTarget({ kind: 'job', id: job.id, label: `${job.title} at ${job.company}` })}><Trash2 /></Button>
            </div>
          </header>

          <Tabs value={detailTab} onValueChange={setDetailTab} className="career-tabs">
            <TabsList className="career-tab-list">
              <TabsTrigger value="overview">Role details</TabsTrigger>
              <TabsTrigger value="match">Match review{fit && <span className="career-tab-dot" />}</TabsTrigger>
              <TabsTrigger value="materials">Materials <span className="career-tab-count">{jobMaterials.length}</span></TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="career-tab-panel">
              <div className="career-section-heading"><div><p className="career-eyebrow">The source of truth</p><h3>Role details</h3></div><p>Keep the full posting and your own notes together. AI reviews use this saved version.</p></div>
              <div className="career-fields">
                <label>Role<input value={job.title} onChange={event => updateJob({ title: event.target.value })} /></label>
                <label>Company<input value={job.company} onChange={event => updateJob({ company: event.target.value })} /></label>
                <label className="career-field-wide">Posting link<input type="url" value={job.url} onChange={event => updateJob({ url: event.target.value })} placeholder="https://" /><Button type="button" variant="outline" size="sm" className="career-extract" onClick={() => void extract()} disabled={Boolean(busy) || !job.url.trim()}>{busy === 'extract' ? <LoaderCircle className="animate-spin" /> : <Sparkles />}{busy === 'extract' ? 'Reading posting…' : 'Extract from link'}</Button></label>
                <label>Stage<select value={job.stage} onChange={event => updateJob({ stage: event.target.value })}>{STAGES.map(item => <option key={item} value={item}>{stageName(item)}</option>)}</select></label>
                <label>Follow up on<input type="date" value={job.follow_up_on ?? ''} onChange={event => updateJob({ follow_up_on: event.target.value || null })} /></label>
              </div>
              <label className="career-wide">Job posting <span>Paste the complete text for a more useful review.</span><textarea rows={13} value={job.posting} onChange={event => updateJob({ posting: event.target.value })} placeholder="Paste the responsibilities, requirements, and role details here…" /></label>
              <label className="career-wide">Notes and contacts <span>Who you contacted, what you sent, and what happens next.</span><textarea rows={5} value={job.notes} onChange={event => updateJob({ notes: event.target.value })} placeholder="Add names, dates, conversations, and follow-up notes…" /></label>
              <div className="career-savebar"><span>{dirty ? 'You have unsaved changes.' : 'All role details are saved.'}</span><Button onClick={() => void saveJob()} disabled={!dirty || Boolean(busy)}>{busy === 'save-job' ? <LoaderCircle className="animate-spin" /> : <Check />}Save role details</Button></div>
            </TabsContent>

            <TabsContent value="match" className="career-tab-panel">
              <div className="career-section-heading"><div><p className="career-eyebrow">Match intelligence</p><h3>Read the fit before you tailor</h3></div><Button onClick={() => void ai('fit')} disabled={Boolean(busy)}>{busy === 'fit' ? <LoaderCircle className="animate-spin" /> : <Sparkles />}{busy === 'fit' ? 'Reviewing…' : fit ? 'Review again' : 'Review fit'}</Button></div>
              {fit ? <div className="career-fit">
                <div className="career-fit-summary"><div className="career-score"><strong>{fit.score}</strong><span>/100</span></div><div><p className="career-eyebrow">Role match</p><h4>{fit.score >= 85 ? 'Strong contender' : fit.score >= 70 ? 'Promising fit' : fit.score >= 50 ? 'Mixed fit' : 'Lower match'}</h4><p>{fit.summary}</p>{fit.resume_pages && <p className="career-length"><strong>Recommended résumé: {fit.resume_pages === 1 ? 'one page' : 'two pages'}.</strong> {fit.length_reason} Tailor résumé will follow this length.</p>}</div></div>
                <div className="career-score-track" aria-label={`Match score ${fit.score} out of 100`}><span style={{ width: `${Math.max(0, Math.min(100, fit.score))}%` }} /></div>
                <div className="career-fit-grid">
                  <section className="career-fit-card strengths"><Check /><h4>Your advantages</h4><ul>{fit.strengths.map(item => <li key={item}>{item}</li>)}</ul></section>
                  <section className="career-fit-card gaps"><CircleAlert /><h4>Gaps to address</h4><ul>{fit.gaps.map(item => <li key={item}>{item}</li>)}</ul></section>
                  <section className="career-fit-card emphasize"><ArrowUpRight /><h4>What to emphasize</h4><ul>{fit.emphasize.map(item => <li key={item}>{item}</li>)}</ul></section>
                </div>
                <p className="career-note">This score is a review aid, not a prediction. Use the evidence and gaps to make your own decision.</p>
              </div> : <div className="career-empty career-empty-large"><Target /><h3>Start with an honest match review</h3><p>See your clearest strengths, missing requirements, and the experience worth bringing forward.</p><Button onClick={() => void ai('fit')} disabled={Boolean(busy)}><Sparkles />Review fit</Button></div>}
            </TabsContent>

            <TabsContent value="materials" className="career-tab-panel">
              <div className="career-section-heading"><div><p className="career-eyebrow">Dossier studio</p><h3>Tailor, review, and export</h3></div><p>Preview the formatted document or switch to Edit. Downloads are real, paginated PDFs.</p></div>
              <div className="career-generate-actions"><Button onClick={() => void ai('resume')} disabled={Boolean(busy)}>{busy === 'resume' ? <LoaderCircle className="animate-spin" /> : <FileText />}{busy === 'resume' ? 'Tailoring…' : 'Tailor résumé'}</Button><Button variant="outline" onClick={() => void ai('pitch')} disabled={Boolean(busy)}>{busy === 'pitch' ? <LoaderCircle className="animate-spin" /> : <Sparkles />}{busy === 'pitch' ? 'Drafting…' : 'Draft pitch'}</Button></div>
              {warn.length > 0 && <div className="career-warning" role="alert"><CircleAlert /><div><strong>Check these details before using the draft</strong><p>These numbers are not in your verified record: {warn.join(', ')}</p></div></div>}
              <p className="career-note"><Sparkles />AI runs only when you press a button. Drafts use your verified résumé facts; nothing is sent anywhere.</p>
              <div className="career-materials-list">
                {jobMaterials.map(material => <CareerMaterialCard key={material.id} material={material} company={job.company || 'Application'} busy={Boolean(busy)} onChange={content => setMaterials(items => items.map(item => item.id === material.id ? { ...item, content } : item))} onSave={() => saveMaterial(material)} onCopy={() => copyMaterial(material)} onDownload={() => downloadMaterial(material)} onDelete={() => setDeleteTarget({ kind: 'material', id: material.id, label: `${material.kind === 'resume' ? 'résumé' : 'pitch'} for ${job.company}` })} />)}
                {!jobMaterials.length && <div className="career-empty career-empty-large"><FileText /><h3>No application drafts yet</h3><p>Create a tailored résumé or pitch, then review every word before exporting.</p></div>}
              </div>
            </TabsContent>
          </Tabs>
        </section> : <section className="career-placeholder"><BriefcaseBusiness /><p className="career-eyebrow">Your application workspace</p><h2>Choose an opportunity</h2><p>Open a role to review its details, match, and application materials.</p></section>}
      </div>
      </div>
    </div>

    <AlertDialog open={Boolean(deleteTarget)} onOpenChange={open => { if (!open && !busy) setDeleteTarget(null); }}>
      <AlertDialogContent className="career-dialog">
        <AlertDialogHeader><AlertDialogTitle>Delete {deleteTarget?.kind === 'job' ? 'this opportunity?' : 'this draft?'}</AlertDialogTitle><AlertDialogDescription>{deleteTarget?.kind === 'job' ? `This removes ${deleteTarget.label} and all of its drafts. This cannot be undone.` : `This removes the ${deleteTarget?.label ?? 'selected draft'}. This cannot be undone.`}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel disabled={Boolean(busy)}>Keep it</AlertDialogCancel><AlertDialogAction className="career-confirm-delete" onClick={event => { event.preventDefault(); void confirmDelete(); }} disabled={Boolean(busy)}>{busy.startsWith('delete:') ? <LoaderCircle className="animate-spin" /> : <Trash2 />}Delete</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </main>;
}
