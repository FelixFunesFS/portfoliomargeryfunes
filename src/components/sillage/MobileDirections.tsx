import { ArrowDown } from 'lucide-react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import type { PwaProject } from './pwaProjects';
import { translator } from './localization';
import { portfolioWork, type PortfolioLanguage } from './portfolioRoutes';

const fieldStory = 'I spend time on the ground seeing where schedules slip, where handoffs break down, where data gets lost, and where workarounds start. Then I map the edge cases and build focused, resilient tools that reduce manual errors and give teams their time back.';

export function Wordmark() {
  return <span className="sil-wordmark" aria-hidden="true">{'MARGERY FUNES'.split('').map((letter, index) => <span className={letter === ' ' ? 'sil-glyph sil-space' : 'sil-glyph'} key={index}><span className="sil-ink" data-glyph={letter}>{letter === ' ' ? ' ' : letter}</span></span>)}</span>;
}

function jumpToWork(event: MouseEvent<HTMLAnchorElement>) {
  const section = document.getElementById('sil-work');
  if (!section || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  // Native smooth scrolling can be interrupted as lazy images refresh scroll scenes.
  section.scrollIntoView({ behavior: 'instant', block: 'start' });
  window.history.replaceState(window.history.state, '', '#sil-work');
}

/** The selected phone hero uses the same translated facts and real screens as the portfolio. */
export default function MobileDirections({ language, projects }: { language: PortfolioLanguage; projects: PwaProject[] }) {
  const t = translator(language);
  const es = language === 'es';
  return <section className="sil-mobile-direction" aria-labelledby="sil-direction-name">
    <h1 id="sil-direction-name" className="sil-name sil-direction-wordmark"><span className="sr-only">Margery Funes</span><Wordmark /></h1>
    <p className="sil-direction-offering sil-label">{es ? 'Operaciones de campo · Aplicaciones en la nube · Herramientas internas' : 'Field operations · Cloud applications · Internal tools'}</p>
    <h2>{t('Tools teams run their day on.')}</h2>
    {projects.length > 0 && <div className="sil-screen-stack" aria-label={es ? 'Pantallas de proyectos' : 'Project screens'}>
      {projects.slice(0, 4).map((project, index) => <Link key={project.id} to={portfolioWork(language, project.id)} className="sil-screen-card" style={{ ['--i' as string]: index }} aria-label={es ? `Ver ${project.title}` : `View ${project.title}`}>
        <img src={project.screens[0].src} alt={project.screens[0].alt} loading={index ? 'lazy' : undefined} />
      </Link>)}
    </div>}
    <p className="sil-direction-story">{t(fieldStory)}</p>
    <div className="sil-direction-actions">
      <Button asChild variant="ghost" className="sil-control"><a href="#sil-work" onClick={jumpToWork}>{t('See the work ')}<ArrowDown size={18} aria-hidden="true" /></a></Button>
    </div>
  </section>;
}
