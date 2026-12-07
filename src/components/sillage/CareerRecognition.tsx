import { careerRecognition } from './previewData';
import { translator } from './localization';
import type { PortfolioLanguage } from './portfolioRoutes';

/** Recognition is career-wide, separate from a case study's measured outcomes. */
export default function CareerRecognition({ organization, language }: { organization: 'airForce' | 'boeing'; language: PortfolioLanguage }) {
  const t = translator(language);
  if (organization === 'airForce') {
    return <figure className="sil-recognition sil-recognition-quote">
      <blockquote><p>“{t(careerRecognition.airForce.quote)}”</p></blockquote>
      <figcaption className="sil-label">{t(careerRecognition.airForce.source)}</figcaption>
    </figure>;
  }
  return <aside className="sil-recognition" aria-label={t('Boeing career recognition')}>
    <p className="sil-label">{t('Career recognition')} / {t(careerRecognition.boeing.source)}</p>
    <p className="sil-recognition-summary">{t(careerRecognition.boeing.summary)}</p>
    <div className="sil-recognition-documents">
      <ul>
        {careerRecognition.boeing.documents.map((document) => <li key={document.title}>
          <p className="sil-label">{t(document.program)}</p>
          <h4>{t(document.title)}</h4>
          <p>{t(document.summary)}</p>
        </li>)}
      </ul>
      <p className="sil-image-note">{t('Certificate summaries. Signatures and internal operational details omitted.')}</p>
    </div>
  </aside>;
}