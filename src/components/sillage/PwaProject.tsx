import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PwaProject as Project } from './pwaProjects';

/** Work card: result first, then the problem, the main decision, and where the project stands. */
export default function PwaProject({ project, index }: { project: Project; index: number }) {
  const screen = project.screens[0];
  const to = `/sillage-preview/work/${project.id}`;
  return (
    <article className="sil-project">
      <Link to={to} className="sil-project-link" aria-label={`${project.resultTitle}. Read the ${project.title} breakdown`}>
        <div className="sil-project-plate"><div className="sil-project-image"><img src={screen.src} alt={screen.alt} loading="lazy" /></div></div>
        <div className="sil-project-meta sil-label"><span>0{index + 1} / {project.title}</span><ArrowUpRight aria-hidden="true" size={20} /></div>
        <h3>{project.resultTitle}</h3>
      </Link>
      <p className="sil-project-role">{project.context}</p>
      <dl className="sil-project-facts">
        <div><dt className="sil-label">The problem</dt><dd>{project.problemShort}</dd></div>
        <div><dt className="sil-label">What I decided</dt><dd>{project.decisions[0].choice}.</dd></div>
        <div><dt className="sil-label">Where it stands</dt><dd>{project.status}</dd></div>
      </dl>
      <div className="sil-project-actions">
        <Link to={to} className="sil-text-link">Decisions, edge cases, user journey <ArrowRight aria-hidden="true" size={18} /></Link>
        <a href={project.url} target="_blank" rel="noopener noreferrer" className="sil-text-link" aria-label={`Visit ${project.title} (opens in a new tab)`}>Visit app <ArrowUpRight aria-hidden="true" size={18} /></a>
      </div>
    </article>
  );
}
