import { careerFoundation, careerRecognition, contactEmail, contactLinkedIn, education, enterpriseProjects, priorEducation, selectedCredentials, services } from './previewData';
import { localizedProjects, translateData, translator } from './localization';
import { absoluteUrl, portfolioWork, type PortfolioLanguage } from './portfolioRoutes';
import { leaseSavingsOutcome } from '@/data/caseStudies/caseStudy2';
import { guiEntryOutcome } from '@/data/caseStudies/caseStudy5';

/** Selected by identity, not wording; each must still appear in its study's Results. */
export const resumeEnterpriseOutcomes = [leaseSavingsOutcome, guiEntryOutcome];
if (!resumeEnterpriseOutcomes.every(outcome => enterpriseProjects.some(study => study.keyOutcomes.includes(outcome)))) throw new Error('A résumé outcome is missing from its case study Results.');

export const consultingEmployer = 'MKQ Consulting LLC';
export { resumeRoute as resumePath } from './portfolioRoutes';
export const resumeDownload = (language: PortfolioLanguage) => `/downloads/margery-funes-resume-${language}.pdf`;

/** Shared by the reading page and the prebuilt PDFs; current engagements are not employers. */
export function resumeData(language: PortfolioLanguage) {
  const es = language === 'es';
  const t = translator(language);
  const data = translateData({ careerFoundation, education, priorEducation, selectedCredentials, services }, language);
  const projects = localizedProjects(language);
  return {
    name: 'Margery Funes',
    title: t('UX research + design + engineering'),
    location: t('Charleston, SC · Dallas–Fort Worth, TX'),
    email: contactEmail,
    linkedin: contactLinkedIn,
    website: 'https://margeryfunes.com',
    github: 'https://github.com/felixfunesfs',
    summary: es
      ? 'Investigo, diseño y desarrollo software de operaciones de campo, plataformas B2B SaaS y herramientas operativas internas a través de MKQ Consulting LLC. Mi experiencia en planificación de mantenimiento del C-17, liderazgo de automatización en Boeing y orientación de ingenieros guía mi trabajo con flujos complejos, datos y equipos.'
      : 'I research, design, and build field operations software, B2B SaaS platforms, and internal operational tools through MKQ Consulting LLC. My background in C-17 maintenance planning, Boeing automation leadership, and mentoring engineers informs how I work with complex workflows, data, and teams.',
    labels: {
      resume: es ? 'Currículum' : 'Résumé',
      experience: es ? 'Experiencia profesional' : 'Professional experience',
      clients: es ? 'Proyectos de clientes seleccionados' : 'Selected client engagements',
      education: t('Education & certifications'),
      skills: es ? 'Competencias' : 'Capabilities',
      recognition: t('Career recognition'),
      download: es ? 'Descargar PDF' : 'Download PDF',
      portfolio: es ? 'Volver al portafolio' : 'Back to portfolio',
      current: es ? 'Actualidad' : 'Current',
    },
    consulting: {
      organization: consultingEmployer,
      role: t('Systems consultant · research, design & engineering'),
      dates: es ? '2021–Actualidad' : '2021–Present',
      scope: t('I lead research, system architecture, design, and implementation of field operations software, B2B SaaS platforms, and internal tools for small businesses and event teams.'),
      projects: projects.map(project => ({ id: project.id, url: absoluteUrl(portfolioWork(language, project.id)), title: project.title, context: project.context, result: project.resultTitle, summary: project.summary })),
    },
    previous: [...data.careerFoundation].reverse().map((item, index) => ({
      ...item,
      outcomes: index === 0
        ? resumeEnterpriseOutcomes.map(t)
        : [],
    })),
    education: [
      { institution: data.education.institution, program: `${data.education.program} · ${data.education.pathway}`, status: data.education.status },
      { institution: data.priorEducation.institution, program: data.priorEducation.credential, status: data.priorEducation.status },
    ],
    credentials: data.selectedCredentials,
    skills: [
      ...data.services.map(item => ({ title: item.title, methods: item.methods })),
      {
        title: es ? 'Integraciones de APIs y plataformas' : 'API & platform integrations',
        methods: ['REST APIs', 'Webhooks', 'Stripe', 'Square', 'RegFox', 'Google OAuth'],
      },
      {
        title: es ? 'Herramientas empresariales y análisis de datos' : 'Enterprise tools & data analysis',
        methods: ['Power BI', 'SharePoint', 'Excel Power Pivot', 'SQL', 'Tableau'],
      },
      {
        title: es ? 'Contextos de producto y plataforma' : 'Product & platform contexts',
        methods: ['B2B SaaS', 'Internal tools', 'Field operations software'],
      },
    ],
    recognition: [
      { organization: t(careerRecognition.airForce.source), text: t(careerRecognition.airForce.quote) },
      { organization: careerRecognition.boeing.source, text: t('Cash awards and Pride@Boeing recognition for automation tools, OQAR processing, systems visibility, and base-level engine management.') },
    ],
  };
}