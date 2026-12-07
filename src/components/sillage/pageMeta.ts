import { localizedProjects, translator } from './localization';
import { engineeringCopy, inTrack } from './engineeringData';
import { enterpriseProjects } from './previewData';
import { mkqConsultingData } from './mkqConsultingData';
import { absoluteUrl, consultingPath, portfolioExperience, portfolioHome, portfolioWork, resumeRoute, type PortfolioLanguage } from './portfolioRoutes';

export interface PageMeta { path: string; lang: PortfolioLanguage; title: string; description: string; url: string }
const languages: PortfolioLanguage[] = ['en', 'es'];

/** The single metadata source for browser tabs and for the per-page HTML served to crawlers and share previews. */
export function allPageMeta(): PageMeta[] {
  return languages.flatMap(lang => {
    const es = lang === 'es';
    const t = translator(lang);
    const page = (path: string, title: string, description: string): PageMeta => ({ path, lang, title, description, url: absoluteUrl(path) });
    const eng = engineeringCopy(lang);
    const mkq = mkqConsultingData(lang);
    const projects = localizedProjects(lang);
    return [
      page(portfolioHome(lang), es ? 'Margery Funes | Investigación UX, diseño e ingeniería' : 'Margery Funes | UX research, design & engineering',
        es ? 'Margery Funes investiga, diseña y desarrolla software para operaciones de campo, aplicaciones en la nube y herramientas internas.' : 'Margery Funes researches, designs, and builds field operations software, cloud applications, and internal tools for real-world work.'),
      page(portfolioHome(lang, 'engineering'), `Margery Funes | ${eng.title}`, eng.intro),
      page(resumeRoute(lang), es ? 'Margery Funes | Currículum' : 'Margery Funes | Résumé',
        es ? 'Currículum de Margery Funes: investigación UX, diseño e ingeniería en MKQ Consulting LLC, la Fuerza Aérea y Boeing.' : 'Résumé of Margery Funes: UX research, design, and engineering at MKQ Consulting LLC, the U.S. Air Force, and Boeing.'),
      page(consultingPath(lang), mkq.metadataTitle, mkq.metadataDescription),
      ...projects.map(project => page(portfolioWork(lang, project.id), `${project.resultTitle} | ${project.title} | Margery Funes`, project.summary)),
      ...projects.filter(project => inTrack(project.id, 'engineering')).map(project => page(portfolioWork(lang, project.id, 'engineering'), `${project.resultTitle} | ${project.title} | Margery Funes`, project.summary)),
      ...enterpriseProjects.map(study => page(portfolioExperience(lang, study.id), `${t(study.title)} | Margery Funes`, study.keyOutcomes.map(t).join(' · '))),
    ];
  });
}

let cache: Map<string, PageMeta> | null = null;
export function pageMeta(pathname: string): PageMeta | undefined {
  cache ??= new Map(allPageMeta().map(meta => [meta.path, meta]));
  return cache.get(pathname.replace(/\/+$/, '') || '/');
}
