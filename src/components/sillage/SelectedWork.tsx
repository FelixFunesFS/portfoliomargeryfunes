import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PwaProject as Project } from './pwaProjects';
import { translator } from './localization';
import { portfolioWork, type PortfolioLanguage } from './portfolioRoutes';

function Summary({ project, index, language }: { project: Project; index: number; language: PortfolioLanguage }) {
  const t = translator(language);
  const to = portfolioWork(language, project.id);
  return (
    <div className="sil-work-copy">
      <p className="sil-label">0{index + 1} / {project.title} — {project.context}</p>
      <h3 id={`sil-work-title-${project.id}`}><Link to={to}>{project.resultTitle}</Link></h3>
      <dl className="sil-project-facts">
        <div><dt className="sil-label">{t('The problem')}</dt><dd>{project.problemShort}</dd></div>
        <div><dt className="sil-label">{t('What I decided')}</dt><dd>{project.decisions[0].choice}.</dd></div>
      </dl>
      <div className="sil-project-actions">
        <Link to={to} className="sil-text-link">{t('Decisions, edge cases, user journey ')}<ArrowRight aria-hidden="true" size={18} /></Link>
        <a href={project.signInUrl} target="_blank" rel="noopener noreferrer" className="sil-text-link">{t('Open sign-in page ')}<ArrowUpRight aria-hidden="true" size={18} /></a>
      </div>
    </div>
  );
}

function Shot({ project, eager = false }: { project: Project; eager?: boolean }) {
  const screen = project.screens[0];
  return <div className="sil-project-image sil-work-shot"><img src={screen.src} alt={screen.alt} loading={eager ? 'eager' : 'lazy'} /></div>;
}

/** Editorial project stories with a non-filtering index for direct navigation and scroll-spy feedback. */
export default function SelectedWork({ projects, language }: { projects: Project[]; language: PortfolioLanguage }) {
  const t = translator(language);
  const [active, setActive] = useState(projects[0]?.id ?? '');
  const [stuck, setStuck] = useState(false);
  const stripRef = useRef<HTMLElement>(null);
  const lockUntil = useRef(0);
  const fullHeight = useRef(0);

  // Compacting the stuck strip must not shift the rows below, so the lost height is returned as margin.
  useLayoutEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    if (!stuck) { strip.style.marginBottom = ''; fullHeight.current = strip.offsetHeight; return; }
    strip.style.marginBottom = `${Math.max(0, fullHeight.current - strip.offsetHeight)}px`;
  }, [stuck]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const navigationHeight = document.querySelector('.sil-navigation')?.getBoundingClientRect().height ?? 60;
      const strip = stripRef.current;
      strip?.parentElement?.style.setProperty('--sil-nav-h', `${navigationHeight}px`);
      const stripTop = strip?.getBoundingClientRect().top ?? Infinity;
      const blockTop = strip?.parentElement?.getBoundingClientRect().top ?? Infinity;
      setStuck(stripTop <= navigationHeight + 1 && blockTop < navigationHeight - 1);
      if (performance.now() < lockUntil.current) return;
      const threshold = navigationHeight + window.innerHeight * 0.3;
      let current = projects[0]?.id ?? '';
      for (const project of projects) {
        const row = document.getElementById(`sil-work-${project.id}`);
        if (row && row.getBoundingClientRect().top <= threshold) current = project.id;
        else if (row) break;
      }
      setActive((previous) => previous === current ? previous : current);
    };
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [projects]);

  return (
    <div className="sil-work-block">
      <nav ref={stripRef} data-stuck={stuck || undefined} className="sil-work-shortcuts" aria-label={t('Jump to a project')}>
        {projects.map((project, index) => (
          <Button asChild variant="ghost" key={project.id} className="sil-control sil-work-shortcut">
            <a href={`#sil-work-${project.id}`} aria-current={active === project.id ? 'location' : undefined} onClick={() => { lockUntil.current = performance.now() + 1400; setActive(project.id); }}>
              <span className="sil-work-shortcut-heading"><span className="sil-label">0{index + 1}</span><span>{t(project.shortcut.domain)}</span></span>
              <span className="sil-work-shortcut-detail">{t(project.shortcut.detail)}</span>
            </a>
          </Button>
        ))}
      </nav>
      <div className="sil-work-stage">
        <div className="sil-work-list">
          {projects.map((project, index) => (
            <article className="sil-work-row" id={`sil-work-${project.id}`} aria-labelledby={`sil-work-title-${project.id}`} tabIndex={-1} key={project.id} style={{ ['--i' as string]: index }}>
              <Shot project={project} eager />
              <Summary project={project} index={index} language={language} />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
