export type PortfolioLanguage = 'en' | 'es';
export type PortfolioTrack = 'ux' | 'engineering';
export const portfolioHome = (language: PortfolioLanguage, track: PortfolioTrack = 'ux') => `${language === 'es' ? '/servicios' : ''}${track === 'engineering' ? '/engineering' : ''}` || '/';
export const portfolioWork = (language: PortfolioLanguage, id: string, track: PortfolioTrack = 'ux') => `${language === 'es' ? '/servicios' : ''}${track === 'engineering' ? '/engineering' : ''}/work/${id}`;
export const archivedRoutes = ['/classic', '/case-studies', '/case-studies/soul-trains-eatery', '/insights', '/developer', '/capabilities'] as const;export const portfolioExperience = (language: PortfolioLanguage, id: number | string) => `${language === 'es' ? '/servicios' : ''}/experience/${id}`;
