// Sillage design adaptation: Copyright (c) 2026 8B (https://8b.com).
// MIT notice is retained in src/components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import { approach, contactEmail, contactLinkedIn, disciplines, enterpriseProjects, selectedProjects, services, type Discipline } from '@/components/sillage/previewData';
import '@/components/sillage/sillage.css';

function Wordmark() {
  return <span className="sil-wordmark" aria-hidden="true">{'MARGERY FUNES'.split('').map((letter, index) => <span className={letter === ' ' ? 'sil-glyph sil-space' : 'sil-glyph'} key={index}><span className="sil-ink" data-glyph={letter}>{letter === ' ' ? '\u00a0' : letter}</span></span>)}</span>;
}

export default function SillagePreview() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useSillageMotion(rootRef, motionPaused);
  const [filter, setFilter] = useState<Discipline>('All work');
  const featured = selectedProjects.find((project) => project.study.id === 6);
  const projects = selectedProjects.filter((project) => filter === 'All work' || project.categories.includes(filter));
  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Margery Funes — Research, Design & Development';
    window.scrollTo(0, 0);
    return () => { document.title = oldTitle; };
  }, []);

  return (
    <div className="sillage-preview" id="sil-top" ref={rootRef}>
      <a className="sil-skip" href="#sil-main">Skip to content</a>
      <SillageNavigation />
      <main id="sil-main">
        <section className="sil-hero" aria-labelledby="sil-name">
          <h1 id="sil-name" className="sil-name"><span className="sr-only">Margery Funes — UX research, design and development</span><Wordmark /></h1>
          <div className="sil-hero-info"><p className="sil-label">UX Research + Design + Development</p><p className="sil-label">Human needs. Working systems.</p><div className="sil-hero-actions"><a href="#sil-work" className="sil-label sil-inline">Explore work <ArrowDown aria-hidden="true" size={16} /></a><Button variant="ghost" size="icon" className="sil-control sil-motion-toggle" aria-label={motionPaused ? 'Resume animations' : 'Pause animations'} title={motionPaused ? 'Resume animations' : 'Pause animations'} aria-pressed={motionPaused} onClick={() => setMotionPaused((value) => !value)}>{motionPaused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}</Button></div></div>
          {featured && <figure className="sil-hero-media"><div className="sil-hero-window"><img src={featured.image} alt={featured.alt} fetchPriority="high" /></div><figcaption><span className="sil-label">Featured / Soul Train’s Eatery</span><Link to="/case-studies/soul-trains-eatery" aria-label="View Soul Train’s Eatery case study"><ArrowUpRight aria-hidden="true" size={22} /></Link></figcaption></figure>}
        </section>

        <section className="sil-intro sil-section" aria-labelledby="sil-positioning">
          <p className="sil-label">Research-led. Built to work.</p>
          <h2 id="sil-positioning">Make the complex<br />feel simple.</h2>
          <div className="sil-intro-copy"><p>I bridge the gap between how people work and how technology works.</p><p>From enterprise logistics to local businesses and community organizations, I connect research, design, development, and automation—so the insight becomes a working experience.</p></div>
          <div className="sil-verbs sil-label"><span>Listen</span><span>Map</span><span>Design</span><span>Build</span><span>Test</span><span>Refine</span></div>
        </section>

        <section id="sil-work" className="sil-work" aria-labelledby="sil-work-title">
          <div className="sil-section sil-section-head"><h2 id="sil-work-title">Selected<br />work.</h2><p>One connected practice, different contexts.<br />A focused selection of websites and product experiences.</p></div>
          <div className="sil-filters" role="group" aria-label="Filter selected work">{disciplines.map((category) => <Button key={category} variant="ghost" className="sil-filter sil-control" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</Button>)}</div>
          <p className="sr-only" aria-live="polite">Showing {projects.length} of {selectedProjects.length} projects</p>
          <div className="sil-project-grid">{projects.map((project) => <article key={project.study.id} className="sil-project">
            <Link to={project.study.id === 6 ? '/case-studies/soul-trains-eatery' : '/case-studies'} state={project.study.id === 6 ? undefined : { selectedStudyId: project.study.id }} className="sil-project-link">
              <div className="sil-project-plate"><div className="sil-project-image"><img src={project.image} alt={project.alt} loading="lazy" /></div></div>
              <div className="sil-project-meta sil-label"><span>{project.study.id === 6 ? 'Product & operations' : project.study.id === 12 ? 'Travel & discovery' : 'Community & access'}</span><ArrowUpRight aria-hidden="true" size={20} /></div>
              <h3>{project.study.title}</h3>
            </Link>
            <p className="sil-project-role">{project.study.myRole.title}</p><p className="sil-project-note">{project.note}</p>
          </article>)}</div>
          <div className="sil-enterprise sil-section"><div><p className="sil-label">Enterprise practice</p><h3>Behind the interface,<br />a better workflow.</h3></div><div>{enterpriseProjects.map((study) => <Link to="/case-studies" state={{ selectedStudyId: study.id }} key={study.id} className="sil-enterprise-link"><span>{study.title}<small>{study.myRole.title}</small></span><ArrowUpRight aria-hidden="true" size={24} /></Link>)}</div></div>
        </section>

        {featured && <section className="sil-feature sil-section" aria-labelledby="sil-feature-title">
          <div className="sil-feature-top sil-label"><span>In focus / North Charleston, SC</span><span>Research → product → operations</span></div>
          <h2 id="sil-feature-title">Soul Train’s<br />Eatery.</h2>
          <div className="sil-feature-body"><p>{featured.study.problem}</p><div><p>{featured.study.solution}</p><p className="sil-feature-artifacts">Personas · customer journeys · quote flows · portal architecture · automated workflows</p><Button asChild variant="outline" className="sil-cta sil-control"><Link to="/case-studies/soul-trains-eatery">Explore the case study <ArrowUpRight aria-hidden="true" /></Link></Button></div></div>
        </section>}

        <section id="sil-expertise" className="sil-expertise sil-section" aria-labelledby="sil-expertise-title">
          <div className="sil-section-head"><h2 id="sil-expertise-title">From insight<br />to execution.</h2><p>Research, design, and engineering together—not separate handoffs.</p></div>
          <div className="sil-expertise-body"><div className="sil-expertise-aside"><p className="sil-label">What I bring</p><p className="sil-aside-statement">The right<br />questions.<br />The right<br />solution.</p><Link to="/capabilities" className="sil-text-link">Capabilities deck <ArrowUpRight aria-hidden="true" size={18} /></Link></div><div className="sil-service-rows">{services.map((service, index) => <article className="sil-service" key={service.title}><div className="sil-service-title"><span className="sil-label">0{index + 1}</span><h3>{service.title}</h3></div><p>{service.description}</p><ul className="sil-methods sil-label">{service.methods.map((method) => <li key={method}>{method}</li>)}</ul><p className="sil-deliverable"><span className="sil-label">Deliverables / </span>{service.output}</p></article>)}</div></div>
        </section>

        <section id="sil-approach" className="sil-approach sil-section" aria-labelledby="sil-approach-title"><div className="sil-section-head"><h2 id="sil-approach-title">A clear path.<br />Not a black box.</h2><p>Start with the problem. Keep people involved. Test what gets built.</p></div><ol className="sil-process">{approach.map((step, index) => <li key={step.title}><span className="sil-step-number">0{index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol></section>

        <section id="sil-about" className="sil-about sil-section" aria-labelledby="sil-about-title"><div><p className="sil-label">About / Margery Funes</p><h2 id="sil-about-title">Technical precision.<br />Human perspective.</h2></div><div className="sil-about-copy"><p>My path from U.S. Air Force and Boeing environments to human-centered design shaped how I approach a problem: understand the system, listen to the people using it, and make the work easier.</p><p>Today, that perspective connects enterprise systems, small-business tools, and community-focused websites. I bring the same curiosity to a customer’s first form as to the workflow behind it.</p><div className="sil-about-links"><Link to="/capabilities" className="sil-text-link">Capabilities deck <ArrowUpRight aria-hidden="true" size={18} /></Link><Link to="/servicios" className="sil-text-link" lang="es">Servicios en español <ArrowUpRight aria-hidden="true" size={18} /></Link></div></div></section>

        <section id="sil-contact" className="sil-contact sil-section" aria-labelledby="sil-contact-title"><div className="sil-label sil-contact-top"><span>Have a problem worth solving?</span><span>Charleston, South Carolina</span></div><h2 id="sil-contact-title">Let’s make<br />it work.<ArrowUpRight aria-hidden="true" /></h2><a className="sil-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}<ArrowRight aria-hidden="true" /></a><div className="sil-contact-bottom"><a href={contactLinkedIn} target="_blank" rel="noopener noreferrer" className="sil-text-link">LinkedIn <ArrowUpRight aria-hidden="true" size={18} /></a><Link to="/" className="sil-text-link">Original portfolio <ArrowUpRight aria-hidden="true" size={18} /></Link><a href="#sil-top" className="sil-text-link">Back to top ↑</a></div></section>
      </main>
      <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">Design: 8B / Sillage</a></footer>
    </div>
  );
}