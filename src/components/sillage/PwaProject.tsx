import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PwaProject as Project } from './pwaProjects';
import { translator } from './localization';
import { portfolioWork, type PortfolioLanguage } from './portfolioRoutes';

/** Work card: result first, then the problem, the main decision, and where the project stands. */
export default function PwaProject({ project, index, language = 'en' }: { project: Project; index: number; language?: PortfolioLanguage }) {
  const screen = project.screens[0];
  const to = portfolioWork(language, project.id);
  const t = translator(language);
  return (
    <article className="sil-project">
      <Link to={to} className="sil-project-link" aria-label={language === 'es' ? `${project.resultTitle}. Ver detalles de ${project.title}` : `${project.resultTitle}. Read the ${project.title} breakdown`}>
        <div className="sil-project-plate"><div className="sil-project-image"><img src={screen.src} alt={screen.alt} loading="lazy" /></div></div>
        <div className="sil-project-meta sil-label"><span>0{index + 1} / {project.title}</span><ArrowUpRight aria-hidden="true" size={20} /></div>
        <h3>{project.resultTitle}</h3>
      </Link>
      <p className="sil-project-role">{project.context}</p>
      <dl className="sil-project-facts">
        <div><dt className="sil-label">{t('The problem')}</dt><dd>{project.problemShort}</dd></div>
        <div><dt className="sil-label">{t('What I decided')}</dt><dd>{project.decisions[0].choice}.</dd></div>
        <div><dt className="sil-label">{t('Where it stands')}</dt><dd>{project.status}</dd></div>
      </dl>
      <div className="sil-project-actions">
        <Link to={to} className="sil-text-link">{t('Decisions, edge cases, user journey ')}<ArrowRight aria-hidden="true" size={18} /></Link>
        <a href={project.signInUrl} target="_blank" rel="noopener noreferrer" className="sil-text-link" aria-label={language === 'es' ? `Abrir el inicio de sesión de ${project.title} (se abre en otra pestaña)` : `Open the ${project.title} sign-in page (opens in a new tab)`}>{t('Open sign-in page ')}<ArrowUpRight aria-hidden="true" size={18} /></a>
      </div>
    </article>
  );
}
