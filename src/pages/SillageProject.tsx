// Sillage design adaptation: Copyright (c) 2026 8B (https://8b.com).
// MIT notice is retained in src/components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import { selectedProjects } from '@/components/sillage/pwaProjects';
import type { ProjectScreen } from '@/components/sillage/projectScreens';
import '@/components/sillage/sillage.css';

const number = (index: number) => String(index + 1).padStart(2, '0');

/** One real screen; opens full size in a new tab so small text stays readable. */
function Screen({ screen, lead = false }: { screen: ProjectScreen; lead?: boolean }) {
  // Lowercase attribute: React 18 does not recognize the camelCase fetchPriority prop.
  const loading = lead ? { fetchpriority: 'high' } : { loading: 'lazy' as const };
  return (
    <figure className="sil-detail-screen">
      <a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full size: ${screen.alt} (opens in a new tab)`}><img src={screen.src} alt={screen.alt} {...loading} /></a>
      <figcaption>{screen.caption}{screen.sampleData && ' Shown with sample data.'}</figcaption>
    </figure>
  );
}

/** Drill-down for one project: result, real screens, then decisions, edge cases, journey, and what was built. */
export default function SillageProject() {
  const { projectId } = useParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useSillageMotion(rootRef, motionPaused, projectId);
  const index = selectedProjects.findIndex((item) => item.id === projectId);
  const project = selectedProjects[index];
  useEffect(() => {
    if (!project) return;
    const oldTitle = document.title;
    document.title = `${project.resultTitle} | ${project.title} | Margery Funes`;
    window.scrollTo(0, 0);
    return () => { document.title = oldTitle; };
  }, [project]);
  if (!project) return <Navigate to="/sillage-preview" replace />;

  const total = selectedProjects.length;
  const previous = selectedProjects[(index - 1 + total) % total];
  const next = selectedProjects[(index + 1) % total];
  const [mainScreen, ...moreScreens] = project.screens;
  const usesSampleData = project.screens.some((screen) => screen.sampleData);

  return (
    <div className="sillage-preview sil-detail" id="sil-top" ref={rootRef}>
      <a className="sil-skip" href="#sil-main">Skip to content</a>
      <SillageNavigation subpage />
      <main id="sil-main">
        <header className="sil-detail-head">
          <div className="sil-detail-crumbs sil-label">
            <Link to={{ pathname: '/sillage-preview', hash: '#sil-work' }} className="sil-inline"><ArrowLeft aria-hidden="true" size={16} /> All work</Link>
            <span>{number(index)} / {project.title} / {project.context}</span>
            <Button variant="ghost" size="icon" className="sil-control sil-motion-toggle" aria-label={motionPaused ? 'Resume animations' : 'Pause animations'} title={motionPaused ? 'Resume animations' : 'Pause animations'} aria-pressed={motionPaused} onClick={() => setMotionPaused((value) => !value)}>{motionPaused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}</Button>
          </div>
          <h1>{project.resultTitle}</h1>
          <dl className="sil-detail-facts">
            <div><dt className="sil-label">My role</dt><dd>{project.role}</dd></div>
            <div><dt className="sil-label">Where it stands</dt><dd>{project.status}</dd></div>
            <div><dt className="sil-label">See it</dt><dd>
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="sil-text-link" aria-label={`Visit ${project.title} (opens in a new tab)`}>{project.site} <ArrowUpRight aria-hidden="true" size={18} /></a>
              {project.study && <Link to="/case-studies/soul-trains-eatery" className="sil-text-link">Research case study <ArrowUpRight aria-hidden="true" size={18} /></Link>}
            </dd></div>
          </dl>
        </header>

        <div className="sil-detail-body">
          <div className="sil-detail-screens">
            <Screen screen={mainScreen} lead />
            {moreScreens.length > 0 && <div className="sil-detail-more">{moreScreens.map((screen) => <Screen screen={screen} key={screen.src} />)}</div>}
          </div>
          <div className="sil-detail-story">
            <div><h2 className="sil-kicker">Where I came in</h2><p>{project.intro}</p></div>
            <div><h2 className="sil-kicker">The problem that mattered most</h2><p>{project.problem}</p></div>
          </div>
        </div>

        <section className="sil-detail-tabs" aria-labelledby="sil-breakdown-title">
          <h2 id="sil-breakdown-title" className="sr-only">Project breakdown</h2>
          <Tabs defaultValue="decisions">
            <TabsList className="sil-tabs-list" aria-label="Project breakdown">
              <TabsTrigger value="decisions" className="sil-tab sil-control">Decisions</TabsTrigger>
              <TabsTrigger value="edge-cases" className="sil-tab sil-control">Edge cases</TabsTrigger>
              <TabsTrigger value="journey" className="sil-tab sil-control">User journey</TabsTrigger>
              <TabsTrigger value="built" className="sil-tab sil-control">What I built</TabsTrigger>
            </TabsList>

            <TabsContent value="decisions" className="sil-tab-panel">
              <p className="sil-tab-intro">The calls that shaped the build, and what I passed on to make them.</p>
              <ol className="sil-decisions">{project.decisions.map((decision, i) => <li key={decision.choice}>
                <span className="sil-num" aria-hidden="true">{number(i)}</span>
                <div><p className="sil-label">I chose to</p><h3>{decision.choice}</h3></div>
                <div><p className="sil-label">Over</p><p>{decision.over}</p></div>
                <div><p className="sil-label">Because</p><p>{decision.why}</p></div>
              </li>)}</ol>
            </TabsContent>

            <TabsContent value="edge-cases" className="sil-tab-panel">
              <p className="sil-tab-intro">What happens on a bad day, and what the app does about it.</p>
              <ol className="sil-edges">{project.edgeCases.map((edge, i) => <li key={edge.situation}>
                <span className="sil-num" aria-hidden="true">{number(i)}</span>
                <div><p className="sil-label">What goes wrong</p><h3>{edge.situation}</h3></div>
                <div><p className="sil-label">What the app does</p><p>{edge.response}</p></div>
              </li>)}</ol>
            </TabsContent>

            <TabsContent value="journey" className="sil-tab-panel">
              <p className="sil-tab-intro">Who touches the work, in order, from first contact to done.</p>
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
                <p><span className="sil-label">For people / </span>{highlight.userValue}</p>
                <p className="sil-engineering"><span className="sil-label">Under the hood / </span>{highlight.engineering}</p>
              </li>)}</ol>
            </TabsContent>
          </Tabs>
        </section>

        <p className="sil-detail-note">These details come from the app’s own code. Where I do not have a measured number, I have not made one up.{usesSampleData && ' Signed-in screens are shown with sample data, so no customer details appear.'}</p>

        <nav className="sil-pager" aria-label="More projects">
          <Link to={`/sillage-preview/work/${previous.id}`}><span className="sil-label"><ArrowLeft aria-hidden="true" size={16} /> Previous / {previous.title}</span><strong>{previous.resultTitle}</strong></Link>
          <Link to={`/sillage-preview/work/${next.id}`}><span className="sil-label">Next / {next.title} <ArrowRight aria-hidden="true" size={16} /></span><strong>{next.resultTitle}</strong></Link>
        </nav>
      </main>
      <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">Design: 8B / Sillage</a></footer>
    </div>
  );
}
