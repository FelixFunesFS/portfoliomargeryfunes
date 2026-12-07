import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PwaProject from './PwaProject';
import type { PwaProject as Project } from './pwaProjects';
import { translator } from './localization';
import { portfolioWork, type PortfolioLanguage } from './portfolioRoutes';

/** Temporary layout preview for Selected Work: compare grid, editorial rows, flagship + 3, and split index. */
type Layout = 'grid' | 'editorial' | 'flagship' | 'split';
const layouts: { id: Layout; en: string; es: string }[] = [
  { id: 'grid', en: 'Current grid', es: 'Cuadrícula actual' },
  { id: 'editorial', en: '1 · Editorial rows', es: '1 · Filas editoriales' },
  { id: 'flagship', en: '2 · Flagship + 3', es: '2 · Destacado + 3' },
  { id: 'split', en: '3 · Split index', es: '3 · Índice dividido' },
];

function Summary({ project, index, language, compact = false }: { project: Project; index: number; language: PortfolioLanguage; compact?: boolean }) {
  const t = translator(language);
  const to = portfolioWork(language, project.id);
  return (
    <div className="sil-wl-copy">
      <p className="sil-label">0{index + 1} / {project.title} — {project.context}</p>
      <h3><Link to={to}>{project.resultTitle}</Link></h3>
      {!compact && <dl className="sil-project-facts sil-wl-facts">
        <div><dt className="sil-label">{t('The problem')}</dt><dd>{project.problemShort}</dd></div>
        <div><dt className="sil-label">{t('What I decided')}</dt><dd>{project.decisions[0].choice}.</dd></div>
      </dl>}
      <div className="sil-project-actions">
        <Link to={to} className="sil-text-link">{t('Decisions, edge cases, user journey ')}<ArrowRight aria-hidden="true" size={18} /></Link>
        {!compact && <a href={project.signInUrl} target="_blank" rel="noopener noreferrer" className="sil-text-link">{t('Open sign-in page ')}<ArrowUpRight aria-hidden="true" size={18} /></a>}
      </div>
    </div>
  );
}

function Shot({ project, eager = false }: { project: Project; eager?: boolean }) {
  const s = project.screens[0];
  return <div className="sil-project-image sil-wl-shot"><img src={s.src} alt={s.alt} loading={eager ? 'eager' : 'lazy'} /></div>;
}

export default function WorkLayouts({ projects, language }: { projects: Project[]; language: PortfolioLanguage }) {
  const [layout, setLayout] = useState<Layout>('editorial');
  const [active, setActive] = useState(0);
  const current = projects[active] ?? projects[0];
  return (
    <>
      <div className="sil-filters sil-wl-toggle" role="group" aria-label={language === 'es' ? 'Vista previa de diseño' : 'Layout preview'}>
        {layouts.map((l) => <Button key={l.id} variant="ghost" className="sil-filter sil-control" aria-pressed={layout === l.id} onClick={() => setLayout(l.id)}>{language === 'es' ? l.es : l.en}</Button>)}
      </div>
      <div className="sil-wl-stage" key={layout} data-layout={layout}>
        {layout === 'grid' && <div className="sil-project-grid">{projects.map((p, i) => <PwaProject language={language} project={p} index={i} key={p.id} />)}</div>}
        {layout === 'editorial' && <div className="sil-wl-editorial">{projects.map((p, i) => (
          <article className="sil-wl-row" key={p.id} style={{ ['--i' as string]: i }}><Shot project={p} /><Summary project={p} index={i} language={language} /></article>
        ))}</div>}
        {layout === 'flagship' && projects[0] && <div className="sil-wl-flagship">
          <article className="sil-wl-hero"><Shot project={projects[0]} eager /><Summary project={projects[0]} index={0} language={language} /></article>
          <div className="sil-wl-trio">{projects.slice(1).map((p, i) => <article key={p.id} style={{ ['--i' as string]: i + 1 }}><Shot project={p} /><Summary project={p} index={i + 1} language={language} compact /></article>)}</div>
        </div>}
        {layout === 'split' && current && <div className="sil-wl-split">
          <ol className="sil-wl-index">{projects.map((p, i) => (
            <li key={p.id}><button type="button" aria-pressed={i === active} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
              <span className="sil-label">0{i + 1}</span><span className="sil-wl-index-title">{p.title}</span><span className="sil-label">{p.context}</span>
            </button></li>
          ))}</ol>
          <div className="sil-wl-media" key={current.id}><Shot project={current} /><Summary project={current} index={active} language={language} /></div>
        </div>}
      </div>
    </>
  );
}
