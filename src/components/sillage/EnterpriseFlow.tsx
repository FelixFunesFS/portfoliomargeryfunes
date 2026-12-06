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
      <ol aria-label={copy.title}>
        {copy.steps.map((step) => <li key={step.label} title={step.detail}><strong>{step.label}</strong><span>{step.detail}</span></li>)}
      </ol>
    </figure>
  );
}
