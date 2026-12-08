import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PwaProject as Project } from './pwaProjects';
import { translator } from './localization';
import { portfolioWork, type PortfolioLanguage } from './portfolioRoutes';

function Summary({ project, index, language }: { project: Project; index: number; language: PortfolioLanguage }) {
  const t = translator(language);
  const to = portfolioWork(language, project.id);
  return (
    <div className="sil-work-copy">
      <p className="sil-label sil-work-desktop-context">0{index + 1} / {project.title} — {project.context}</p>
      <p className="sil-label sil-work-mobile-domain">{t(project.shortcut.domain)}</p>
      <h3 id={`sil-work-title-${project.id}`}><Link to={to}>{project.resultTitle}</Link></h3>
      <p className="sil-work-impact">{project.problemShort} {project.decisions[0].choice}.</p>
      <dl className="sil-project-facts">
        <div><dt className="sil-label">{t('The problem')}</dt><dd>{project.problemShort}</dd></div>
        <div><dt className="sil-label">{t('What I decided')}</dt><dd>{project.decisions[0].choice}.</dd></div>
      </dl>
      <div className="sil-project-actions">
        <Link to={to} className="sil-text-link"><span className="sil-work-desktop-link">{t('Decisions, edge cases, user journey ')}</span><span className="sil-work-mobile-link">{t('View case study')}</span><ArrowRight aria-hidden="true" size={18} /></Link>
      </div>
    </div>
  );
}

function Shot({ project, eager = false }: { project: Project; eager?: boolean }) {
  const screen = project.screens[0];
  return <div className="sil-project-image sil-work-shot"><img src={screen.src} alt={screen.alt} loading={eager ? 'eager' : 'lazy'} /></div>;
}

/** One project at a time: tabs (or arrow keys / swipe) glide between stories to keep the page short. */
export default function SelectedWork({ projects, language }: { projects: Project[]; language: PortfolioLanguage }) {
  const t = translator(language);
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const shortcutRail = useRef<HTMLDivElement>(null);
  const go = (next: number, focus = false) => {
    const i = (next + projects.length) % projects.length;
    setIndex(i);
    const tab = tabs.current[i];
    const rail = shortcutRail.current;
    if (focus) tab?.focus();
    if (rail && tab && rail.scrollWidth > rail.clientWidth) {
      rail.scrollTo({
        left: Math.max(0, tab.offsetLeft - (rail.clientWidth - tab.clientWidth) / 2),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
  };
  const project = projects[index];
  if (!project) return null;
  return (
    <div className="sil-work-block">
      <div className="sil-work-shortcuts" ref={shortcutRail} role="tablist" aria-label={t('Jump to a project')} onKeyDown={(e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, true); }
      }}>
        {projects.map((item, i) => (
          <Button variant="ghost" key={item.id} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`sil-work-tab-${item.id}`} aria-controls="sil-work-panel" aria-selected={i === index} tabIndex={i === index ? 0 : -1} className="sil-control sil-work-shortcut" onClick={() => go(i)}>
            <span className="sil-work-shortcut-heading"><span className="sil-label">0{i + 1}</span><span className="sil-work-domain">{t(item.shortcut.domain)}</span></span>
            <span className="sil-work-shortcut-detail">{t(item.shortcut.detail)}</span>
          </Button>
        ))}
      </div>
      <div className="sil-work-stage" onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      }}>
        <div className="sil-work-mobile-header" role="group" aria-label={t('Jump to a project')} onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
        }}>
          <div className="sil-work-mobile-identity" aria-live="polite" aria-atomic="true">
            <span className="sil-label">0{index + 1} / 0{projects.length}</span>
            <span id="sil-work-mobile-title">{project.title}</span>
          </div>
          <div className="sil-work-mobile-arrows">
            <Button variant="ghost" size="icon" className="sil-control" aria-label={t('Previous project')} onClick={() => go(index - 1)}><ArrowLeft aria-hidden="true" size={18} /></Button>
            <Button variant="ghost" size="icon" className="sil-control" aria-label={t('Next project')} onClick={() => go(index + 1)}><ArrowRight aria-hidden="true" size={18} /></Button>
          </div>
        </div>
        <div className="sil-work-list">
          <article className="sil-work-row sil-work-glide" id="sil-work-panel" role="tabpanel" aria-labelledby={`sil-work-tab-${project.id} sil-work-mobile-title`} key={project.id}>
            <Shot project={project} eager />
            <Summary project={project} index={index} language={language} />
          </article>
        </div>
        <div className="sil-work-pager">
          <Button variant="ghost" size="icon" className="sil-control" aria-label={t('Previous project')} onClick={() => go(index - 1)}><ArrowLeft aria-hidden="true" size={18} /></Button>
          <span className="sil-label" aria-live="polite">0{index + 1} / 0{projects.length}</span>
          <Button variant="ghost" size="icon" className="sil-control" aria-label={t('Next project')} onClick={() => go(index + 1)}><ArrowRight aria-hidden="true" size={18} /></Button>
        </div>
      </div>
    </div>
  );
}
