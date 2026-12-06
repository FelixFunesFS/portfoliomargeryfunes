import { useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { contactEmail } from './previewData';
import { translator } from './localization';
import { portfolioHome, portfolioWork, type PortfolioTrack, type PortfolioLanguage } from './portfolioRoutes';

const links = ['Work', 'Expertise', 'Approach', 'About', 'Contact'];
export default function SillageNavigation({ subpage = false, language = 'en', projectId, track = 'ux' }: { subpage?: boolean; language?: PortfolioLanguage; projectId?: string; track?: PortfolioTrack }) {
  const [open, setOpen] = useState(false);
  const t = translator(language);
  const other = language === 'es' ? 'en' : 'es';
  const languageLink = projectId ? portfolioWork(other, projectId, track) : portfolioHome(other, track);
  const languageLabel = language === 'es' ? 'English' : 'Español';
  const item = (id: string, className: string | undefined, children: ReactNode, onClick?: () => void) => subpage
    ? <Link key={id} to={{ pathname: portfolioHome(language, track), hash: `#sil-${id}` }} className={className} onClick={onClick}>{children}</Link>
    : <a key={id} href={`#sil-${id}`} className={className} onClick={onClick}>{children}</a>;
  const tracks = <div className="sil-track-switch" role="group" aria-label={language === 'es' ? 'Portafolios' : 'Portfolio tracks'}>{(['ux', 'engineering'] as const).map(value => <Button asChild variant="ghost" className="sil-control sil-track-link" key={value}><Link to={projectId ? portfolioWork(language, projectId, value) : portfolioHome(language, value)} onClick={() => setOpen(false)} aria-current={track === value ? 'page' : undefined}>{value === 'ux' ? (language === 'es' ? 'UX y diseño' : 'UX & Design') : (language === 'es' ? 'Software y AI' : 'Software & AI')}</Link></Button>)}</div>;
  return (
    <header className="sil-navigation">
      <nav aria-label={t('Portfolio navigation')} className="sil-nav-bar">
        {item('top', 'sil-label sil-home', <>MF<span aria-hidden="true">®</span><span className="sr-only">{t(' Margery Funes, top of page')}</span></>)}
        <div className="sil-desktop-nav">{links.map(label => item(label.toLowerCase(), 'sil-label', t(label)))}</div>
        {tracks}
        <Link to={languageLink} lang={other} hrefLang={other} className="sil-language sil-label">{languageLabel}</Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="sil-menu-toggle sil-control" aria-label={t('Open navigation')}><Menu /></Button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="sillage-preview sil-menu-overlay" />
            <Dialog.Content lang={language} className="sillage-preview sil-menu-panel" aria-describedby={undefined}>
              <div className="sil-menu-head"><Dialog.Title className="sil-label">Margery Funes</Dialog.Title><Dialog.Close asChild><Button variant="ghost" size="icon" className="sil-control" aria-label={t('Close navigation')}><X /></Button></Dialog.Close></div>
              {tracks}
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
