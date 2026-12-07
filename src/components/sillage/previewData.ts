import { caseStudiesData } from '@/data/caseStudies';
export { disciplines, selectedProjects, type Discipline } from './pwaProjects';
export const enterpriseProjects = caseStudiesData.filter((study) => [1, 2, 5].includes(study.id));
// Roles as the owner describes them: production maintenance management, not flight-line or avionics work.
export const careerFoundation = [
  { organization: 'U.S. Air Force', role: 'C-17 maintenance planner and documentation specialist', years: '2001–2009', perspective: 'Production maintenance management for the C-17. I kept maintenance from going overdue and kept flight schedules and records accurate. A late or wrong entry reached the crews, their crew rest, and the other units that planned around us.' },
  { organization: 'DOD / Boeing Contract', role: 'Senior Systems Analyst, C-17 engines', years: '2009–2021', perspective: 'I tracked and documented maintenance for the C-17’s engines. When the manual work showed a pattern, I learned the rule behind it (if this, then that) and automated it to reduce errors and speed up the work.' },
];
/** Owner-supplied career recognition; no project-specific award attribution is implied. */
export const careerRecognition = {
  airForce: { quote: 'Known for making the seemingly impossible possible.', source: 'U.S. Air Force performance review' },
  boeing: {
    source: 'The Boeing Company',
    summary: 'Four Boeing recognition certificates, including three Cash Awards, for automation, leadership, and C-17 engine management.',
    documents: [
      { title: 'Automation tools & leadership', program: 'Boeing Recognition Program · Cash Award', summary: 'Recognized for service, leadership, and automation tools that streamlined processes across base-level engine management.' },
      { title: 'OQAR automation & continuous improvement', program: 'Boeing Recognition Program · Cash Award', summary: 'Recognized for work on OQAR automation processing and engine-health initiatives, supporting continuous improvement across bases.' },
      { title: 'Inspection readiness & team coordination', program: 'Boeing Recognition Program · Cash Award', summary: 'Recognized for helping the C-17 engine management team prepare for inspection through staff coordination and record review.' },
      { title: 'C-17 Base Level Engine Management Team', program: 'Boeing Recognition Program · Pride@Boeing', summary: 'Recognized for outstanding performance and contributions to C-17 base-level engine management.' },
    ],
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
export const selectedCredentials = [
  { issuer: 'Google', name: 'UX Design' },
  { issuer: 'Google', name: 'UX Research & Test Early Designs' },
  { issuer: 'IBM', name: 'Full Stack Software Developer' },
  { issuer: 'IBM', name: 'AI Developer' },
];

export const services = [
  { title: 'UX Research', description: 'Understand what people need, where they get stuck, and what the product should solve first.', methods: ['User interviews', 'Journey mapping', 'Usability testing'], output: 'Research synthesis, personas, and prioritized opportunities.' },
  { title: 'UX Design', description: 'Turn complex tasks into clear, accessible experiences that work across screens.', methods: ['User flows', 'Prototyping', 'Design systems'], output: 'Wireframes, interactive prototypes, and interface specifications.' },
  { title: 'Full Stack Development', description: 'Connect the interface to the information and workflows behind it.', methods: ['React & TypeScript', 'APIs & databases', 'Low-code delivery'], output: 'Working applications, connected forms, and operational dashboards.' },
  { title: 'Applied AI Engineering & Automation', description: 'Use AI where it helps the task, and scripting where a clear rule is enough. Keep outputs reviewable and check the result.', methods: ['Python & scripting', 'Workflow automation', 'AI integration'], output: 'Automated processes, validation checkpoints, and maintainable integrations.' },
];
export const approach = [
  { title: 'Understand', description: 'Interview users and stakeholders. Map the current experience and define the problem before choosing a solution.' },
  { title: 'Design', description: 'Explore user flows and prototypes. Make the complex understandable, then test the direction with people.' },
  { title: 'Build', description: 'Translate the design into a working product. Connect systems and automate the repetitive parts.' },
  { title: 'Validate', description: 'Test real tasks, check accessibility, and refine the experience using feedback and observed behavior.' },
];