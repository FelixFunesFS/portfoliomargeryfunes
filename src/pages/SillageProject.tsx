// Sillage design adaptation: Copyright (c) 2026 8B (https://8b.com).
// MIT notice is retained in src/components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import { localizedProjects, translator } from '@/components/sillage/localization';
import { portfolioHome, portfolioWork, type PortfolioTrack, type PortfolioLanguage } from '@/components/sillage/portfolioRoutes';
import { engineeringProjectIds } from '@/components/sillage/engineeringData';
import type { ProjectScreen } from '@/components/sillage/projectScreens';
import '@/components/sillage/sillage.css';

const number = (index: number) => String(index + 1).padStart(2, '0');

/** One real screen; opens full size in a new tab so small text stays readable. */
function Screen({ screen, lead = false, language = 'en' }: { screen: ProjectScreen; lead?: boolean; language?: PortfolioLanguage }) {
  // Lowercase attribute: React 18 does not recognize the camelCase fetchPriority prop.
  const loading = lead ? { fetchpriority: 'high' } : { loading: 'lazy' as const };
  return (
    <figure className="sil-detail-screen">
      <a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={language === 'es' ? `Abrir a tamaño completo: ${screen.alt} (se abre en otra pestaña)` : `Open full size: ${screen.alt} (opens in a new tab)`}><img src={screen.src} alt={screen.alt} {...loading} /></a>
      <figcaption>{screen.caption}{screen.sampleData && translator(language)(' Shown with sample data.')}</figcaption>
    </figure>
  );
}

/** Drill-down for one project: result, real screens, then decisions, edge cases, journey, and what was built. */
export default function SillageProject({ language = 'en', track = 'ux' }: { language?: PortfolioLanguage; track?: PortfolioTrack }) {
  const t = translator(language);
  const selectedProjects = localizedProjects(language).filter(project => track === 'ux' || engineeringProjectIds.some(id => id === project.id));
  const { projectId } = useParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useSillageMotion(rootRef, motionPaused, `${language}-${track}-${projectId}`);
  const index = selectedProjects.findIndex((item) => item.id === projectId);
  const project = selectedProjects[index];
  useEffect(() => {
    if (!project) return;
    const oldTitle = document.title;
    const oldLanguage = document.documentElement.lang;
    document.documentElement.lang = language;
    document.title = `${project.resultTitle} | ${project.title} | Margery Funes`;
    window.scrollTo(0, 0);
    return () => { document.title = oldTitle; document.documentElement.lang = oldLanguage; };
  }, [projectId, language, track]);
  if (!project) return <Navigate to={portfolioHome(language, track)} replace />;

  const total = selectedProjects.length;
  const previous = selectedProjects[(index - 1 + total) % total];
  const next = selectedProjects[(index + 1) % total];
  const [mainScreen, ...moreScreens] = project.screens;
  const usesSampleData = project.screens.some((screen) => screen.sampleData);

  return (
    <div lang={language} className="sillage-preview sil-detail" id="sil-top" ref={rootRef}>
      <a className="sil-skip" href="#sil-main">{t('Skip to content')}</a>
      <SillageNavigation subpage language={language} projectId={projectId} track={track} />
      <main id="sil-main">
        <header className="sil-detail-head">
          <div className="sil-detail-crumbs sil-label">
            <Link to={{ pathname: portfolioHome(language, track), hash: '#sil-work' }} className="sil-inline"><ArrowLeft aria-hidden="true" size={16} />{t(' All work')}</Link>
            <span>{number(index)} / {project.title} / {project.context}</span>
            <Button variant="ghost" size="icon" className="sil-control sil-motion-toggle" aria-label={motionPaused ? t('Resume animations') : t('Pause animations')} title={motionPaused ? t('Resume animations') : t('Pause animations')} aria-pressed={motionPaused} onClick={() => setMotionPaused((value) => !value)}>{motionPaused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}</Button>
          </div>
          <h1>{project.resultTitle}</h1>
          <dl className="sil-detail-facts">
            <div><dt className="sil-label">{t('My role')}</dt><dd>{project.role}</dd></div>
            <div><dt className="sil-label">{t('Where it stands')}</dt><dd>{project.status}</dd></div>
            <div><dt className="sil-label">{t('See it')}</dt><dd>
              <a href={project.signInUrl} target="_blank" rel="noopener noreferrer" className="sil-text-link" aria-label={language === 'es' ? `Abrir el inicio de sesión de ${project.title} (se abre en otra pestaña)` : `Open the ${project.title} sign-in page (opens in a new tab)`}>{project.site} <ArrowUpRight aria-hidden="true" size={18} /></a>
            </dd></div>
          </dl>
        </header>

        <div className="sil-detail-body">
          <div className="sil-detail-screens">
            <Screen screen={mainScreen} language={language} lead />
            {moreScreens.length > 0 && <div className="sil-detail-more">{moreScreens.map((screen) => <Screen screen={screen} language={language} key={screen.src} />)}</div>}
          </div>
          <div className="sil-detail-story">
            <div><h2 className="sil-kicker">{t('Where I came in')}</h2><p>{project.intro}</p></div>
            <div><h2 className="sil-kicker">{t('The problem that mattered most')}</h2><p>{project.problem}</p></div>
          </div>
        </div>

        <section className="sil-detail-tabs" aria-labelledby="sil-breakdown-title">
          <h2 id="sil-breakdown-title" className="sr-only">{t('Project breakdown')}</h2>
          <Tabs key={`${track}-${projectId}`} defaultValue={track === 'engineering' ? 'built' : 'decisions'}>
            <TabsList className="sil-tabs-list" aria-label={t('Project breakdown')}>
              <TabsTrigger value="decisions" className="sil-tab sil-control">{t('Decisions')}</TabsTrigger>
              <TabsTrigger value="edge-cases" className="sil-tab sil-control">{t('Edge cases')}</TabsTrigger>
              <TabsTrigger value="journey" className="sil-tab sil-control">{t('User journey')}</TabsTrigger>
              <TabsTrigger value="built" className="sil-tab sil-control">{t('What I built')}</TabsTrigger>
            </TabsList>

            <TabsContent value="decisions" className="sil-tab-panel">
              <p className="sil-tab-intro">{t('The calls that shaped the build, and what I passed on to make them.')}</p>
              <ol className="sil-decisions">{project.decisions.map((decision, i) => <li key={decision.choice}>
                <span className="sil-num" aria-hidden="true">{number(i)}</span>
                <div><p className="sil-label">{t('I chose to')}</p><h3>{decision.choice}</h3></div>
                <div><p className="sil-label">{t('Over')}</p><p>{decision.over}</p></div>
                <div><p className="sil-label">{t('Because')}</p><p>{decision.why}</p></div>
              </li>)}</ol>
            </TabsContent>

            <TabsContent value="edge-cases" className="sil-tab-panel">
              <p className="sil-tab-intro">{t('What happens on a bad day, and what the app does about it.')}</p>
              <ol className="sil-edges">{project.edgeCases.map((edge, i) => <li key={edge.situation}>
                <span className="sil-num" aria-hidden="true">{number(i)}</span>
                <div><p className="sil-label">{t('What goes wrong')}</p><h3>{edge.situation}</h3></div>
                <div><p className="sil-label">{t('What the app does')}</p><p>{edge.response}</p></div>
              </li>)}</ol>
            </TabsContent>

            <TabsContent value="journey" className="sil-tab-panel">
              <p className="sil-tab-intro">{t('Who touches the work, in order, from first contact to done.')}</p>
              <ol className="sil-journey">{project.journey.map((step, i) => <li key={`${step.actor}-${step.step}`}>
                <span className="sil-num" aria-hidden="true">{number(i)}</span>
                <h3>{step.actor}</h3>
                <p>{step.step}</p>
              </li>)}</ol>
            </TabsContent>

            <TabsContent value="built" className="sil-tab-panel">
              <p className="sil-tab-intro">{project.summary}</p>
              <ol className="sil-highlight-list sil-built">{project.highlights.map((highlight, i) => <li key={highlight.title}>
                <div className="sil-highlight-heading"><span className="sil-label" aria-hidden="true">{number(i)}</span><h3>{highlight.title}</h3></div>
                <p><span className="sil-label">{t('For people / ')}</span>{highlight.userValue}</p>
                <p className="sil-engineering"><span className="sil-label">{t('Under the hood / ')}</span>{highlight.engineering}</p>
              </li>)}</ol>
            </TabsContent>
          </Tabs>
        </section>

        <p className="sil-detail-note">{t('These details come from the app’s own code. Where I do not have a measured number, I have not made one up.')}{usesSampleData && t(' Signed-in screens are shown with sample data, so no customer details appear.')}</p>

        <nav className="sil-pager" aria-label={t('More projects')}>
          <Link to={portfolioWork(language, previous.id, track)}><span className="sil-label"><ArrowLeft aria-hidden="true" size={16} /> {t('Previous / ')}{previous.title}</span><strong>{previous.resultTitle}</strong></Link>
          <Link to={portfolioWork(language, next.id, track)}><span className="sil-label">{t('Next / ')}{next.title} <ArrowRight aria-hidden="true" size={16} /></span><strong>{next.resultTitle}</strong></Link>
        </nav>
      </main>
      <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">{t('Design: 8B / Sillage')}</a></footer>
    </div>
  );
}
