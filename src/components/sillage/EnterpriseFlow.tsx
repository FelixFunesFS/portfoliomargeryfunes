import * as Tabs from '@radix-ui/react-tabs';
import { enterpriseFlows, type EnterpriseFlow as EnterpriseFlowData } from './enterpriseFlows';
import { translateData, translator } from './localization';
import type { PortfolioLanguage } from './portfolioRoutes';

function FlowFigure({ flow, language }: { flow: EnterpriseFlowData; language: PortfolioLanguage }) {
  const copy = translateData(flow, language);
  return (
    <figure className="sil-flow-figure">
      <figcaption><strong>{copy.title}</strong><span>{copy.summary}</span></figcaption>
      <ol aria-label={copy.title}>
        {copy.steps.map((step, index) => (
          <li key={step.label}>
            <span className="sil-flow-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <strong>{step.label}</strong>
            <span>{step.detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export default function EnterpriseFlow({ language, studyId }: { language: PortfolioLanguage; studyId?: number }) {
  const t = translator(language);
  const singleFlow = enterpriseFlows.find((flow) => flow.studyId === studyId);
  return (
    <section className="sil-system-view" aria-label={t('Enterprise workflow diagrams')}>
      <div className="sil-system-heading"><p className="sil-label">{t('System views')}</p><p>{t('Simplified views of separate workflows, not internal system diagrams.')}</p></div>
      {singleFlow ? <FlowFigure flow={singleFlow} language={language} /> : (
        <Tabs.Root defaultValue="1" className="sil-flow-tabs">
          <Tabs.List className="sil-flow-tab-list" aria-label={t('Choose an enterprise workflow')}>
            {enterpriseFlows.map((flow) => <Tabs.Trigger key={flow.studyId} value={String(flow.studyId)} className="sil-flow-tab">{t(flow.tab)}</Tabs.Trigger>)}
          </Tabs.List>
          {enterpriseFlows.map((flow) => <Tabs.Content key={flow.studyId} value={String(flow.studyId)} className="sil-flow-panel"><FlowFigure flow={flow} language={language} /></Tabs.Content>)}
        </Tabs.Root>
      )}
    </section>
  );
}
