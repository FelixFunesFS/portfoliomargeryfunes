// Sillage design adaptation: Copyright (c) 2026 8B (https://8b.com).
// MIT notice is retained in src/components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import c17Photo from '@/assets/c17-charleston-hangar.jpg.asset.json';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import SelectedWork from '@/components/sillage/SelectedWork';
import { desktopPreviews, mobilePreviews, resolveDesktopPreview, resolveMobilePreview, type DesktopPreview, type MobilePreview } from '@/components/sillage/mobilePreview';
import MobileDirections, { MobileProjectDeck } from '@/components/sillage/MobileDirections';
import CareerRecognition from '@/components/sillage/CareerRecognition';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import { careerFoundation, contactEmail, contactLinkedIn, education, enterpriseProjects, funFacts, priorEducation, selectedCredentials, services } from '@/components/sillage/previewData';
import { localizedProjects, translator, translateData } from '@/components/sillage/localization';
import { portfolioExperience, portfolioHome, portfolioWork, type PortfolioLanguage } from '@/components/sillage/portfolioRoutes';
import familyPhoto from '@/assets/margery-daughters-macaws.jpg.asset.json';
import fishingPhoto from '@/assets/margery-catch-fish.jpg.asset.json';
import craterPhoto from '@/assets/crater-rim-peace.jpg.asset.json';
import profilePhoto from '@/assets/margery-macaws.jpg.asset.json';
import '@/components/sillage/sillage.css';
import { Wordmark } from '@/components/sillage/MobileDirections';

export default function SillagePreview({ language = 'en' }: { language?: PortfolioLanguage }) {
  const t = translator(language);
  const disciplines = t('UX research + design + engineering');
  const offerings = t('Field workflows + cloud applications + internal tools');
  const { hash } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const mobilePreview = resolveMobilePreview(searchParams.get('mobile-preview'));
  const desktopPreview = resolveDesktopPreview(searchParams.get('desktop-preview'));
  const [activeCard, setActiveCard] = useState(-1);
  const choosePreview = (variant: MobilePreview | DesktopPreview, key = 'mobile-preview') => {
    const next = new URLSearchParams(searchParams);
    next.set(key, variant);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };
  const selectedProjects = localizedProjects(language);
  const copy = translateData({ careerFoundation, education, funFacts, priorEducation, selectedCredentials, services }, language);
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useSillageMotion(rootRef, motionPaused, language);
  const featured = selectedProjects.find((project) => project.id === 'soul-trains');
  useEffect(() => {
    const oldLanguage = document.documentElement.lang;
    document.documentElement.lang = language;
    // Project pages link back to a section, so honor the hash before defaulting to the top.
    // Wait until the departing dialog has restored focus before positioning the new page.
    const frame = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    });
    return () => { cancelAnimationFrame(frame); document.documentElement.lang = oldLanguage; };
  }, [language, hash]);

  return (
    <div className="sillage-preview" lang={language} id="sil-top" ref={rootRef} data-mobile-preview={mobilePreview} data-desktop-preview={desktopPreview}>
      <a className="sil-skip" href="#sil-main">{t('Skip to content')}</a>
      <SillageNavigation language={language} />
      <div className="sil-preview-chooser" role="group" aria-label={language === 'es' ? 'Comparar diseños móviles' : 'Mobile layout comparison'}>
        {mobilePreviews.map((variant) => <Button key={variant} variant="ghost" className="sil-control" aria-pressed={mobilePreview === variant} onClick={() => choosePreview(variant)}>
          {({ editorial: 'Editorial', visual: 'Visual', artifact: language === 'es' ? '01 / Producto' : '01 / Artifact', recruiter: language === 'es' ? '02 / Reclutador' : '02 / Recruiter', bespoke: language === 'es' ? '03 / A medida' : '03 / Bespoke', tracks: language === 'es' ? '04 / Rutas' : '04 / Tracks' })[variant]}
        </Button>)}
      </div>
      <div className="sil-desktop-chooser" role="group" aria-label={language === 'es' ? 'Comparar portadas de escritorio' : 'Desktop hero comparison'}>
        {desktopPreviews.map((variant) => <Button key={variant} variant="ghost" className="sil-control" aria-pressed={desktopPreview === variant} onClick={() => choosePreview(variant, 'desktop-preview')}>
          {({ single: language === 'es' ? 'Pantalla única' : 'Single screen', fan: language === 'es' ? 'A / Abanico fijo' : 'A / Steady fan', spread: language === 'es' ? 'B / Abanico al desplazar' : 'B / Scroll spread' })[variant]}
        </Button>)}
      </div>
      <main id="sil-main">
        <MobileDirections variant={mobilePreview} language={language} featured={featured} projects={selectedProjects} />
        <section className="sil-hero" aria-labelledby="sil-name">
          <h1 id="sil-name" className="sil-name"><span className="sr-only">{t('Margery Funes. UX research, design, and engineering for the tools teams run their day on.')}</span><Wordmark /></h1>
          <div className="sil-hero-info">
            <p className="sil-label sil-hero-disciplines"><span className="sil-desktop-positioning">{disciplines}</span><span className="sil-mobile-positioning">{disciplines.split(' + ').join(' · ')}</span></p>
            <p className="sil-label sil-desktop-positioning">{offerings}</p>
            <div className="sil-hero-actions"><a href="#sil-work" className="sil-label sil-inline">{t('See the work ')}<ArrowDown aria-hidden="true" size={16} /></a><Button variant="ghost" size="icon" className="sil-control sil-motion-toggle" aria-label={motionPaused ? t('Resume animations') : t('Pause animations')} title={motionPaused ? t('Resume animations') : t('Pause animations')} aria-pressed={motionPaused} onClick={() => setMotionPaused((value) => !value)}>{motionPaused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}</Button></div>
          </div>
          {featured && desktopPreview !== 'single' && (() => { const fan = selectedProjects.slice(0, 4); const shown = fan[activeCard] ?? fan[0]; return <figure className="sil-hero-media"><div className="sil-hero-window sil-hero-fan" onMouseLeave={() => setActiveCard(-1)}>
            {fan.map((project, index) => <Link key={project.id} to={portfolioWork(language, project.id)} className="sil-fan-card" style={{ ['--i' as string]: index }} data-active={index === activeCard || undefined} onMouseEnter={() => setActiveCard(index)} onFocus={() => setActiveCard(index)} aria-label={language === 'es' ? `Ver ${project.title}` : `View ${project.title}`}>
              <img src={project.screens[0].src} alt={project.screens[0].alt} {...(index ? { loading: 'lazy' as const } : { fetchpriority: 'high' })} />
            </Link>)}
          </div><figcaption aria-live="polite"><span className="sil-label">{shown.title} / {shown.resultTitle}</span><Link to={portfolioWork(language, shown.id)} aria-label={language === 'es' ? `Ver detalles de ${shown.title}` : `Read the ${shown.title} breakdown`}><ArrowUpRight aria-hidden="true" size={22} /></Link></figcaption></figure>; })()}
          {featured && desktopPreview === 'single' && <figure className="sil-hero-media"><div className="sil-hero-window"><img src={featured.screens[0].src} alt={featured.screens[0].alt} {...{ fetchpriority: 'high' }} /></div><figcaption><span className="sil-label">{featured.title} / {featured.resultTitle}</span><Link to={portfolioWork(language, featured.id)} aria-label={language === 'es' ? `Ver detalles de ${featured.title}` : `Read the ${featured.title} breakdown`}><ArrowUpRight aria-hidden="true" size={22} /></Link></figcaption></figure>}
        </section>

        <section className="sil-intro sil-section" aria-labelledby="sil-positioning">
          <p className="sil-label">{t('What I do')}</p>
          <h2 id="sil-positioning">{t('Tools teams run their day on.')}</h2>
          <p className="sil-mobile-positioning sil-intro-offerings">{offerings.split(' + ').map((offering, index) => <span key={offering}>{index > 0 && <span aria-hidden="true"> · </span>}{offering}</span>)}</p>
          <div className="sil-intro-copy">
            <p>{t('I spend time on the ground seeing where schedules slip, where handoffs break down, where data gets lost, and where workarounds start. Then I map the edge cases and build focused, resilient tools that reduce manual errors and give teams their time back.')}</p>
          </div>
          <div className="sil-verbs sil-label"><span>{t('Listen')}</span><span>{t('Map')}</span><span>{t('Design')}</span><span>{t('Build')}</span><span>{t('Test')}</span><span>{t('Refine')}</span></div>
        </section>

        <section id="sil-work" className="sil-work" aria-labelledby="sil-work-title">
          <div className="sil-section sil-section-head"><h2 id="sil-work-title">{t('Selected')}{' '}<br />{t('work.')}</h2><p>{t('Four live apps for real businesses. Each one opens with the problem that mattered most and what I decided to do about it.')}</p></div>
          <div className="sil-standard-work"><SelectedWork projects={selectedProjects} language={language} /></div>
          {mobilePreview === 'recruiter' && <MobileProjectDeck projects={selectedProjects} language={language} />}
          <div id="sil-corporate" className="sil-divider">
            <img className="sil-divider-photo" src={c17Photo.url} width={1920} height={1280} loading="lazy" decoding="async" alt={language === 'es' ? 'Dos aviones C-17 de Charleston en un hangar al atardecer.' : 'Two Charleston C-17 aircraft in a hangar at sunset.'} />
            <div className="sil-divider-copy">
              <h3 className="sil-divider-line">{t('Systems at scale.')}<br />{t('Tested in operations.')}</h3>
            </div>
          </div>
          <div className="sil-enterprise sil-section">
            <div>
              <p className="sil-label">{t('Air Force + Boeing / Where I learned it')}</p>
              <h3>{t('Schedules, records,')}<br />{t('and the next change.')}</h3>
              <div className="sil-career-foundation">{copy.careerFoundation.map((item) => <article key={item.organization}><p className="sil-label">{item.years} / {item.organization}</p><h4>{item.role}</h4><p>{item.perspective}</p></article>)}</div>
            </div>
            <div className="sil-enterprise-cases">
              <p className="sil-label">{t('Enterprise case studies')}</p>
              <div className="sil-enterprise-list">
                {enterpriseProjects.map((study) => <Link to={portfolioExperience(language, study.id)} key={study.id} className="sil-enterprise-link">
                  <span className="sil-enterprise-link-copy">
                    <span className="sil-enterprise-role sil-label">{t(study.myRole.title)}</span>
                    <strong className="sil-enterprise-title">{t(study.title)}</strong>
                    <ul className="sil-enterprise-outcomes" aria-label={t('Results')}>{study.keyOutcomes.map((outcome) => <li key={outcome}>{t(outcome)}</li>)}</ul>
                  </span>
                  <ArrowUpRight aria-hidden="true" size={24} />
                </Link>)}
              </div>
            </div>
          </div>
        </section>

        <CareerRecognition language={language} />
        <section id="sil-education" className="sil-credentials" aria-labelledby="sil-credentials-title">
          <div className="sil-education">
            <h2 id="sil-credentials-title" className="sil-label">{t('Education & certifications')}</h2>
            <div className="sil-education-record">
              <h3>{copy.education.institution}</h3>
              <p>{copy.education.program} · {copy.education.pathway}</p>
              <p className="sil-label sil-education-status">{copy.education.status}</p>
            </div>
            <div className="sil-education-record">
              <h3>{copy.priorEducation.institution}</h3>
              <p>{copy.priorEducation.credential}</p>
              <p className="sil-label sil-education-status">{copy.priorEducation.status}</p>
            </div>
          </div>
          <ul className="sil-credential-list" aria-label={t('Selected certifications')}>
            {copy.selectedCredentials.map((credential) => <li key={`${credential.issuer}-${credential.name}`}><span className="sil-label">{credential.issuer}</span><span>{credential.name}</span></li>)}
          </ul>
        </section>

        <section id="sil-expertise" className="sil-expertise sil-section" aria-labelledby="sil-expertise-title">
          <div className="sil-expertise-body">
            <div className="sil-expertise-aside">
              <div className="sil-expertise-intro">
                <p className="sil-label">{t('How I work')}</p>
                <h2 id="sil-expertise-title">{t('Research, design')}<br />{t('& engineering.')}</h2>
                <p className="sil-expertise-summary">{t('Carrying projects from discovery to release, or embedding within a team to bring clarity to decisions, handoffs, and edge cases.')}</p>
              </div>
              <img className="sil-profile-portrait" src={profilePhoto.url} width={768} height={777} loading="lazy" decoding="async" alt={t('Margery smiling with colorful macaws.')} />
            </div>
            <div className="sil-service-rows">{copy.services.map((service) => <article className="sil-service" key={service.title}><div className="sil-service-title"><h3>{service.title}</h3></div><p>{service.description}</p><ul className="sil-methods sil-label">{service.methods.map((method) => <li key={method}>{method}</li>)}</ul><p className="sil-deliverable"><span className="sil-label">{t('Deliverables / ')}</span>{service.output}</p></article>)}</div>
          </div>
        </section>


        <section id="sil-about" className="sil-about sil-section" aria-labelledby="sil-about-title">
          <div><p className="sil-label">{t('About / Margery Funes')}</p><h2 id="sil-about-title">{t('Planner first.')}<br />{t('Builder now.')}</h2>
            <p className="sil-about-story">{t('Before software, I was a C-17 maintenance planner and documentation specialist in the Air Force, then worked on C-17 engine maintenance records with Boeing. The job was keeping maintenance from going overdue and keeping schedules and data accurate while aircraft broke and plans changed. When I saw the same steps repeat, I learned the rules behind them and automated them. I still work that way.')}</p>
          </div>
          <div className="sil-about-copy">
            <h3 className="sil-kicker sil-facts-title">{t('Off the clock')}</h3>
            <ul className="sil-facts">{copy.funFacts.map((fact, index) => <li key={fact}><span className="sil-label" aria-hidden="true">0{index + 1}</span><span>{fact}</span></li>)}</ul>
            <div className="sil-about-links"><Link to={portfolioHome(language === 'es' ? 'en' : 'es')} className="sil-text-link" lang={language === 'es' ? 'en' : 'es'}>{language === 'es' ? 'View in English' : 'Servicios en español'} <ArrowUpRight aria-hidden="true" size={18} /></Link></div>
          </div>
          <div className="sil-about-photos" role="region" aria-label={t('Life off the clock')} tabIndex={0}>
            <figure><img src={familyPhoto.url} width={768} height={1024} loading="lazy" decoding="async" alt={t('Margery with her twin daughters and colorful macaws.')} /><figcaption className="sil-label">{t('My twin daughters & me')}</figcaption></figure>
            <figure><img src={fishingPhoto.url} width={768} height={1366} loading="lazy" decoding="async" alt={t('Margery holding her catch on a fishing boat.')} /><figcaption className="sil-label">{t('Out fishing')}</figcaption></figure>
            <figure><img src={craterPhoto.url} width={768} height={1025} loading="lazy" decoding="async" alt={t('Two travelers overlooking a volcanic crater in El Salvador, raising peace signs.')} /><figcaption className="sil-label">{t('Climbed Volcán Izalco, El Salvador')}</figcaption></figure>
          </div>
        </section>

        <section id="sil-contact" className="sil-contact sil-section" aria-labelledby="sil-contact-title"><div className="sil-label sil-contact-top"><span>{t('Have a problem worth solving?')}</span><span>{t('Charleston, South Carolina')}</span></div><h2 id="sil-contact-title">{t('Let’s make')}<br />{t('it work.')}</h2><a className="sil-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}<ArrowRight aria-hidden="true" /></a><div className="sil-contact-bottom"><a href={contactLinkedIn} target="_blank" rel="noopener noreferrer" className="sil-text-link">{t('LinkedIn')}</a><a href="https://github.com/felixfunesfs" target="_blank" rel="noopener noreferrer" className="sil-text-link">{t('GitHub')}</a><a href="#sil-top" className="sil-text-link">{t('Back to top ↑')}</a></div></section>
      </main>
      <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">{t('Design: 8B / Sillage')}</a></footer>
    </div>
  );
}
