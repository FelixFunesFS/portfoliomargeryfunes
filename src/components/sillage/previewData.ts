import { caseStudiesData } from '@/data/caseStudies';
export { disciplines, selectedProjects, type Discipline } from './pwaProjects';
export const enterpriseProjects = caseStudiesData.filter((study) => [1, 2, 5].includes(study.id));
// Roles as the owner describes them: production maintenance management, not flight-line or avionics work.
export const careerFoundation = [
  { organization: 'U.S. Air Force', role: 'C-17 maintenance planner and documentation specialist', years: '2001–2009', perspective: 'Production control and documentation for a worldwide C-17 fleet valued at $10.8B, including records for 9,964 special inspections. I researched operational needs and designed workflows for IT to build, then learned implementation from them through macros, code editing, and scripting. I also helped plan what was then the largest C-17 fleet departure in history and supported joint humanitarian operations with U.S. embassies, the Pentagon, and the State Department.' },
  { organization: 'DOD / Boeing Contract', role: 'Senior Systems Analyst, C-17 engines', years: '2009–2021', perspective: 'F117 engine maintenance records and systems analysis for engines valued at $7.6M each. I led nearly all automation efforts in my section. For ISEMS, I mapped business logic and user journeys across logistics, records review, and maintenance scheduling, with task tracking and handoffs to the next responsible section. I built the software foundation and mentored two engineers as they refined it. ISEMS pulled daily G081 and CEMS exports into SharePoint through JavaScript uploads, SQL, and Power Pivot. Detailed engine-manager workflows fed leadership dashboards and exportable reports. Engine-cycle processing helped avoid overpayment on leased engines.' },
];
/** Owner-supplied career recognition; the company name is stated once, in the section source. */
export type RecognitionDocument = { title: string; award: string; excerpt: string; authority?: string };
export const careerRecognition = {
  airForce: { quote: 'Known for making the seemingly impossible possible.', source: 'U.S. Air Force performance review' },
  boeing: {
    source: 'The Boeing Company',
    documents: [
      { title: 'Automation tools & leadership', award: 'Boeing Cash Award', excerpt: 'In recognition of your vision and leadership in developing multiple automation tools you are awarded this cash award. Your dedication, pride and commitment is evident in the success of this effort which resulted in a streamlined and efficient process.' },
      { title: 'OQAR automation & continuous improvement', award: 'Boeing Cash Award', excerpt: 'This recognition is for your efforts on the OQAR Automation Processing Initiative, FLEET C-17 Engine Health and Status Initiative, […] and several other continuous improvement initiatives. As a result of these improvements, the BLEM team is well positioned to manage the continued growth and age of the C-17 Fleet (1,313 engines with over 1.2 million cycles) […].' },
      { title: 'Systems visibility & process improvement', award: 'Boeing Cash Award', authority: 'C-17 Chief Engineer', excerpt: 'The ISEMS solution has improved visibility and oversight and has enabled the team to identify process flaws and correct them prior to negatively impacting the customer.' },
      { title: 'C-17 Base Level Engine Management Team', award: 'Pride@Boeing Award', excerpt: 'This award is presented to you in recognition of your outstanding performance and invaluable contributions to the C-17 Base Level Engine Management effort. Your skills and efforts in achieving a 100% rating on all PBM measures have contributed immeasurably to our success.' },
    ] as RecognitionDocument[],
  },
};
/** Supplied by the owner; do not add details she has not given. */
export const funFacts = [
  'I’m a mother of twin daughters.',
  'I like to fish and rock climb.',
  'I take people to El Salvador, my mamá and papá’s land, as their host and guide.',
];
export const contactEmail = 'envision@mkqconsulting.com';
export const contactLinkedIn = 'https://www.linkedin.com/in/felixfunes';

// Education status is owner-confirmed; selected certificates match the original portfolio.
export const education = {
  institution: 'Western Governors University',
  program: 'Software Engineering',
  pathway: 'Bachelor’s-to-master’s pathway',
  status: 'Currently enrolled · In progress',
};
export const priorEducation = {
  institution: 'Community College of the Air Force',
  credential: 'AAS, Maintenance Production Management',
  status: 'Awarded 2009',
};
export const selectedCredentials = [
  { issuer: 'Google', name: 'UX Design' },
  { issuer: 'Google', name: 'UX Research & Test Early Designs' },
  { issuer: 'IBM', name: 'Full Stack Software Developer' },
  { issuer: 'IBM', name: 'AI Developer' },
];

export const services = [
  { title: 'UX Research', description: 'Understand what people need, where they get stuck, and what the product should solve first.', methods: ['User interviews', 'Journey mapping', 'Usability testing'], output: 'Research synthesis, personas, and prioritized opportunities.' },
  { title: 'UX Design', description: 'Turn complex tasks into clear, accessible experiences that work across screens.', methods: ['User flows', 'Prototyping', 'Design systems'], output: 'Wireframes, interactive prototypes, and interface specifications.' },
  { title: 'Full-Stack & Applied AI Engineering', description: 'Build resilient applications, connect REST APIs and webhook events, and automate workflows using code and AI with human review checkpoints.', methods: ['React & TypeScript', 'REST APIs & webhooks', 'SQL & databases', 'Platform integrations', 'Python & scripting', 'Human-reviewed automation'], output: 'Working applications, connected systems, and AI-assisted tools with validation checkpoints.' },
];
export const approach = [
  { title: 'Understand', description: 'Interview users and stakeholders. Map the current experience and define the problem before choosing a solution.' },
  { title: 'Design', description: 'Explore user flows and prototypes. Make the complex understandable, then test the direction with people.' },
  { title: 'Build', description: 'Translate the design into a working product. Connect systems and automate the repetitive parts.' },
  { title: 'Validate', description: 'Test real tasks, check accessibility, and refine the experience using feedback and observed behavior.' },
];