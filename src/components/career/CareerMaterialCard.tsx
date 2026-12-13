import { useEffect, useState } from 'react';
import { Check, Copy, Download, Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CareerMarkdown from './CareerMarkdown';
import type { Database } from '@/integrations/supabase/types';

type Material = Database['public']['Tables']['career_materials']['Row'];

type Props = {
  material: Material;
  company: string;
  busy: boolean;
  onChange: (content: string) => void;
  onSave: () => Promise<boolean>;
  onCopy: () => Promise<void>;
  onDownload: () => Promise<void>;
  onDelete: () => void;
};

export default function CareerMaterialCard({ material, company, busy, onChange, onSave, onCopy, onDownload, onDelete }: Props) {
  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [dirty, setDirty] = useState(false);
  useEffect(() => { setMode('preview'); setDirty(false); }, [material.id]);
  const title = material.kind === 'resume' ? 'Résumé' : 'Pitch';
  const date = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(material.created_at));

  return <article className="career-material">
    <header className="career-material-head">
      <div>
        <p className="career-eyebrow">{company} · {date}</p>
        <h3>{title} {dirty && <span className="career-unsaved">Unsaved</span>}</h3>
      </div>
      <div className="career-material-view" aria-label={`${title} view`}>
        <Button type="button" size="sm" variant={mode === 'preview' ? 'secondary' : 'ghost'} onClick={() => setMode('preview')} aria-pressed={mode === 'preview'}><Eye />Preview</Button>
        <Button type="button" size="sm" variant={mode === 'edit' ? 'secondary' : 'ghost'} onClick={() => setMode('edit')} aria-pressed={mode === 'edit'}><Pencil />Edit</Button>
      </div>
    </header>
    <div className="career-material-actions">
      {mode === 'edit' && <Button size="sm" onClick={async () => { if (await onSave()) setDirty(false); }} disabled={busy || !dirty}><Check />{busy ? 'Saving…' : 'Save edits'}</Button>}
      <Button size="sm" variant="outline" onClick={() => void onCopy()} disabled={busy}><Copy />Copy text</Button>
      <Button size="sm" variant="outline" onClick={() => void onDownload()} disabled={busy}><Download />{busy ? 'Preparing…' : 'Download PDF'}</Button>
      <Button size="sm" variant="ghost" className="career-delete-button" onClick={onDelete} disabled={busy}><Trash2 />Delete</Button>
    </div>
    {mode === 'edit'
      ? <textarea className="career-editor" aria-label={`Edit ${title.toLowerCase()} for ${company}`} value={material.content} onChange={event => { onChange(event.target.value); setDirty(true); }} rows={22} spellCheck />
      : <div className="career-paper"><CareerMarkdown markdown={material.content} /></div>}
  </article>;
}
