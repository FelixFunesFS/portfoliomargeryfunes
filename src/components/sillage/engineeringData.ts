import type { PortfolioLanguage, PortfolioTrack } from './portfolioRoutes';

/** Curated from PROJECT_EVIDENCE.md; the underlying project records stay shared. */
export const engineeringProjectIds = ['soul-trains', 'campout', 'ernest', 'drake'] as const;
export const inTrack = (id: string, track: PortfolioTrack) => track === 'ux' || (engineeringProjectIds as readonly string[]).includes(id);
/** One ordered roster per track, used by the landing hero, cards, and the detail pager alike. */
export const trackProjects = <T extends { id: string }>(projects: T[], track: PortfolioTrack) => track === 'ux' ? projects : engineeringProjectIds.flatMap(id => projects.filter(project => project.id === id));
export const engineeringCopy = (language: PortfolioLanguage) => language === 'es' ? {
  title: 'Desarrollo de software y AI aplicada',
  intro: 'Desarrollo software para operaciones de campo, aplicaciones en la nube y herramientas internas. Me concentro en las reglas, los datos y lo que pasa cuando algo falla.',
  work: 'Sistemas en uso.', workIntro: 'Cuatro proyectos: recuperación sin conexión, reservas concurrentes, cálculos compartidos y coordinación de pagos.',
  inspect: 'Ver implementación', recovery: 'Casos límite', sample: 'Pantalla con datos de ejemplo.',
  expertise: 'Del código al trabajo diario.', expertiseIntro: 'Conecto interfaces con reglas de negocio, bases de datos, APIs REST y eventos por webhooks. Puedo llevar una implementación o contribuir dentro de un equipo.',
  ai: 'AI aplicada y automatización.', aiIntro: 'Uso scripts cuando una regla clara resuelve la tarea. Cuando la AI ayuda, mantengo el resultado revisable y compruebo lo que produce.',
  aiNote: 'Estos proyectos muestran automatización basada en reglas. La integración de AI es una capacidad que ofrezco, no un resultado que atribuyo a estas aplicaciones.',
  foundation: 'Donde aprendí a automatizar.', foundationIntro: 'Empecé diseñando flujos para que TI los desarrollara. En Boeing, desarrollé la base de ISEMS, conecté tareas y traspasos entre secciones y orienté a dos ingenieros en su mejora.',
  contact: 'Hablemos del próximo sistema.', github: 'GitHub', more: 'Ver experiencia',
} : {
  title: 'Software & applied AI engineering',
  intro: 'I build field operations software, cloud applications, and internal tools. I focus on the rules, the data, and what happens when something fails.',
  work: 'Systems in use.', workIntro: 'Four projects: offline recovery, concurrent booking, shared calculations, and payment coordination.',
  inspect: 'Explore the implementation', recovery: 'Edge cases', sample: 'Screen shown with sample data.',
  expertise: 'From code to daily work.', expertiseIntro: 'I connect interfaces to business rules, databases, REST APIs, and webhook events. I can own an implementation or contribute within a team.',
  ai: 'Applied AI & automation.', aiIntro: 'I use scripting when a clear rule solves the task. Where AI helps, I keep outputs reviewable and check the result.',
  aiNote: 'The projects here demonstrate rule-based automation. AI integration is a capability I offer, not a result I attribute to these apps.',
  foundation: 'Where I learned to automate.', foundationIntro: 'I began by designing workflows for IT to build. At Boeing, I built ISEMS’s foundation, connected cross-section tasks and handoffs, and mentored two engineers through refinement.',
  contact: 'Let’s talk about the next system.', github: 'GitHub', more: 'Explore experience',
};
