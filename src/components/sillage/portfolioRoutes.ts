export type PortfolioLanguage = 'en' | 'es';
export type PortfolioTrack = 'ux' | 'engineering';
export const portfolioHome = (language: PortfolioLanguage, track: PortfolioTrack = 'ux') => `${language === 'es' ? '/servicios' : ''}${track === 'engineering' ? '/engineering' : ''}` || '/';
export const portfolioWork = (language: PortfolioLanguage, id: string, track: PortfolioTrack = 'ux') => `${language === 'es' ? '/servicios' : ''}${track === 'engineering' ? '/engineering' : ''}/work/${id}`;
export const consultingPath = (language: PortfolioLanguage) => language === 'es' ? '/servicios/consulting' : '/consulting';
export const archivedRoutes = ['/classic', '/case-studies', '/case-studies/soul-trains-eatery', '/insights', '/developer', '/capabilities'] as const;
export const portfolioExperience = (language: PortfolioLanguage, id: number | string) => `${language === 'es' ? '/servicios' : ''}/experience/${id}`;

export const siteOrigin = 'https://margeryfunes.com';
export const absoluteUrl = (path: string) => `${siteOrigin}${path === '/' ? '/' : path}`;
export const resumeRoute = (language: PortfolioLanguage) => language === 'es' ? '/servicios/resume' : '/resume';
/** Router patterns built by the same helpers as every link, so a moved page moves its links too. */
export const routePatterns = (language: PortfolioLanguage) => ({
  home: portfolioHome(language),
  engineering: portfolioHome(language, 'engineering'),
  work: portfolioWork(language, ':projectId'),
  engineeringWork: portfolioWork(language, ':projectId', 'engineering'),
  experience: portfolioExperience(language, ':studyId'),
  resume: resumeRoute(language),
  consulting: consultingPath(language),
});
