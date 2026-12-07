import type { PortfolioLanguage, PortfolioTrack } from './portfolioRoutes';

export function navigationChapters(language: PortfolioLanguage, track: PortfolioTrack) {
  const es = language === 'es';
  return [
    { id: 'work', label: es ? 'Pequeñas empresas' : 'Small Business', sections: ['sil-work'] },
    { id: 'corporate', label: es ? 'Corporativo y defensa' : 'Corporate & Defense', sections: ['sil-corporate'] },
    { id: 'recognition', label: es ? 'Reconocimientos' : 'Recognition', sections: ['sil-recognition'] },
    { id: 'education', label: es ? 'Educación' : 'Education', sections: ['sil-education'] },
    { id: 'expertise', label: es ? 'Cómo trabajo' : 'How I Work', sections: ['sil-expertise', 'sil-approach'] },
    ...(track === 'ux' ? [{ id: 'about', label: es ? 'Sobre mí' : 'About', sections: ['sil-about'] }] : []),
    { id: 'contact', label: es ? 'Contacto' : 'Contact', sections: ['sil-contact'] },
  ];
}

/** Use measured section positions, not data order: tracks have different reading sequences. */
export function activeNavigationChapter(positions: { id: string; top: number }[], readingLine: number) {
  return positions.filter(position => position.top <= readingLine)
    .sort((a, b) => b.top - a.top)[0]?.id ?? null;
}