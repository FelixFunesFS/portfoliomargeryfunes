import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import type { MobilePreview } from './mobilePreview';
import type { PwaProject } from './pwaProjects';
import { translator } from './localization';
import { consultingPath, portfolioWork, resumeRoute, type PortfolioLanguage } from './portfolioRoutes';

const fieldStory = 'I spend time on the ground seeing where schedules slip, where handoffs break down, where data gets lost, and where workarounds start. Then I map the edge cases and build focused, resilient tools that reduce manual errors and give teams their time back.';

export function Wordmark() {
  return <span className="sil-wordmark" aria-hidden="true">{'MARGERY FUNES'.split('').map((letter, index) => <span className={letter === ' ' ? 'sil-glyph sil-space' : 'sil-glyph'} key={index}><span className="sil-ink" data-glyph={letter}>{letter === ' ' ? '\u00a0' : letter}</span></span>)}</span>;
}

function jumpToSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const section = document.getElementById(id);
  if (!section || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  // Native smooth scrolling can be interrupted as lazy images refresh scroll scenes.
  section.scrollIntoView({ behavior: 'instant', block: 'start' });
  window.history.replaceState(window.history.state, '', `#${id}`);
}

/** Mobile-only alternatives reuse the same translated facts and real screens as the main portfolio. */
export default function MobileDirections({ variant, language, featured, projects = [] }: { variant: MobilePreview; language: PortfolioLanguage; featured?: PwaProject; projects?: PwaProject[] }) {
  const t = translator(language);
  if (variant === 'editorial' || variant === 'visual') return null;
  const es = language === 'es';
  return <section className="sil-mobile-direction" aria-labelledby="sil-direction-name">
    {variant === 'bespoke' ? <h1 id="sil-direction-name" className="sil-name sil-direction-wordmark"><span className="sr-only">Margery Funes</span><Wordmark /></h1> : <h1 id="sil-direction-name">Margery Funes</h1>}
    <p className="sil-direction-discipline">{t('UX research + design + engineering').split(' + ').join(' · ')}</p>
    {variant === 'bespoke' && <p className="sil-direction-offering sil-label">{es ? 'Operaciones de campo · Aplicaciones en la nube · Herramientas internas' : 'Field operations · Cloud applications · Internal tools'}</p>}
    <h2>{t('Tools teams run their day on.')}</h2>
    {variant === 'bespoke' && projects.length > 0 && <div className="sil-screen-stack" aria-label={es ? 'Pantallas de proyectos' : 'Project screens'}>
      {projects.slice(0, 4).map((project, index) => <Link key={project.id} to={portfolioWork(language, project.id)} className="sil-screen-card" style={{ ['--i' as string]: index }} aria-label={es ? `Ver ${project.title}` : `View ${project.title}`}>
        <img src={project.screens[0].src} alt={project.screens[0].alt} loading={index ? 'lazy' : undefined} />
      </Link>)}
    </div>}
    {variant === 'artifact' && featured && <figure className="sil-direction-artifact">
      <Link to={portfolioWork(language, featured.id)} aria-label={es ? `Ver ${featured.title}` : `View ${featured.title}`}>
        <img src={featured.screens[0].src} alt={featured.screens[0].alt} fetchPriority="high" />
      </Link>
      <figcaption><span>{featured.title}</span><span>{featured.resultTitle}</span></figcaption>
    </figure>}
    <p className="sil-direction-story">{variant === 'recruiter' ? t('Carrying projects from discovery to release, or embedding within a team to bring clarity to decisions, handoffs, and edge cases.') : t(fieldStory)}</p>
    {variant === 'tracks' ? <nav className="sil-direction-tracks" aria-label={es ? 'Explorar mi trabajo' : 'Explore my work'}>
      <Button asChild variant="ghost" className="sil-control"><a href="#sil-work" onClick={(event) => jumpToSection(event, 'sil-work')}><span><small>01</small>{es ? 'Aplicaciones e investigación UX' : 'Cloud apps & UX research'}</span><ArrowDown size={20} aria-hidden="true" /></a></Button>
      <Button asChild variant="ghost" className="sil-control"><a href="#sil-corporate" onClick={(event) => jumpToSection(event, 'sil-corporate')}><span><small>02</small>{es ? 'Defensa y sistemas empresariales' : 'Defense & enterprise systems'}</span><ArrowDown size={20} aria-hidden="true" /></a></Button>
      <Button asChild variant="ghost" className="sil-control"><Link to={consultingPath(language)}><span><small>03</small>{es ? 'MKQ · Servicios y capacidades' : 'MKQ · Services & capabilities'}</span><ArrowUpRight size={20} aria-hidden="true" /></Link></Button>
    </nav> : <div className="sil-direction-actions">
      <Button asChild variant="ghost" className="sil-control"><a href="#sil-work" onClick={(event) => jumpToSection(event, 'sil-work')}>{t('See the work ')}<ArrowDown size={18} aria-hidden="true" /></a></Button>
      {variant === 'recruiter' && <Button asChild variant="ghost" className="sil-control"><Link to={resumeRoute(language)}>{es ? 'Currículum' : 'Résumé'}<ArrowUpRight size={18} aria-hidden="true" /></Link></Button>}
    </div>}
  </section>;
}

export function MobileProjectDeck({ projects, language }: { projects: PwaProject[]; language: PortfolioLanguage }) {
  const es = language === 'es';
  return <div className="sil-mobile-deck" role="region" aria-label={es ? 'Proyectos seleccionados' : 'Selected projects'} tabIndex={0}>
    {projects.map((project, index) => <article key={project.id} className="sil-deck-item">
      <Link to={portfolioWork(language, project.id)} className="sil-deck-image" aria-label={es ? `Ver ${project.title}` : `View ${project.title}`}>
        <img src={project.screens[0].src} alt={project.screens[0].alt} loading="lazy" />
      </Link>
      <p className="sil-label">0{index + 1} / {project.title}</p>
      <h3>{project.resultTitle}</h3>
      <p>{project.problemShort}</p>
      <p className="sil-deck-decision">{project.decisions[0].choice}.</p>
      <Button asChild variant="ghost" className="sil-control"><Link to={portfolioWork(language, project.id)}>{es ? 'Ver caso de estudio' : 'View case study'}<ArrowUpRight size={18} aria-hidden="true" /></Link></Button>
    </article>)}
  </div>;
}