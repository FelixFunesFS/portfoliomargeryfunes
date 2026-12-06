import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { contactEmail } from './previewData';

const links = ['Work', 'Expertise', 'Approach', 'About', 'Contact'];
export default function SillageNavigation() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sil-navigation">
      <nav aria-label="Portfolio navigation" className="sil-nav-bar">
        <a href="#sil-top" className="sil-label sil-home">MF<span aria-hidden="true">®</span></a>
        <div className="sil-desktop-nav">{links.map((label) => <a key={label} href={`#sil-${label.toLowerCase()}`} className="sil-label">{label}</a>)}</div>
        <Link to="/classic" className="sil-original sil-label">Original portfolio <ArrowUpRight aria-hidden="true" size={16} /></Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="sil-menu-toggle sil-control" aria-label="Open navigation"><Menu /></Button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="sillage-preview sil-menu-overlay" />
            <Dialog.Content className="sillage-preview sil-menu-panel" aria-describedby={undefined}>
              <div className="sil-menu-head"><Dialog.Title className="sil-label">Margery Funes</Dialog.Title><Dialog.Close asChild><Button variant="ghost" size="icon" className="sil-control" aria-label="Close navigation"><X /></Button></Dialog.Close></div>
              <nav aria-label="Mobile portfolio navigation">{links.map((label) => <a key={label} href={`#sil-${label.toLowerCase()}`} onClick={() => setOpen(false)}>{label}<ArrowUpRight aria-hidden="true" /></a>)}</nav>
              <a href={`mailto:${contactEmail}`} className="sil-email">{contactEmail}</a>
              <Link to="/classic" className="sil-label">Original portfolio ↗</Link>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </nav>
    </header>
  );
}