export type PortfolioLanguage = 'en' | 'es';
export const portfolioHome = (language: PortfolioLanguage) => language === 'es' ? '/servicios' : '/';
export const portfolioWork = (language: PortfolioLanguage, id: string) => `${language === 'es' ? '/servicios' : ''}/work/${id}`;
export const archivedRoutes = ['/classic', '/case-studies', '/case-studies/soul-trains-eatery', '/insights', '/developer', '/capabilities'] as const;