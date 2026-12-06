import { useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { contactEmail } from './previewData';

const links = ['Work', 'Expertise', 'Approach', 'About', 'Contact'];

/** `subpage` turns the section anchors into links back to the main Sillage page. */
export default function SillageNavigation({ subpage = false }: { subpage?: boolean }) {
  const [open, setOpen] = useState(false);
  const item = (id: string, className: string | undefined, children: ReactNode, onClick?: () => void) => subpage
    ? <Link key={id} to={{ pathname: '/sillage-preview', hash: `#sil-${id}` }} className={className} onClick={onClick}>{children}</Link>
    : <a key={id} href={`#sil-${id}`} className={className} onClick={onClick}>{children}</a>;
  return (
    <header className="sil-navigation">
      <nav aria-label="Portfolio navigation" className="sil-nav-bar">
        {item('top', 'sil-label sil-home', <>MF<span aria-hidden="true">®</span><span className="sr-only"> Margery Funes, top of page</span></>)}
        <div className="sil-desktop-nav">{links.map((label) => item(label.toLowerCase(), 'sil-label', label))}</div>
        <Link to="/" className="sil-original sil-label">Original portfolio <ArrowUpRight aria-hidden="true" size={16} /></Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="sil-menu-toggle sil-control" aria-label="Open navigation"><Menu /></Button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="sillage-preview sil-menu-overlay" />
            <Dialog.Content className="sillage-preview sil-menu-panel" aria-describedby={undefined}>
              <div className="sil-menu-head"><Dialog.Title className="sil-label">Margery Funes</Dialog.Title><Dialog.Close asChild><Button variant="ghost" size="icon" className="sil-control" aria-label="Close navigation"><X /></Button></Dialog.Close></div>
              <nav aria-label="Mobile portfolio navigation">{links.map((label) => item(label.toLowerCase(), undefined, <>{label}<ArrowUpRight aria-hidden="true" /></>, () => setOpen(false)))}</nav>
              <a href={`mailto:${contactEmail}`} className="sil-email">{contactEmail}</a>
              <Link to="/" className="sil-label">Original portfolio ↗</Link>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </nav>
    </header>
  );
}
