import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, ArrowUpRight, Blocks, Check, Globe2, Menu, Workflow, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { localizedProjects, translateData } from '@/components/sillage/localization';
import { careerFoundation } from '@/components/sillage/previewData';
import { mkqCompany, mkqConsultingData, mkqNaics } from '@/components/sillage/mkqConsultingData';
import { consultingPath, portfolioHome, portfolioWork, type PortfolioLanguage } from '@/components/sillage/portfolioRoutes';
import '@/components/sillage/mkq.css';

const serviceIcons = { 'web-hosting': Globe2, 'cloud-applications': Blocks, 'automation-ai': Workflow };

function MkqNavigation({ language }: { language: PortfolioLanguage }) {
  const c = mkqConsultingData(language);
  const [open, setOpen] = useState(false);
  const other = language === 'es' ? 'en' : 'es';
  const links = [
    { href: '#mkq-services', label: c.servicesNav },
    { href: '#mkq-work', label: c.workNav },
    { href: '#mkq-government', label: c.governmentNav },
  ];
  return <header className="mkq-navigation">
    <div className="mkq-wrap mkq-nav-inner">
      <Link to={consultingPath(language)} className="mkq-brand" aria-label={mkqCompany.name}>
        <span className="mkq-brand-mark">MKQ</span><span className="mkq-brand-name">Consulting LLC</span>
      </Link>
      <nav className="mkq-nav-links" aria-label={c.navigation}>
        {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
        <a href={`mailto:${mkqCompany.email}?subject=${encodeURIComponent(c.contact.subject)}`}>{c.contactNav}</a>
      </nav>
      <Link to={portfolioHome(language)} className="mkq-nav-portfolio">{c.portfolio}</Link>
      <Link to={consultingPath(other)} className="mkq-language" lang={other} hrefLang={other}>{c.language}</Link>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="mkq-icon-button mkq-menu-trigger" aria-label={c.openMenu}><Menu aria-hidden="true" /></Button></Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="mkq-consulting mkq-menu-overlay" />
          <Dialog.Content lang={language} className="mkq-consulting mkq-menu-panel" aria-describedby={undefined}>
            <div className="mkq-menu-head"><Dialog.Title className="mkq-menu-title">MKQ Consulting LLC</Dialog.Title><Dialog.Close asChild><Button variant="ghost" size="icon" className="mkq-icon-button" aria-label={c.closeMenu}><X aria-hidden="true" /></Button></Dialog.Close></div>
            <nav className="mkq-menu-links" aria-label={c.mobileNavigation}>
              {links.map(link => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}<ArrowRight size={20} aria-hidden="true" /></a>)}
              <a href={`mailto:${mkqCompany.email}?subject=${encodeURIComponent(c.contact.subject)}`} onClick={() => setOpen(false)}>{c.contactNav}<ArrowRight size={20} aria-hidden="true" /></a>
            </nav>
            <div className="mkq-menu-meta">
              <Link to={portfolioHome(language)} onClick={() => setOpen(false)}>{c.portfolio}</Link>
              <Link to={consultingPath(other)} lang={other} hrefLang={other} onClick={() => setOpen(false)}>{c.language}</Link>
              <a href={`mailto:${mkqCompany.email}`}>{mkqCompany.email}</a>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  </header>;
}

export default function MkqConsulting({ language = 'en' }: { language?: PortfolioLanguage }) {
  const c = mkqConsultingData(language);
  const { hash } = useLocation();
  const projects = localizedProjects(language);
  const experience = translateData(careerFoundation, language);
  const mailto = `mailto:${mkqCompany.email}?subject=${encodeURIComponent(c.contact.subject)}`;

  useEffect(() => {
    const previousTitle = document.title;
    const previousLanguage = document.documentElement.lang;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;
    document.title = c.metadataTitle;
    document.documentElement.lang = language;
    if (description) description.content = c.metadataDescription;
    const frame = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      document.title = previousTitle;
      document.documentElement.lang = previousLanguage;
      if (description && previousDescription) description.content = previousDescription;
    };
  }, [language, c.metadataTitle, c.metadataDescription, hash]);

  return <div className="mkq-consulting" lang={language} id="mkq-top">
    <a href="#mkq-main" className="mkq-skip">{c.skip}</a>
    <MkqNavigation language={language} />
    <main id="mkq-main">
      <section className="mkq-hero" aria-labelledby="mkq-title">
        <div className="mkq-wrap mkq-hero-grid">
          <div className="mkq-hero-copy">
            <p className="mkq-label mkq-hero-eyebrow">{c.hero.eyebrow}</p>
            <h1 id="mkq-title">{c.hero.title}</h1>
            <p className="mkq-hero-intro">{c.hero.intro}</p>
            <div className="mkq-hero-actions">
              <Button asChild className="mkq-button mkq-button-primary"><a href={mailto}>{c.hero.primary}<ArrowRight size={18} aria-hidden="true" /></a></Button>
              <Button asChild variant="outline" className="mkq-button"><a href="#mkq-services">{c.hero.secondary}</a></Button>
            </div>
          </div>
          <aside className="mkq-hero-panel" aria-label={c.hero.panelLabel}>
            <div className="mkq-panel-top mkq-label"><span>{c.hero.panelLabel}</span><span>01—04</span></div>
            <h2>{c.hero.panelTitle}</h2>
            <ol className="mkq-panel-steps">{c.hero.panelSteps.map((step, index) => <li key={step}><span>0{index + 1}</span><span>{step}</span></li>)}</ol>
            <p className="mkq-panel-foot mkq-label">{c.hero.panelFoot}</p>
          </aside>
        </div>
        <div className="mkq-capability-strip"><ul className="mkq-wrap mkq-capability-list">{c.capabilities.map(item => <li key={item}>{item}</li>)}</ul></div>
      </section>

      <section id="mkq-services" className="mkq-section" aria-labelledby="mkq-services-title">
        <div className="mkq-wrap">
          <div className="mkq-section-head"><div><p className="mkq-label">{c.services.eyebrow}</p><h2 id="mkq-services-title">{c.services.title}</h2></div><p>{c.services.intro}</p></div>
          <div className="mkq-service-grid">{c.services.items.map((service, index) => {
            const Icon = serviceIcons[service.id];
            return <article className="mkq-service-card" key={service.id}>
              <div className="mkq-service-top"><span className="mkq-label">0{index + 1}</span><span className="mkq-service-icon"><Icon size={23} aria-hidden="true" /></span></div>
              <h3>{service.title}</h3><p>{service.description}</p>
              <ul className="mkq-deliverables">{service.deliverables.map(item => <li key={item}><Check size={16} aria-hidden="true" /><span>{item}</span></li>)}</ul>
            </article>;
          })}</div>
        </div>
      </section>

      <section className="mkq-delivery" aria-labelledby="mkq-delivery-title">
        <div className="mkq-wrap">
          <div className="mkq-delivery-head"><p className="mkq-label">{c.delivery.eyebrow}</p><h2 id="mkq-delivery-title">{c.delivery.title}</h2></div>
          <ol className="mkq-delivery-steps">{c.delivery.steps.map((step, index) => <li key={step.title}><span className="mkq-step-number mkq-label">0{index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
        </div>
      </section>

      <section id="mkq-work" className="mkq-section" aria-labelledby="mkq-work-title">
        <div className="mkq-wrap">
          <div className="mkq-section-head"><div><p className="mkq-label">{c.proof.eyebrow}</p><h2 id="mkq-work-title">{c.proof.title}</h2></div><p>{c.proof.intro}</p></div>
          <div className="mkq-project-grid">{projects.map((project, index) => {
            const screen = project.screens[0];
            return <article className="mkq-project" key={project.id}>
              <Link to={portfolioWork(language, project.id)} className="mkq-project-image"><img src={screen.src} alt={screen.alt} loading="lazy" decoding="async" /></Link>
              <div className="mkq-project-meta mkq-label"><span>0{index + 1} / {project.title}</span><span>{project.context}</span></div>
              <h3>{project.resultTitle}</h3><p className="mkq-project-summary">{project.summary}</p>
              {screen.sampleData && <p className="mkq-sample-note">{c.proof.sample}</p>}
              <div className="mkq-project-actions"><Link to={portfolioWork(language, project.id)}>{c.proof.caseStudy}<ArrowRight size={16} aria-hidden="true" /></Link><a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${c.proof.visit}: ${project.title}`}>{c.proof.visit}<ArrowUpRight size={16} aria-hidden="true" /></a></div>
            </article>;
          })}</div>
        </div>
      </section>

      <section id="mkq-government" className="mkq-government mkq-section" aria-labelledby="mkq-government-title">
        <div className="mkq-wrap">
          <div className="mkq-section-head"><div><p className="mkq-label">{c.defense.eyebrow}</p><h2 id="mkq-government-title">{c.defense.title}</h2></div><p>{c.defense.intro}</p></div>
          <div className="mkq-government-grid">
            <div className="mkq-capability-block"><h3>{c.defense.capabilitiesLabel}</h3><ul className="mkq-government-capabilities">{c.defense.capabilities.map(item => <li key={item}><Check size={17} aria-hidden="true" /><span>{item}</span></li>)}</ul></div>
            <div><h3 className="mkq-label">{c.defense.experienceLabel}</h3><div className="mkq-experience-list">{experience.map(item => <article className="mkq-experience-card" key={item.organization}><div className="mkq-experience-meta mkq-label"><span>{item.organization}</span><span>{item.years}</span></div><h3>{item.role}</h3><p>{item.perspective}</p></article>)}</div><p className="mkq-experience-note">{c.defense.experienceNote}</p></div>
          </div>
          <div className="mkq-procurement">
            <div className="mkq-naics"><h3>{c.defense.naicsLabel}</h3><dl className="mkq-naics-list">{mkqNaics.map(item => <div key={item.code}><dt>{item.code}</dt><dd>{item[language]}</dd></div>)}</dl></div>
            <dl className="mkq-registration">
              <div><dt>{c.defense.companyLabel}</dt><dd>{mkqCompany.name}</dd></div>
              <div><dt>{c.defense.foundedLabel}</dt><dd>{mkqCompany.founded}</dd></div>
              <div><dt>{c.defense.registrationLabel}</dt><dd>{c.defense.registrationValue}</dd></div>
              <Button asChild variant="outline" className="mkq-button"><a href={mailto}>{c.defense.cta}<ArrowRight size={17} aria-hidden="true" /></a></Button>
            </dl>
          </div>
        </div>
      </section>

      <section id="mkq-contact" className="mkq-contact mkq-section" aria-labelledby="mkq-contact-title">
        <div className="mkq-wrap mkq-contact-grid"><div><p className="mkq-label">{c.contact.eyebrow}</p><h2 id="mkq-contact-title">{c.contact.title}</h2></div><div className="mkq-contact-copy"><p>{c.contact.intro}</p><Button asChild className="mkq-button"><a href={mailto}>{c.contact.primary}<ArrowRight size={18} aria-hidden="true" /></a></Button></div></div>
      </section>
    </main>
    <footer className="mkq-footer"><div className="mkq-wrap mkq-footer-inner"><span>© {new Date().getFullYear()} {mkqCompany.name} · {c.footer}</span><div className="mkq-footer-links"><Link to={portfolioHome(language)}>{c.portfolio}</Link><a href={mkqCompany.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="#mkq-top">{c.backToTop} ↑</a></div></div></footer>
  </div>;
}
