// Sillage design adaptation: Copyright (c) 2026 8B (https://8b.com). MIT notice in src/components/sillage/LICENSE.
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SillageNavigation from '@/components/sillage/SillageNavigation';
import EnterpriseFlow from '@/components/sillage/EnterpriseFlow';
import CareerRecognition from '@/components/sillage/CareerRecognition';
import { useSillageMotion } from '@/components/sillage/useSillageMotion';
import { enterpriseProjects } from '@/components/sillage/previewData';
import { translator } from '@/components/sillage/localization';
import { portfolioExperience, portfolioHome, type PortfolioLanguage } from '@/components/sillage/portfolioRoutes';
import '@/components/sillage/sillage.css';

const number = (index: number) => String(index + 1).padStart(2, '0');

/** Enterprise (Air Force / Boeing) drill-down built only from the owner's authored case-study fields. */
export default function SillageExperience({ language = 'en' }: { language?: PortfolioLanguage }) {
  const t = translator(language);
  const { studyId } = useParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const [paused] = useState(false);
  useSillageMotion(rootRef, paused, `${language}-exp-${studyId}`);
  const index = enterpriseProjects.findIndex((s) => String(s.id) === studyId);
  const study = enterpriseProjects[index];
  useEffect(() => {
    if (!study) return;
    const oldTitle = document.title; const oldLang = document.documentElement.lang;
    document.documentElement.lang = language;
    document.title = `${t(study.title)} | Margery Funes`;
    window.scrollTo(0, 0);
    return () => { document.title = oldTitle; document.documentElement.lang = oldLang; };
  }, [studyId, language]);
  if (!study) return <Navigate to={portfolioHome(language)} replace />;
  const total = enterpriseProjects.length;
  const previous = enterpriseProjects[(index - 1 + total) % total];
  const next = enterpriseProjects[(index + 1) % total];

  return (
    <div lang={language} className="sillage-preview sil-detail" id="sil-top" ref={rootRef}>
      <a className="sil-skip" href="#sil-main">{t('Skip to content')}</a>
      <SillageNavigation subpage language={language} />
      <main id="sil-main">
        <header className="sil-detail-head">
          <div className="sil-detail-crumbs sil-label">
            <Link to={{ pathname: portfolioHome(language), hash: '#sil-work' }} className="sil-inline"><ArrowLeft aria-hidden="true" size={16} />{t(' All work')}</Link>
            <span>{number(index)} / {t('Air Force + Boeing')}</span>
          </div>
          <h1>{t(study.title)}</h1>
          <dl className="sil-detail-facts">
            <div><dt className="sil-label">{t('My role')}</dt><dd>{t(study.myRole.title)}</dd></div>
            <div><dt className="sil-label">{t('Results')}</dt><dd>{study.keyOutcomes.map((o) => <span key={o} style={{ display: 'block' }}>{t(o)}</span>)}</dd></div>
            <div><dt className="sil-label">{t('Tools')}</dt><dd>{study.tools.join(' · ')}</dd></div>
          </dl>
        </header>
        <div className="sil-detail-body">
          <div className="sil-detail-story">
            <div><h2 className="sil-kicker">{t('The goal')}</h2><p>{t(study.projectGoal)}</p></div>
            <div><h2 className="sil-kicker">{t('The problem that mattered most')}</h2><p>{t(study.problem)}</p></div>
          </div>
          <div className="sil-detail-story">
            <div><h2 className="sil-kicker">{t('What I built')}</h2><p>{t(study.solution)}</p><EnterpriseFlow language={language} studyId={study.id} /><CareerRecognition organization="boeing" language={language} /></div>
            <div><h2 className="sil-kicker">{t('Constraints')}</h2><p>{t(study.limitations)}</p></div>
          </div>
        </div>
        <section className="sil-tab-panel" aria-labelledby="sil-exp-work">
          <h2 id="sil-exp-work" className="sil-tab-intro">{t('What I did')}</h2>
          <ol className="sil-journey">{study.myRole.responsibilities.map((r, i) => <li key={r}><span className="sil-num" aria-hidden="true">{number(i)}</span><p>{t(r)}</p></li>)}</ol>
          {study.reflection?.lessonsLearned && <div className="sil-detail-story" style={{ marginTop: 48 }}><div><h2 className="sil-kicker">{t('What I learned')}</h2><p>{t(study.reflection.lessonsLearned)}</p></div></div>}
        </section>
        <p className="sil-detail-note">{t('Experience, not organizational endorsement. Case studies describe workflows without exposing internal operational data.')}</p>
        <nav className="sil-pager" aria-label={t('More projects')}>
          <Link to={portfolioExperience(language, previous.id)}><span className="sil-label"><ArrowLeft aria-hidden="true" size={16} /> {t('Previous / ')}</span><strong>{t(previous.title)}</strong></Link>
          <Link to={portfolioExperience(language, next.id)}><span className="sil-label">{t('Next / ')} <ArrowRight aria-hidden="true" size={16} /></span><strong>{t(next.title)}</strong></Link>
        </nav>
      </main>
      <footer className="sil-footer sil-label"><span>© {new Date().getFullYear()} Margery Funes</span><a href="https://8b.com/templates/sillage/" target="_blank" rel="noopener noreferrer">{t('Design: 8B / Sillage')}</a></footer>
    </div>
  );
}
