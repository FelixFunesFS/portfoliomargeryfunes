import { careerRecognition } from './previewData';
import { translator } from './localization';
import type { PortfolioLanguage } from './portfolioRoutes';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as Collapsible from '@radix-ui/react-collapsible';

/** Recognition is career-wide, separate from a case study's measured outcomes. */
export default function CareerRecognition({ organization, language }: { organization: 'airForce' | 'boeing'; language: PortfolioLanguage }) {
  const t = translator(language);
  const [open, setOpen] = useState(false);
  if (organization === 'airForce') {
    return <figure className="sil-recognition sil-recognition-quote">
      <blockquote><p>“{t(careerRecognition.airForce.quote)}”</p></blockquote>
      <figcaption className="sil-label">{t(careerRecognition.airForce.source)}</figcaption>
    </figure>;
  }
  return <aside className="sil-recognition" aria-label={t('Boeing career recognition')}>
    <p className="sil-label">{t('Career recognition')} / {t(careerRecognition.boeing.source)}</p>
    <p className="sil-recognition-summary">{t(careerRecognition.boeing.summary)}</p>
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <Collapsible.Trigger asChild>
        <Button variant="ghost" className="sil-control sil-recognition-trigger">
          {t(open ? 'Hide recognition details' : 'View 4 recognitions')}
          <ChevronDown size={16} aria-hidden="true" className={open ? 'sil-recognition-chevron is-open' : 'sil-recognition-chevron'} />
        </Button>
      </Collapsible.Trigger>
      <Collapsible.Content className="sil-recognition-documents">
        <p className="sil-image-note">{t('Summaries from the original certificates. Signatures and internal operational details omitted.')}</p>
        <ul>
          {careerRecognition.boeing.documents.map((document) => <li key={document.title}>
            <p className="sil-label">{t(document.program)}</p>
            <h4>{t(document.title)}</h4>
            <p>{t(document.summary)}</p>
          </li>)}
        </ul>
      </Collapsible.Content>
    </Collapsible.Root>
  </aside>;
}