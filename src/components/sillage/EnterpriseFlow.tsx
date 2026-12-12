import { enterpriseFlows } from './enterpriseFlows';
import { translateData, translator } from './localization';
import type { PortfolioLanguage } from './portfolioRoutes';

/** Compact inline pipeline shown inside "What I built" on each enterprise detail page. */
export default function EnterpriseFlow({ language, studyId }: { language: PortfolioLanguage; studyId: number }) {
  const t = translator(language);
  const flow = enterpriseFlows.find((item) => item.studyId === studyId);
  if (!flow) return null;
  const copy = translateData(flow, language);
  return (
    <figure className="sil-flow-inline">
      <figcaption className="sil-label">{t('System view')} / {copy.title}</figcaption>
      {copy.intake && <><p className="sil-label sil-flow-sub">{t('Data intake')}</p><ol className="sil-flow-intake" aria-label={t('Data intake')}>{copy.intake.map((item) => <li key={item}><strong>{item}</strong></li>)}</ol></>}
      {copy.intake && <p className="sil-label sil-flow-sub">{copy.title}</p>}
      <ol aria-label={copy.title}>
        {copy.steps.map((step) => <li key={step.label} title={step.detail}><strong>{step.label}</strong><span>{step.detail}</span></li>)}
      </ol>
      {copy.audiences && <><p className="sil-label sil-flow-sub">{t('Who it served')}</p><dl className="sil-flow-audiences">{copy.audiences.map((a) => <div key={a.label}><dt>{a.label}</dt><dd>{a.detail}</dd></div>)}</dl></>}
    </figure>
  );
}
