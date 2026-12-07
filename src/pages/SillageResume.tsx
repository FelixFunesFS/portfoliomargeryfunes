// Sillage adaptation: Copyright (c) 2026 8B; MIT notice in components/sillage/LICENSE.
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import { resumeData, resumeDownload } from '@/components/sillage/resumeData';
import { portfolioHome, portfolioWork, type PortfolioLanguage } from '@/components/sillage/portfolioRoutes';
import '@/components/sillage/sillage.css';
import '@/components/sillage/resume.css';

export default function SillageResume({ language = 'en' }: { language?: PortfolioLanguage }) {
  const data = resumeData(language);
  useEffect(() => {
    const title = document.title;
    const lang = document.documentElement.lang;
    document.title = `${data.name} | ${data.labels.resume}`;
    document.documentElement.lang = language;
    window.scrollTo(0, 0);
    return () => { document.title = title; document.documentElement.lang = lang; };
  }, [language, data.name, data.labels.resume]);
  const download = <Button asChild variant="ghost" className="sil-control sil-text-link"><a href={resumeDownload(language)} download>{data.labels.download}<Download size={18} aria-hidden="true" /></a></Button>;
  return <div className="sillage-preview sil-resume-page" lang={language} id="sil-top">
    <a className="sil-skip" href="#sil-main">{language === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
    <SillageNavigation subpage language={language} resume />
    <main id="sil-main" className="sil-resume">
      <header className="sil-resume-head">
        <div className="sil-resume-topline"><p className="sil-label">{data.labels.resume}</p>{download}</div>
        <h1>{data.name}</h1>
        <p className="sil-resume-title">{data.title}</p>
        <div className="sil-resume-contacts"><span>{data.location}</span><a className="sil-text-link" href={`mailto:${data.email}`}>{data.email}</a><a className="sil-text-link" href={data.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<ArrowUpRight size={16} aria-hidden="true" /></a><a className="sil-text-link" href={data.github} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRight size={16} aria-hidden="true" /></a></div>
        <p className="sil-resume-summary">{data.summary}</p>
      </header>
      <section className="sil-resume-section" aria-labelledby="resume-experience">
        <h2 id="resume-experience">{data.labels.experience}</h2>
        <div>
          <article className="sil-resume-entry">
            <div className="sil-resume-entry-head"><h3>{data.consulting.organization}</h3><span className="sil-label">{data.consulting.dates}</span></div>
            <p className="sil-resume-role">{data.consulting.role}</p><p>{data.consulting.scope}</p>
            <p className="sil-label sil-resume-client-label">{data.labels.clients}</p>
            <ul className="sil-resume-clients">{data.consulting.projects.map(project => <li key={project.id}><h4><Link to={portfolioWork(language, project.id)}>{project.title}<ArrowUpRight size={18} aria-hidden="true" /></Link></h4><p className="sil-resume-context">{project.context}</p><p>{project.result}. {project.summary}</p></li>)}</ul>
          </article>
          {data.previous.map(item => <article className="sil-resume-entry" key={item.organization}><div className="sil-resume-entry-head"><h3>{item.organization}</h3><span className="sil-label">{item.years}</span></div><p className="sil-resume-role">{item.role}</p><p>{item.perspective}</p>{item.outcomes.length > 0 && <ul className="sil-resume-outcomes">{item.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>}</article>)}
        </div>
      </section>
      <section className="sil-resume-section" aria-labelledby="resume-skills"><h2 id="resume-skills">{data.labels.skills}</h2><ul className="sil-resume-list">{data.skills.map(item => <li key={item.title}><strong>{item.title}</strong>{item.methods.join(' · ')}</li>)}</ul></section>
      <section className="sil-resume-section" aria-labelledby="resume-education"><h2 id="resume-education">{data.labels.education}</h2><div className="sil-resume-education">{data.education.map(item => <div key={item.institution}><h3>{item.institution}</h3><p>{item.program}</p><p className="sil-resume-status">{item.status}</p></div>)}<ul className="sil-resume-list">{data.credentials.map(item => <li key={item.name}>{item.issuer} · {item.name}</li>)}</ul></div></section>
      <section className="sil-resume-section" aria-labelledby="resume-recognition"><h2 id="resume-recognition">{data.labels.recognition}</h2><ul className="sil-resume-list">{data.recognition.map(item => <li key={item.organization}><strong>{item.organization}</strong>{item.text}</li>)}</ul></section>
      <footer className="sil-resume-footer"><Button asChild variant="ghost" className="sil-control sil-text-link"><Link to={portfolioHome(language)}><ArrowLeft size={18} aria-hidden="true" />{data.labels.portfolio}</Link></Button>{download}</footer>
    </main>
  </div>;
}