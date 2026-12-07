import { careerRecognition } from './previewData';
import { translator } from './localization';
import type { PortfolioLanguage } from './portfolioRoutes';

/** Career-wide evidence: authored titles, direct certificate excerpts, no signatures. */
export default function CareerRecognition({ language }: { language: PortfolioLanguage }) {
  const t = translator(language);
  return <section id="sil-recognition" className="sil-recognition-section sil-section" aria-labelledby="sil-recognition-title">
    <header className="sil-recognition-heading">
      <div><p className="sil-label">{t('U.S. Air Force')} / {t(careerRecognition.boeing.source)}</p><h2 id="sil-recognition-title">{t('Recognition.')}</h2></div>
      <p className="sil-label">{t(careerRecognition.boeing.summary)}</p>
    </header>
    <figure className="sil-appraisal">
      <blockquote><p>“{t(careerRecognition.airForce.quote)}”</p></blockquote>
      <figcaption className="sil-label">{t(careerRecognition.airForce.source)}</figcaption>
    </figure>
    <ol className="sil-award-docket">
      {careerRecognition.boeing.documents.map((document, index) => <li key={document.title}>
        <div className="sil-award-meta"><span className="sil-label" aria-hidden="true">0{index + 1}</span><p className="sil-label">{t(document.program)}</p></div>
        <h3>{t(document.title)}</h3>
        <figure><blockquote><p>“{t(document.excerpt)}”</p></blockquote><figcaption className="sil-label">{t(document.authority)}</figcaption></figure>
      </li>)}
    </ol>
    <p className="sil-image-note">{t('Selected certificate excerpts; omissions marked […]. Signatures and internal operational details omitted. Spanish excerpts are translations.')}</p>
  </section>;
}