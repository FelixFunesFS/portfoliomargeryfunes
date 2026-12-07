import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { contactEmail } from './previewData';
import { translator } from './localization';
import { consultingPath, portfolioHome, portfolioWork, type PortfolioTrack, type PortfolioLanguage } from './portfolioRoutes';
import { activeNavigationChapter, navigationChapters } from './navigationChapters';
import { resumePath } from './resumeData';
import { inTrack } from './engineeringData';

export default function SillageNavigation({ subpage = false, language = 'en', projectId, track = 'ux', resume = false }: { subpage?: boolean; language?: PortfolioLanguage; projectId?: string; track?: PortfolioTrack; resume?: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const chapters = navigationChapters(language, track);
  const t = translator(language);
  useEffect(() => {
    if (subpage) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = headerRef.current?.closest('.sillage-preview');
      if (!root) return;
      const positions = navigationChapters(language, track).flatMap(chapter => chapter.sections.flatMap(id => {
        const section = root.querySelector<HTMLElement>(`#${id}`);
        return section ? [{ id: chapter.id, top: section.getBoundingClientRect().top }] : [];
      }));
      setActive(activeNavigationChapter(positions, (headerRef.current?.getBoundingClientRect().bottom ?? 60) + 80));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    const root = headerRef.current?.closest('.sillage-preview');
    if (root) observer.observe(root);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [language, track, subpage]);
  const other = language === 'es' ? 'en' : 'es';
  const languageLink = resume ? resumePath(other) : projectId ? portfolioWork(other, projectId, track) : portfolioHome(other, track);
  const languageLabel = language === 'es' ? 'English' : 'Español';
  const item = (id: string, target: string, className: string | undefined, children: ReactNode, onClick?: () => void) => subpage
    ? <Button asChild variant="ghost" className={className} key={id}><a href={`${portfolioHome(language, track)}#${target}`} onClick={onClick}>{children}</a></Button>
    : <Button asChild variant="ghost" className={className} key={id}><a href={`#${target}`} aria-current={active === id ? 'location' : undefined} onClick={onClick}>{children}</a></Button>;
  const tracks = <div className="sil-track-switch" role="group" aria-label={language === 'es' ? 'Portafolios' : 'Portfolio tracks'}>{(['ux', 'engineering'] as const).map(value => <Button asChild variant="ghost" className="sil-control sil-track-link" key={value}><Link to={projectId && inTrack(projectId, value) ? portfolioWork(language, projectId, value) : { pathname: portfolioHome(language, value), hash: projectId ? '#sil-work' : '' }} onClick={() => setOpen(false)} aria-current={track === value ? 'page' : undefined}>{value === 'ux' ? (language === 'es' ? 'UX y diseño' : 'UX & Design') : (language === 'es' ? 'Software y AI' : 'Software & AI')}</Link></Button>)}</div>;
  return (
    <header className="sil-navigation" ref={headerRef}>
      <nav aria-label={t('Portfolio navigation')} className="sil-nav-bar">
        {item('top', 'sil-top', 'sil-label sil-home sil-control', <>MF<span className="sr-only">{t(' Margery Funes, top of page')}</span></>)}
        <div className="sil-desktop-nav">{chapters.map(chapter => item(chapter.id, chapter.target, 'sil-label sil-chapter-link sil-control', chapter.label))}</div>
        {!subpage && <Button variant="ghost" className="sil-current-chapter sil-control" onClick={() => setOpen(true)} aria-label={language === 'es' ? 'Abrir capítulos de la página' : 'Open page chapters'} aria-haspopup="dialog"><span aria-hidden="true">/</span><span>{chapters.find(chapter => chapter.id === active)?.label ?? (language === 'es' ? 'Portafolio' : 'Portfolio')}</span><ChevronDown size={14} aria-hidden="true" /></Button>}
        {tracks}
        <Button asChild variant="ghost" className="sil-control sil-resume-nav"><Link to={resumePath(language)} aria-current={resume ? 'page' : undefined}>{language === 'es' ? 'CV' : 'Résumé'}</Link></Button>
        <Button asChild variant="ghost" className="sil-control sil-resume-nav"><Link to={consultingPath(language)}>MKQ</Link></Button>
        <Link to={languageLink} lang={other} hrefLang={other} className="sil-language sil-label">{languageLabel}</Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="sil-menu-toggle sil-control" aria-label={t('Open navigation')}><Menu /></Button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="sillage-preview sil-menu-overlay" />
            <Dialog.Content lang={language} className="sillage-preview sil-menu-panel" aria-describedby={undefined}>
              <div className="sil-menu-head"><Dialog.Title className="sil-label">Margery Funes</Dialog.Title><Dialog.Close asChild><Button variant="ghost" size="icon" className="sil-control" aria-label={t('Close navigation')}><X /></Button></Dialog.Close></div>
              {tracks}
              <nav aria-label={t('Mobile portfolio navigation')}>{chapters.map(chapter => item(chapter.id, chapter.target, 'sil-control sil-chapter-link', <>{chapter.label}<ArrowUpRight aria-hidden="true" /></>, () => setOpen(false)))}</nav>
              <Button asChild variant="ghost" className="sil-control sil-text-link"><Link to={resumePath(language)} onClick={() => setOpen(false)} aria-current={resume ? 'page' : undefined}>{language === 'es' ? 'Currículum' : 'Résumé'}<ArrowUpRight size={18} aria-hidden="true" /></Link></Button>
              <Button asChild variant="ghost" className="sil-control sil-text-link"><Link to={consultingPath(language)} onClick={() => setOpen(false)}>MKQ Consulting LLC<ArrowUpRight size={18} aria-hidden="true" /></Link></Button>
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
