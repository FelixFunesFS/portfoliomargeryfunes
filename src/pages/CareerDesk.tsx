import { useEffect, useState } from 'react';
import { FunctionsHttpError, type User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import PortalAuth from '@/components/mkq-portal/PortalAuth';
import { resumeData } from '@/components/sillage/resumeData';
import '@/components/sillage/mkq.css';
import '@/components/mkq-portal/portal.css';
import '@/components/career/career.css';
type Job = Database['public']['Tables']['career_jobs']['Row'];
type Material = Database['public']['Tables']['career_materials']['Row'];
type Fit = { score: number; summary: string; strengths: string[]; gaps: string[]; emphasize: string[] };
const STAGES = ['saved', 'applied', 'contacted', 'interview', 'offer', 'closed'] as const;
const record = JSON.stringify(resumeData('en'));
async function call(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('career-desk', { body: { ...body, record } });
  if (error) { let t = error.message; if (error instanceof FunctionsHttpError) { try { t = JSON.parse(await error.context.text()).error ?? t; } catch { /* keep */ } } throw new Error(typeof t === 'string' ? t : 'Request failed.'); }
  return data;
}
function printPdf(title: string, markdown: string) {
  const w = window.open('', '_blank'); if (!w) return;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = esc(markdown).split('\n').map(l => l.startsWith('### ') ? `<h3>${l.slice(4)}</h3>` : l.startsWith('## ') ? `<h2>${l.slice(3)}</h2>` : l.startsWith('# ') ? `<h1>${l.slice(2)}</h1>` : l.startsWith('- ') ? `<li>${l.slice(2)}</li>` : l.trim() ? `<p>${l}</p>` : '').join('').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  w.document.write(`<title>${esc(title)}</title><style>body{font:11pt/1.45 Georgia,serif;max-width:7in;margin:.6in auto;color:#222}h1{font-size:20pt;margin:0}h2{font-size:12pt;text-transform:uppercase;letter-spacing:.06em;border-bottom:1px solid #999;margin-top:18px}li{margin:2px 0 2px 18px}</style>${html}`);
  w.document.close(); w.focus(); w.print();
}
export default function CareerDesk() {
  const [user, setUser] = useState<User | null>(null), [allowed, setAllowed] = useState(false), [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]), [materials, setMaterials] = useState<Material[]>([]), [openId, setOpenId] = useState<string>();
  const [busy, setBusy] = useState(''), [message, setMessage] = useState(''), [warn, setWarn] = useState<string[]>([]);
  useEffect(() => { const hydrate = async () => { const { data: { user: u } } = await supabase.auth.getUser(); setUser(u); if (u) { const { data } = await supabase.rpc('claim_mkq_owner'); setAllowed(data === true); } setLoading(false); }; const { data: { subscription } } = supabase.auth.onAuthStateChange(() => setTimeout(hydrate, 0)); void hydrate(); return () => subscription.unsubscribe(); }, []);
  async function load() { const [j, m] = await Promise.all([supabase.from('career_jobs').select('*').order('created_at', { ascending: false }), supabase.from('career_materials').select('*').order('created_at', { ascending: false })]); setJobs(j.data ?? []); setMaterials(m.data ?? []); }
  useEffect(() => { if (allowed) void load(); }, [allowed]);
  const job = jobs.find(j => j.id === openId);
  async function patch(id: string, values: Partial<Job>) { setJobs(js => js.map(j => j.id === id ? { ...j, ...values } : j)); const { error } = await supabase.from('career_jobs').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id); if (error) setMessage(error.message); }
  async function addJob() { if (!user) return; const { data, error } = await supabase.from('career_jobs').insert({ user_id: user.id, title: 'New role' }).select().single(); if (error) return setMessage(error.message); setJobs(js => [data, ...js]); setOpenId(data.id); }
  async function removeJob(id: string) { if (!confirm('Delete this job and its drafts?')) return; await supabase.from('career_jobs').delete().eq('id', id); setOpenId(undefined); await load(); }
  async function ai(action: 'fit' | 'resume' | 'pitch') { if (!job || busy) return; setBusy(action); setMessage(''); setWarn([]); try { const r = await call({ action, job_id: job.id, request_id: crypto.randomUUID() }); if (r.fit) patch(job.id, { fit: r.fit }); if (r.material) { setMaterials(m => [r.material, ...m]); setWarn(r.unverified ?? []); } } catch (e) { setMessage(e instanceof Error ? e.message : 'Failed.'); } finally { setBusy(''); } }
  async function saveMaterial(m: Material) { const { error } = await supabase.from('career_materials').update({ content: m.content }).eq('id', m.id); setMessage(error ? error.message : 'Saved.'); }
  if (loading) return <main className="mkq-page portal-page"><p className="portal-message">Loading…</p></main>;
  if (!user) return <main className="mkq-page portal-page"><PortalAuth /></main>;
  if (!allowed) return <main className="mkq-page portal-page"><p className="portal-message">This account is not authorized.</p></main>;
  const fit = job?.fit as Fit | null | undefined;
  return <main className="mkq-page portal-page career-desk">
    <header className="career-head"><div><p className="mkq-label">Private</p><h1>Career desk</h1></div><Button onClick={addJob}>Add job</Button></header>
    {message && <p className="portal-message" role="status">{message}</p>}
    <div className="career-board">{STAGES.map(s => <section key={s} className="career-col"><h2>{s} <span>{jobs.filter(j => j.stage === s).length}</span></h2>
      {jobs.filter(j => j.stage === s).map(j => <button key={j.id} className={`career-card${j.id === openId ? ' is-open' : ''}`} onClick={() => setOpenId(j.id)}><strong>{j.title || 'Untitled'}</strong><span>{j.company}</span>{j.fit && <em>Fit {(j.fit as Fit).score}</em>}{j.follow_up_on && <small>Follow up {j.follow_up_on}</small>}</button>)}
    </section>)}</div>
    {job && <section className="career-detail">
      <div className="career-fields">
        <label>Role<input value={job.title} onChange={e => patch(job.id, { title: e.target.value })} /></label>
        <label>Company<input value={job.company} onChange={e => patch(job.id, { company: e.target.value })} /></label>
        <label>Posting link<input value={job.url} onChange={e => patch(job.id, { url: e.target.value })} /></label>
        <label>Stage<select value={job.stage} onChange={e => patch(job.id, { stage: e.target.value })}>{STAGES.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Follow up on<input type="date" value={job.follow_up_on ?? ''} onChange={e => patch(job.id, { follow_up_on: e.target.value || null })} /></label>
      </div>
      <label className="career-wide">Job posting (paste full text)<textarea rows={8} value={job.posting} onChange={e => patch(job.id, { posting: e.target.value })} /></label>
      <label className="career-wide">Notes, contacts, who you sent what<textarea rows={3} value={job.notes} onChange={e => patch(job.id, { notes: e.target.value })} /></label>
      <div className="career-actions">
        <Button onClick={() => ai('fit')} disabled={!!busy}>{busy === 'fit' ? 'Reviewing…' : 'Review fit'}</Button>
        <Button onClick={() => ai('resume')} disabled={!!busy}>{busy === 'resume' ? 'Tailoring…' : 'Tailor résumé'}</Button>
        <Button onClick={() => ai('pitch')} disabled={!!busy}>{busy === 'pitch' ? 'Drafting…' : 'Draft pitch'}</Button>
        {job.url && <Button variant="outline" asChild><a href={job.url} target="_blank" rel="noreferrer">Open posting to apply</a></Button>}
        <Button variant="ghost" onClick={() => removeJob(job.id)}>Delete job</Button>
      </div>
      <p className="career-note">AI runs only when you press a button. Drafts use your verified résumé facts; nothing is sent anywhere.</p>
      {fit && <div className="career-fit"><h3>Fit {fit.score}/100</h3><p>{fit.summary}</p><div><h4>Strengths</h4><ul>{fit.strengths.map(x => <li key={x}>{x}</li>)}</ul></div><div><h4>Gaps</h4><ul>{fit.gaps.map(x => <li key={x}>{x}</li>)}</ul></div><div><h4>Emphasize</h4><ul>{fit.emphasize.map(x => <li key={x}>{x}</li>)}</ul></div></div>}
      {warn.length > 0 && <p className="portal-message">Check these numbers before using — they aren't in your verified record: {warn.join(', ')}</p>}
      {materials.filter(m => m.job_id === job.id).map(m => <article key={m.id} className="career-material">
        <header><h3>{m.kind === 'resume' ? 'Résumé' : 'Pitch'} · {new Date(m.created_at).toLocaleDateString()}</h3><div>
          <Button size="sm" variant="outline" onClick={() => saveMaterial(m)}>Save edits</Button>
          <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(m.content).then(() => setMessage('Copied.'))}>Copy</Button>
          <Button size="sm" onClick={() => printPdf(`Margery Funes ${m.kind} – ${job.company}`, m.content)}>Download PDF</Button>
          <Button size="sm" variant="ghost" onClick={async () => { await supabase.from('career_materials').delete().eq('id', m.id); setMaterials(ms => ms.filter(x => x.id !== m.id)); }}>Delete</Button></div></header>
        <textarea rows={14} value={m.content} onChange={e => setMaterials(ms => ms.map(x => x.id === m.id ? { ...x, content: e.target.value } : x))} />
      </article>)}
    </section>}
  </main>;
}
