import { useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { contactEmail } from './previewData';
import { translator } from './localization';
import { portfolioHome, portfolioWork, type PortfolioLanguage } from './portfolioRoutes';

const links = ['Work', 'Expertise', 'Approach', 'About', 'Contact'];
export default function SillageNavigation({ subpage = false, language = 'en', projectId }: { subpage?: boolean; language?: PortfolioLanguage; projectId?: string }) {
  const [open, setOpen] = useState(false);
  const t = translator(language);
  const other = language === 'es' ? 'en' : 'es';
  const languageLink = projectId ? portfolioWork(other, projectId) : portfolioHome(other);
  const languageLabel = language === 'es' ? 'English' : 'Español';
  const item = (id: string, className: string | undefined, children: ReactNode, onClick?: () => void) => subpage
    ? <Link key={id} to={{ pathname: portfolioHome(language), hash: `#sil-${id}` }} className={className} onClick={onClick}>{children}</Link>
    : <a key={id} href={`#sil-${id}`} className={className} onClick={onClick}>{children}</a>;
  return (
    <header className="sil-navigation">
      <nav aria-label={t('Portfolio navigation')} className="sil-nav-bar">
        {item('top', 'sil-label sil-home', <>MF<span aria-hidden="true">®</span><span className="sr-only">{t(' Margery Funes, top of page')}</span></>)}
        <div className="sil-desktop-nav">{links.map(label => item(label.toLowerCase(), 'sil-label', t(label)))}</div>
        <Link to={languageLink} lang={other} hrefLang={other} className="sil-language sil-label">{languageLabel}</Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="sil-menu-toggle sil-control" aria-label={t('Open navigation')}><Menu /></Button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="sillage-preview sil-menu-overlay" />
            <Dialog.Content lang={language} className="sillage-preview sil-menu-panel" aria-describedby={undefined}>
              <div className="sil-menu-head"><Dialog.Title className="sil-label">Margery Funes</Dialog.Title><Dialog.Close asChild><Button variant="ghost" size="icon" className="sil-control" aria-label={t('Close navigation')}><X /></Button></Dialog.Close></div>
              <nav aria-label={t('Mobile portfolio navigation')}>{links.map(label => item(label.toLowerCase(), undefined, <>{t(label)}<ArrowUpRight aria-hidden="true" /></>, () => setOpen(false)))}</nav>
              <a href={`mailto:${contactEmail}`} className="sil-email">{contactEmail}</a>
              <a href="https://github.com/felixfunesfs" target="_blank" rel="noopener noreferrer" className="sil-label">GitHub ↗</a>
              <Link to={languageLink} lang={other} hrefLang={other} className="sil-label" onClick={() => setOpen(false)}>{languageLabel} ↗</Link>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </nav>
    </header>
  );
}
