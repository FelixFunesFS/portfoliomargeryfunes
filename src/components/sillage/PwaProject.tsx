import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PwaProject as Project } from './pwaProjects';

export default function PwaProject({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <article className="sil-project">
      <a href={project.url} target="_blank" rel="noopener noreferrer" className="sil-project-link" aria-label={`Visit ${project.title} (opens in a new tab)`}>
        <div className="sil-project-plate"><div className="sil-project-image"><img src={project.image} alt={project.alt} loading="lazy" /></div></div>
        <div className="sil-project-meta sil-label"><span>0{index + 1} / {project.context}</span><ArrowUpRight aria-hidden="true" size={20} /></div>
        <h3>{project.title}</h3>
      </a>
      <p className="sil-project-role">{project.study?.myRole.title ?? 'Product experience / UX + engineering'}</p>
      <p className="sil-project-note">{project.summary}</p>
      <Button variant="ghost" className="sil-evidence-toggle sil-control" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls={panelId} aria-label={`${open ? 'Hide' : 'Explore'} five highlights for ${project.title}`}>
        <span>{open ? 'Close project highlights' : 'Explore 5 project highlights'}</span>{open ? <Minus aria-hidden="true" size={20} /> : <Plus aria-hidden="true" size={20} />}
      </Button>
      <div id={panelId} hidden={!open} className="sil-evidence-panel">
        <p className="sil-project-problem">{project.problem}</p>
        <ol className="sil-highlight-list">{project.highlights.map((highlight, i) => <li key={highlight.title}>
          <div className="sil-highlight-heading"><span className="sil-label">0{i + 1}</span><h4>{highlight.title}</h4></div>
          <p><span className="sil-label">User value / </span>{highlight.userValue}</p>
          <p className="sil-engineering"><span className="sil-label">Engineering / </span>{highlight.engineering}</p>
        </li>)}</ol>
        <p className="sil-image-note">{project.imageNote}. Highlights reflect source-code review, not independently measured outcomes.</p>
        <div className="sil-project-actions"><a href={project.url} target="_blank" rel="noopener noreferrer" className="sil-text-link">Visit app <ArrowUpRight aria-hidden="true" size={18} /></a>{project.study && <Link to="/case-studies/soul-trains-eatery" className="sil-text-link">Research case study <ArrowUpRight aria-hidden="true" size={18} /></Link>}</div>
      </div>
    </article>
  );
}