// Sillage design adaptation: Copyright (c) 2026 8B; MIT notice in components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import CareerRecognition from '@/components/sillage/CareerRecognition';
import { engineeringCopy, engineeringProjectIds } from '@/components/sillage/engineeringData';
import { careerFoundation, contactEmail, contactLinkedIn, education, enterpriseProjects, priorEducation, selectedCredentials, services } from '@/components/sillage/previewData';
import { localizedProjects, translateData, translator } from '@/components/sillage/localization';
import { portfolioExperience, portfolioWork, type PortfolioLanguage } from '@/components/sillage/portfolioRoutes';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import '@/components/sillage/sillage.css';

export default function SillageEngineering({ language = 'en' }: { language?: PortfolioLanguage }) {
  const c = engineeringCopy(language);
  const { hash } = useLocation();
  const t = translator(language);
  const projects = localizedProjects(language);
  const selected = engineeringProjectIds.flatMap(id => projects.filter(project => project.id === id));
  const copy = translateData({ careerFoundation, education, priorEducation, selectedCredentials, services }, language);
  const rootRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useSillageMotion(rootRef, paused, `engineering-${language}`);
  useEffect(() => {
    const oldTitle = document.title;
    const oldLanguage = document.documentElement.lang;
    document.title = `Margery Funes | ${c.title}`;
    document.documentElement.lang = language;
    const frame = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    });
    return () => { cancelAnimationFrame(frame); document.title = oldTitle; document.documentElement.lang = oldLanguage; };
  }, [language, c.title, hash]);
  const lead = selected[0]?.screens[1] ?? selected[0]?.screens[0];
  return <div className="sillage-preview sil-software" lang={language} id="sil-top" ref={rootRef}>
    <a className="sil-skip" href="#sil-main">{t('Skip to content')}</a>
    <SillageNavigation language={language} track="engineering" />
    <main id="sil-main">
      <section className="sil-software-head" aria-labelledby="sil-software-title">
        <p className="sil-label">Margery Funes</p>
        <h1 id="sil-software-title">{c.title}</h1>
        <div className="sil-software-intro"><p>{c.intro}</p><div className="sil-project-actions"><a href="#sil-work" className="sil-text-link">{t('Work')}<ArrowDown size={18} aria-hidden="true" /></a><a href="https://github.com/felixfunesfs" target="_blank" rel="noopener noreferrer" className="sil-text-link">GitHub<ArrowUpRight size={18} aria-hidden="true" /></a><Button variant="ghost" size="icon" className="sil-control sil-motion-toggle" title={paused ? t('Resume animations') : t('Pause animations')} aria-label={paused ? t('Resume animations') : t('Pause animations')} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <Play size={18} /> : <Pause size={18} />}</Button></div></div>
      </section>
      {lead && <figure className="sil-software-media"><a href={portfolioWork(language, 'soul-trains', 'engineering')}><img src={lead.src} alt={lead.alt} {...{ fetchpriority: 'high' }} /></a><figcaption className="sil-label">Soul Train’s Eatery / {lead.caption}{lead.sampleData && ` ${c.sample}`}</figcaption></figure>}
      <section id="sil-work" className="sil-section" aria-labelledby="sil-software-work">
        <div className="sil-section-head"><h2 id="sil-software-work">{c.work}</h2><p>{c.workIntro}</p></div>
        <div className="sil-software-grid">{selected.map((project, index) => <article className="sil-software-project" key={project.id}>
          <Link to={portfolioWork(language, project.id, 'engineering')} className="sil-project-link"><div className="sil-project-plate"><figure className="sil-project-image"><img src={(project.screens[1] ?? project.screens[0]).src} alt={(project.screens[1] ?? project.screens[0]).alt} loading="lazy" /></figure></div><div className="sil-project-meta"><span className="sil-label">0{index + 1} / {project.title}</span><ArrowUpRight aria-hidden="true" size={22} /></div><h3>{project.resultTitle}</h3></Link>
          <p className="sil-project-problem">{project.problemShort}</p>
          <ul className="sil-software-mechanisms">{project.highlights.slice(0, 2).map(highlight => <li key={highlight.title}>{highlight.engineering}</li>)}</ul>
          <div className="sil-project-actions"><Button asChild variant="ghost" className="sil-control sil-text-link"><Link to={portfolioWork(language, project.id, 'engineering')}>{c.inspect}<ArrowUpRight size={18} aria-hidden="true" /></Link></Button></div>
        </article>)}</div>
      </section>
      <section id="sil-expertise" className="sil-expertise sil-section" aria-labelledby="sil-software-expertise"><div className="sil-section-head"><h2 id="sil-software-expertise">{c.expertise}</h2><p>{c.expertiseIntro}</p></div><div className="sil-software-services">{copy.services.slice(2).map((service, index) => <article className="sil-service" key={service.title}><div className="sil-service-title"><span className="sil-label">0{index + 1}</span><h3>{service.title}</h3></div><p>{service.description}</p><ul className="sil-methods sil-label">{service.methods.map(method => <li key={method}>{method}</li>)}</ul><p className="sil-deliverable">{service.output}</p></article>)}</div></section>
      <section id="sil-approach" className="sil-section sil-software-ai" aria-labelledby="sil-software-ai"><div className="sil-section-head"><h2 id="sil-software-ai">{c.ai}</h2><div><p>{c.aiIntro}</p><p className="sil-image-note">{c.aiNote}</p></div></div></section>
      <section id="sil-corporate" className="sil-enterprise sil-section" aria-labelledby="sil-software-foundation"><div><h2 id="sil-software-foundation">{c.foundation}</h2><p className="sil-foundation-intro">{c.foundationIntro}</p><div className="sil-career-foundation">{copy.careerFoundation.map((item) => <article key={item.organization}><p className="sil-label">{item.years} / {item.organization}</p><h4>{item.role}</h4><p>{item.perspective}</p></article>)}</div></div><div><p className="sil-label">{t('Enterprise case studies')}</p>{enterpriseProjects.map(study => <Link className="sil-enterprise-link" to={portfolioExperience(language, study.id)} key={study.id}><span>{t(study.title)}{study.keyOutcomes.map(outcome => <small key={outcome}>{t(outcome)}</small>)}</span><ArrowUpRight size={24} aria-hidden="true" /></Link>)}</div></section>
      <CareerRecognition language={language} />
      <section id="sil-education" className="sil-credentials" aria-labelledby="sil-software-education">
        <div className="sil-education">
          <h2 id="sil-software-education" className="sil-label">{t('Education & certifications')}</h2>
          <div className="sil-education-record"><h3>{copy.education.institution}</h3><p>{copy.education.program} · {copy.education.pathway}</p><p className="sil-label sil-education-status">{copy.education.status}</p></div>
          <div className="sil-education-record"><h3>{copy.priorEducation.institution}</h3><p>{copy.priorEducation.credential}</p><p className="sil-label sil-education-status">{copy.priorEducation.status}</p></div>
        </div>
        <ul className="sil-credential-list" aria-label={t('Selected certifications')}>{copy.selectedCredentials.filter(item => item.issuer === 'IBM').map(item => <li key={item.name}><span className="sil-label">{item.issuer}</span><span>{item.name}</span></li>)}</ul>
      </section>
      <section id="sil-contact" className="sil-contact sil-section"><h2>{c.contact}</h2><a className="sil-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}<ArrowUpRight aria-hidden="true" /></a><div className="sil-contact-bottom"><a href={contactLinkedIn} target="_blank" rel="noopener noreferrer" className="sil-text-link">LinkedIn <ArrowUpRight size={18} aria-hidden="true" /></a><a href="https://github.com/felixfunesfs" target="_blank" rel="noopener noreferrer" className="sil-text-link">GitHub <ArrowUpRight size={18} aria-hidden="true" /></a><a href="#sil-top" className="sil-text-link">{t('Back to top ↑')}</a></div></section>
    </main>
    <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">{t('Design: 8B / Sillage')}</a></footer>
  </div>;
}
