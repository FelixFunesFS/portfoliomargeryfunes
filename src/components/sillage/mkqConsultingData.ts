import { contactEmail, contactLinkedIn } from './previewData';
import type { PortfolioLanguage } from './portfolioRoutes';

export const mkqCompany = {
  name: 'MKQ Consulting LLC',
  founded: 2021,
  email: contactEmail,
  linkedin: contactLinkedIn,
  location: 'Charleston, South Carolina',
  registrationDisclosure: 'on-request',
  governmentExperienceType: 'founder-pre-mkq',
} as const;

/** Relevant procurement categories, not a claim about a specific registered primary code. */
export const mkqNaics = [
  { code: '541511', en: 'Custom Computer Programming Services', es: 'Servicios de programación informática a medida' },
  { code: '541512', en: 'Computer Systems Design Services', es: 'Servicios de diseño de sistemas informáticos' },
  { code: '541519', en: 'Other Computer Related Services', es: 'Otros servicios informáticos relacionados' },
  { code: '541611', en: 'Administrative Management & General Management Consulting Services', es: 'Consultoría de gestión administrativa y gestión general' },
] as const;

export interface MkqService {
  id: 'web-hosting' | 'cloud-applications' | 'automation-ai';
  title: string;
  description: string;
  deliverables: string[];
}

const copy = {
  en: {
    metadataTitle: 'MKQ Consulting LLC | Cloud Applications, Automation & Websites',
    metadataDescription: 'MKQ Consulting LLC designs and builds cloud applications, internal tools, and workflow automation for businesses and government teams, with website development and managed hosting also available.',
    skip: 'Skip to content',
    navigation: 'MKQ Consulting navigation',
    mobileNavigation: 'MKQ Consulting mobile navigation',
    openMenu: 'Open navigation',
    closeMenu: 'Close navigation',
    portfolio: 'Margery’s portfolio',
    language: 'Español',
    servicesNav: 'Services',
    workNav: 'Client work',
    governmentNav: 'Government',
    contactNav: 'Contact',
    hero: {
      eyebrow: 'MKQ Consulting LLC · Established 2021',
      title: 'Cloud applications, automation, and the systems behind the work.',
      intro: 'MKQ Consulting LLC designs and builds custom software and workflow automation for small businesses, event teams, and organizations with complex operations. Website development, hosting, and ongoing support are also available.',
      primary: 'Discuss a project',
      secondary: 'Explore capabilities',
      panelLabel: 'One accountable build',
      panelTitle: 'From the first workflow map to hosting and support.',
      panelSteps: ['Listen & map', 'Design & build', 'Test the edge cases', 'Launch, host & support'],
      panelFoot: 'Research · UX · Engineering · Cloud',
    },
    capabilities: ['Cloud applications', 'Workflow automation', 'Defense capabilities', 'Websites & hosting'],
    services: {
      eyebrow: 'For businesses & event teams',
      title: 'What you can hire MKQ to build.',
      intro: 'Start with a working application, one manual process that needs to be connected, or a website. Each engagement is shaped around the work rather than a preset feature list.',
      items: [
        {
          id: 'cloud-applications',
          title: 'Cloud applications & internal tools',
          description: 'Custom portals and operational tools for intake, scheduling, estimates, payments, check-in, and work in the field.',
          deliverables: ['Role-based portals & dashboards', 'PWAs for phones, tablets & kiosks', 'Database & API integrations', 'Offline & failure-state handling', 'Payments & document workflows'],
        },
        {
          id: 'automation-ai',
          title: 'Automation & applied AI',
          description: 'Connected workflows that reduce re-entry, keep records aligned, and surface the exceptions people need to review.',
          deliverables: ['Business-rule automation', 'Data extraction & validation', 'Notifications & reporting', 'AI-assisted workflows', 'Human review checkpoints'],
        },
        {
          id: 'web-hosting',
          title: 'Websites & managed hosting',
          description: 'A clear, responsive website with the technical setup and ongoing upkeep handled alongside the design.',
          deliverables: ['Website strategy & UX', 'Responsive design & development', 'Domain & DNS connection', 'Managed cloud hosting', 'SSL & backup coordination', 'Content & software updates'],
        },
      ] as MkqService[],
    },
    delivery: {
      eyebrow: 'How an engagement works',
      title: 'A useful first release, then a clear path forward.',
      steps: [
        { title: 'Walk the work', description: 'Review the people, handoffs, records, and failure points before choosing features.' },
        { title: 'Define the release', description: 'Agree on the first useful scope, the decisions it must support, and what can wait.' },
        { title: 'Build in reviewable slices', description: 'See working screens and test real tasks as the product takes shape.' },
        { title: 'Launch & support', description: 'Deploy, connect hosting, and plan maintenance or the next iteration.' },
      ],
    },
    proof: {
      eyebrow: 'Selected MKQ engagements',
      title: 'Built for the day the plan changes.',
      intro: 'Four live business applications developed under MKQ Consulting LLC. Each connects customer-facing work with the staff tools and operational records behind it.',
      caseStudy: 'Read the project',
      visit: 'Visit live app',
      sample: 'Private screen shown with sample data.',
    },
    defense: {
      eyebrow: 'For government & prime contractor teams',
      title: 'Operational discipline for high-consequence work.',
      intro: 'Custom software, data automation, and operations support informed by twenty years of C-17 maintenance planning, documentation, and systems experience before MKQ was established.',
      capabilitiesLabel: 'Relevant capabilities',
      capabilities: ['Maintenance planning & scheduling support', 'Configuration & records data integrity', 'Workflow automation & systems analysis', 'Operational dashboards & reporting', 'Legacy-system data entry automation'],
      experienceLabel: 'Founder experience before MKQ',
      experienceNote: 'This experience was gained through U.S. Air Force service and a DoD/Boeing contract before MKQ Consulting LLC was established in 2021. It is not presented as MKQ contract past performance.',
      naicsLabel: 'Relevant NAICS codes',
      registrationLabel: 'SAM.gov / CAGE / UEI',
      registrationValue: 'Available upon request during procurement.',
      companyLabel: 'Business entity',
      foundedLabel: 'Established',
      cta: 'Discuss a government engagement',
    },
    contact: {
      eyebrow: 'Start a conversation',
      title: 'Bring the workflow. Let’s build what fits.',
      intro: 'Tell me what is slowing the work down, what your website needs to do, or which contract requirements you are responding to.',
      primary: 'Email MKQ Consulting',
      subject: 'MKQ Consulting project inquiry',
    },
    footer: 'Independent software consultancy · Charleston, South Carolina',
    backToTop: 'Back to top',
  },
  es: {
    metadataTitle: 'MKQ Consulting LLC | Aplicaciones en la nube, automatización y sitios web',
    metadataDescription: 'MKQ Consulting LLC diseña y desarrolla aplicaciones en la nube, herramientas internas y automatización para negocios y equipos gubernamentales. También ofrece desarrollo web y alojamiento gestionado.',
    skip: 'Saltar al contenido',
    navigation: 'Navegación de MKQ Consulting',
    mobileNavigation: 'Navegación móvil de MKQ Consulting',
    openMenu: 'Abrir navegación',
    closeMenu: 'Cerrar navegación',
    portfolio: 'Portafolio de Margery',
    language: 'English',
    servicesNav: 'Servicios',
    workNav: 'Proyectos',
    governmentNav: 'Gobierno',
    contactNav: 'Contacto',
    hero: {
      eyebrow: 'MKQ Consulting LLC · Fundada en 2021',
      title: 'Aplicaciones en la nube, automatización y sistemas para el trabajo real.',
      intro: 'MKQ Consulting LLC diseña y desarrolla software a medida y automatización de procesos para pequeños negocios, equipos de eventos y organizaciones con operaciones complejas. También ofrece desarrollo web, alojamiento y soporte continuo.',
      primary: 'Conversar sobre un proyecto',
      secondary: 'Explorar capacidades',
      panelLabel: 'Un solo responsable del proyecto',
      panelTitle: 'Desde el primer mapa del proceso hasta el alojamiento y el soporte.',
      panelSteps: ['Escuchar y mapear', 'Diseñar y desarrollar', 'Probar los casos límite', 'Lanzar, alojar y mantener'],
      panelFoot: 'Investigación · UX · Ingeniería · Nube',
    },
    capabilities: ['Aplicaciones en la nube', 'Automatización de procesos', 'Capacidades para defensa', 'Sitios web y alojamiento'],
    services: {
      eyebrow: 'Para negocios y equipos de eventos',
      title: 'Lo que puedes contratar a MKQ para desarrollar.',
      intro: 'Podemos empezar con una aplicación funcional, un proceso manual que necesite conexión o un sitio web. Cada proyecto se adapta al trabajo real, no a una lista de funciones predefinida.',
      items: [
        {
          id: 'cloud-applications',
          title: 'Aplicaciones en la nube y herramientas internas',
          description: 'Portales y herramientas operativas a medida para solicitudes, horarios, presupuestos, pagos, registros y trabajo de campo.',
          deliverables: ['Portales y paneles según el rol', 'PWAs para teléfonos, tabletas y kioscos', 'Integración de bases de datos y APIs', 'Manejo de fallos y trabajo sin conexión', 'Flujos de pagos y documentos'],
        },
        {
          id: 'automation-ai',
          title: 'Automatización e IA aplicada',
          description: 'Procesos conectados que reducen la entrada repetida de datos, mantienen los registros alineados y señalan las excepciones que requieren revisión.',
          deliverables: ['Automatización de reglas de negocio', 'Extracción y validación de datos', 'Notificaciones e informes', 'Flujos de trabajo asistidos por IA', 'Puntos de revisión humana'],
        },
        {
          id: 'web-hosting',
          title: 'Sitios web y alojamiento gestionado',
          description: 'Un sitio claro y adaptable, con la configuración técnica y el mantenimiento continuo integrados al diseño.',
          deliverables: ['Estrategia web y UX', 'Diseño y desarrollo adaptable', 'Conexión de dominio y DNS', 'Alojamiento gestionado en la nube', 'Coordinación de SSL y copias de seguridad', 'Actualizaciones de contenido y software'],
        },
      ] as MkqService[],
    },
    delivery: {
      eyebrow: 'Cómo funciona un proyecto',
      title: 'Una primera versión útil y un camino claro para avanzar.',
      steps: [
        { title: 'Conocer el trabajo', description: 'Revisar las personas, los traspasos, los registros y los puntos de fallo antes de elegir funciones.' },
        { title: 'Definir la versión', description: 'Acordar el primer alcance útil, las decisiones que debe apoyar y lo que puede esperar.' },
        { title: 'Desarrollar por etapas', description: 'Ver pantallas funcionales y probar tareas reales mientras el producto toma forma.' },
        { title: 'Lanzar y mantener', description: 'Publicar, conectar el alojamiento y planificar el mantenimiento o la siguiente etapa.' },
      ],
    },
    proof: {
      eyebrow: 'Proyectos seleccionados de MKQ',
      title: 'Desarrollados para el día en que cambian los planes.',
      intro: 'Cuatro aplicaciones empresariales en uso, desarrolladas bajo MKQ Consulting LLC. Cada una conecta la experiencia del cliente con las herramientas del personal y los registros operativos.',
      caseStudy: 'Leer el proyecto',
      visit: 'Visitar la aplicación',
      sample: 'Pantalla privada mostrada con datos de ejemplo.',
    },
    defense: {
      eyebrow: 'Para gobierno y contratistas principales',
      title: 'Disciplina operativa para trabajos de alta consecuencia.',
      intro: 'Software a medida, automatización de datos y apoyo operativo basados en veinte años de experiencia con planificación de mantenimiento, documentación y sistemas del C-17 antes de fundar MKQ.',
      capabilitiesLabel: 'Capacidades relevantes',
      capabilities: ['Apoyo a planificación y programación de mantenimiento', 'Integridad de datos de configuración y registros', 'Automatización de procesos y análisis de sistemas', 'Paneles operativos e informes', 'Automatización de entrada de datos en sistemas heredados'],
      experienceLabel: 'Experiencia de la fundadora antes de MKQ',
      experienceNote: 'Esta experiencia se adquirió mediante el servicio en la Fuerza Aérea de EE. UU. y un contrato con el DoD/Boeing antes de la creación de MKQ Consulting LLC en 2021. No se presenta como experiencia contractual previa de MKQ.',
      naicsLabel: 'Códigos NAICS relevantes',
      registrationLabel: 'SAM.gov / CAGE / UEI',
      registrationValue: 'Disponibles a solicitud durante el proceso de contratación.',
      companyLabel: 'Entidad comercial',
      foundedLabel: 'Fundación',
      cta: 'Conversar sobre un proyecto gubernamental',
    },
    contact: {
      eyebrow: 'Iniciar una conversación',
      title: 'Trae el proceso. Construyamos la herramienta adecuada.',
      intro: 'Cuéntame qué está retrasando el trabajo, qué necesita hacer tu sitio web o a qué requisitos de contratación estás respondiendo.',
      primary: 'Escribir a MKQ Consulting',
      subject: 'Consulta de proyecto para MKQ Consulting',
    },
    footer: 'Consultoría independiente de software · Charleston, Carolina del Sur',
    backToTop: 'Volver arriba',
  },
} as const;

export const mkqConsultingData = (language: PortfolioLanguage) => copy[language];
