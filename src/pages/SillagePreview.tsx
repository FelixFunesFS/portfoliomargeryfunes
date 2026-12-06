// Sillage design adaptation: Copyright (c) 2026 8B (https://8b.com).
// MIT notice is retained in src/components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import PwaProject from '@/components/sillage/PwaProject';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import { approach, careerFoundation, contactEmail, contactLinkedIn, disciplines, enterpriseProjects, funFacts, selectedProjects, services, type Discipline } from '@/components/sillage/previewData';
import '@/components/sillage/sillage.css';

function Wordmark() {
  return <span className="sil-wordmark" aria-hidden="true">{'MARGERY FUNES'.split('').map((letter, index) => <span className={letter === ' ' ? 'sil-glyph sil-space' : 'sil-glyph'} key={index}><span className="sil-ink" data-glyph={letter}>{letter === ' ' ? '\u00a0' : letter}</span></span>)}</span>;
}

export default function SillagePreview() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useSillageMotion(rootRef, motionPaused);
  const [filter, setFilter] = useState<Discipline>('All work');
  const featured = selectedProjects.find((project) => project.id === 'soul-trains');
  const projects = selectedProjects.filter((project) => filter === 'All work' || project.categories.includes(filter));
  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Margery Funes | Booking, quoting, and check-in tools for small teams';
    // Project pages link back to a section, so honor the hash before defaulting to the top.
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    return () => { document.title = oldTitle; };
  }, []);

  return (
    <div className="sillage-preview" id="sil-top" ref={rootRef}>
      <a className="sil-skip" href="#sil-main">Skip to content</a>
      <SillageNavigation />
      <main id="sil-main">
        <section className="sil-hero" aria-labelledby="sil-name">
          <h1 id="sil-name" className="sil-name"><span className="sr-only">Margery Funes. UX research, design, and engineering for the tools small teams run their day on.</span><Wordmark /></h1>
          <div className="sil-hero-info">
            <p className="sil-label">UX research + design + engineering</p>
            <p className="sil-label">Booking, quoting, check-in + billing tools</p>
            <div className="sil-hero-actions"><a href="#sil-work" className="sil-label sil-inline">See the work <ArrowDown aria-hidden="true" size={16} /></a><Button variant="ghost" size="icon" className="sil-control sil-motion-toggle" aria-label={motionPaused ? 'Resume animations' : 'Pause animations'} title={motionPaused ? 'Resume animations' : 'Pause animations'} aria-pressed={motionPaused} onClick={() => setMotionPaused((value) => !value)}>{motionPaused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}</Button></div>
          </div>
          {featured && <figure className="sil-hero-media"><div className="sil-hero-window"><img src={featured.screens[0].src} alt={featured.screens[0].alt} {...{ fetchpriority: 'high' }} /></div><figcaption><span className="sil-label">{featured.title} / {featured.resultTitle}</span><Link to={`/sillage-preview/work/${featured.id}`} aria-label={`Read the ${featured.title} breakdown`}><ArrowUpRight aria-hidden="true" size={22} /></Link></figcaption></figure>}
        </section>

        <section className="sil-intro sil-section" aria-labelledby="sil-positioning">
          <p className="sil-label">What I do</p>
          <h2 id="sil-positioning">Tools small teams run their day on.</h2>
          <div className="sil-intro-copy">
            <p>I research, design, and build booking, quoting, check-in, and billing tools for small businesses and event teams.</p>
            <p>Before software, I was a C-17 maintenance planner and documentation specialist in the Air Force, then worked on C-17 engine maintenance records with Boeing. The job was keeping maintenance from going overdue and keeping schedules and data accurate while aircraft broke and plans changed. When I saw the same steps repeat, I learned the rules behind them and automated them. I still work that way.</p>
          </div>
          <div className="sil-verbs sil-label"><span>Listen</span><span>Map</span><span>Design</span><span>Build</span><span>Test</span><span>Refine</span></div>
        </section>

        <section id="sil-work" className="sil-work" aria-labelledby="sil-work-title">
          <div className="sil-section sil-section-head"><h2 id="sil-work-title">Selected<br />work.</h2><p>Five live apps for real businesses. Each one opens with the problem that mattered most and what I decided to do about it.</p></div>
          <div className="sil-filters" role="group" aria-label="Filter selected work">{disciplines.map((category) => <Button key={category} variant="ghost" className="sil-filter sil-control" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</Button>)}</div>
          <p className="sr-only" aria-live="polite">Showing {projects.length} of {selectedProjects.length} projects</p>
          <div className="sil-project-grid">{projects.map((project, index) => <PwaProject project={project} index={index} key={project.id} />)}</div>
          <div className="sil-enterprise sil-section">
            <div>
              <p className="sil-label">Air Force + Boeing / Where I learned it</p>
              <h3>Schedules, records,<br />and the next change.</h3>
              <p className="sil-foundation-intro">I was not on the flight line. I managed the systems the maintenance crews worked from: what was due, what was scheduled, and whether the record was right.</p>
              <div className="sil-career-foundation">{careerFoundation.map((item) => <article key={item.organization}><p className="sil-label">{item.years} / {item.organization}</p><h4>{item.role}</h4><p>{item.perspective}</p></article>)}</div>
            </div>
            <div>
              <p className="sil-label">Enterprise case studies</p>
              {enterpriseProjects.map((study) => <Link to="/case-studies" state={{ selectedStudyId: study.id }} key={study.id} className="sil-enterprise-link"><span>{study.title}<small>{study.myRole.title}</small>{study.keyOutcomes.map((outcome) => <small key={outcome}>{outcome}</small>)}</span><ArrowUpRight aria-hidden="true" size={24} /></Link>)}
              <p className="sil-image-note">Experience, not organizational endorsement. Case studies describe workflows without exposing internal operational data.</p>
            </div>
          </div>
        </section>

        {featured?.study && <section className="sil-feature sil-section" aria-labelledby="sil-feature-title">
          <div className="sil-feature-top sil-label"><span>In focus / North Charleston, SC</span><span>Research → product → operations</span></div>
          <h2 id="sil-feature-title">Soul Train’s<br />Eatery.</h2>
          <div className="sil-feature-body"><p>{featured.study.problem}</p><div><p>{featured.study.solution}</p><p className="sil-feature-artifacts">Personas · customer journeys · quote flows · portal architecture · automated workflows</p><Button asChild variant="outline" className="sil-cta sil-control"><Link to="/case-studies/soul-trains-eatery">Read the research <ArrowUpRight aria-hidden="true" /></Link></Button><p className="sil-feature-more"><Link to={`/sillage-preview/work/${featured.id}`} className="sil-text-link">See the build decisions <ArrowRight aria-hidden="true" size={18} /></Link></p></div></div>
        </section>}

        <section id="sil-expertise" className="sil-expertise sil-section" aria-labelledby="sil-expertise-title">
          <div className="sil-section-head"><h2 id="sil-expertise-title">Research,<br />design, build.</h2><p>I do all three, so less gets lost between handoffs.</p></div>
          <div className="sil-expertise-body"><div className="sil-expertise-aside"><p className="sil-label">How I work</p><p className="sil-aside-statement">One person.<br />Problem<br />to working<br />app.</p><Link to="/capabilities" className="sil-text-link">Capabilities deck <ArrowUpRight aria-hidden="true" size={18} /></Link></div><div className="sil-service-rows">{services.map((service, index) => <article className="sil-service" key={service.title}><div className="sil-service-title"><span className="sil-label">0{index + 1}</span><h3>{service.title}</h3></div><p>{service.description}</p><ul className="sil-methods sil-label">{service.methods.map((method) => <li key={method}>{method}</li>)}</ul><p className="sil-deliverable"><span className="sil-label">Deliverables / </span>{service.output}</p></article>)}</div></div>
        </section>

        <section id="sil-approach" className="sil-approach sil-section" aria-labelledby="sil-approach-title"><div className="sil-section-head"><h2 id="sil-approach-title">How a project<br />goes.</h2><p>Start with the problem. Keep people involved. Test what gets built.</p></div><ol className="sil-process">{approach.map((step, index) => <li key={step.title}><span className="sil-step-number">0{index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol></section>

        <section id="sil-about" className="sil-about sil-section" aria-labelledby="sil-about-title">
          <div><p className="sil-label">About / Margery Funes</p><h2 id="sil-about-title">Planner first.<br />Builder now.</h2>
            <h3 className="sil-kicker sil-facts-title">Off the clock</h3>
            <ul className="sil-facts">{funFacts.map((fact, index) => <li key={fact}><span className="sil-label" aria-hidden="true">0{index + 1}</span><span>{fact}</span></li>)}</ul>
          </div>
          <div className="sil-about-copy">
            <p>In the Air Force, everyone had a critical job, and the administrative work had to be accurate and on time, especially in wartime. Aircraft broke, crews ran up against crew rest, and several organizations planned around our data, so one change set off a chain of others. Mistakes were going to happen at that pace. Automation and better tools reduced them and built trust in the systems we used.</p>
            <p>I bring that to small-business software now. I learn how the work really gets done, find where the errors come from, and build the tool around that.</p>
            <div className="sil-about-links"><Link to="/capabilities" className="sil-text-link">Capabilities deck <ArrowUpRight aria-hidden="true" size={18} /></Link><Link to="/servicios" className="sil-text-link" lang="es">Servicios en español <ArrowUpRight aria-hidden="true" size={18} /></Link></div>
          </div>
        </section>

        <section id="sil-contact" className="sil-contact sil-section" aria-labelledby="sil-contact-title"><div className="sil-label sil-contact-top"><span>Have a problem worth solving?</span><span>Charleston, South Carolina</span></div><h2 id="sil-contact-title">Let’s make<br />it work.<ArrowUpRight aria-hidden="true" /></h2><a className="sil-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}<ArrowRight aria-hidden="true" /></a><div className="sil-contact-bottom"><a href={contactLinkedIn} target="_blank" rel="noopener noreferrer" className="sil-text-link">LinkedIn <ArrowUpRight aria-hidden="true" size={18} /></a><Link to="/" className="sil-text-link">Original portfolio <ArrowUpRight aria-hidden="true" size={18} /></Link><a href="#sil-top" className="sil-text-link">Back to top ↑</a></div></section>
      </main>
      <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">Design: 8B / Sillage</a></footer>
    </div>
  );
}
