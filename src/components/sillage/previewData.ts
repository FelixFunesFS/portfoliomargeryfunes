import { caseStudiesData } from '@/data/caseStudies';
export { disciplines, selectedProjects, type Discipline } from './pwaProjects';
export const enterpriseProjects = caseStudiesData.filter((study) => [1, 2, 5].includes(study.id));
export const careerFoundation = [
  { organization: 'U.S. Air Force', role: 'Aircraft Systems Specialist', years: '2016–2018', perspective: 'Aircraft systems experience anchors my attention to clear procedures and the people using them.' },
  { organization: 'DOD / Boeing Contract', role: 'Senior Systems Analyst', years: '2018–2021', perspective: 'Systems analysis connects operational needs, data, and the workflows behind the interface.' },
];
export const contactEmail = 'envision@mkqconsulting.com';
export const contactLinkedIn = 'https://www.linkedin.com/in/felixfunes';

export const services = [
  { title: 'UX Research', description: 'Understand what people need, where they get stuck, and what the product should solve first.', methods: ['User interviews', 'Journey mapping', 'Usability testing'], output: 'Research synthesis, personas, and prioritized opportunities.' },
  { title: 'UX Design', description: 'Turn complex tasks into clear, accessible experiences that work across screens.', methods: ['User flows', 'Prototyping', 'Design systems'], output: 'Wireframes, interactive prototypes, and interface specifications.' },
  { title: 'Full Stack Development', description: 'Connect the interface to the information and workflows behind it.', methods: ['React & TypeScript', 'APIs & databases', 'Low-code delivery'], output: 'Working applications, connected forms, and operational dashboards.' },
  { title: 'AI Development & Automation', description: 'Reduce repetitive work with practical automation and thoughtfully integrated AI.', methods: ['Python & scripting', 'Workflow automation', 'AI integration'], output: 'Automated processes, validation checkpoints, and maintainable integrations.' },
];
export const approach = [
  { title: 'Understand', description: 'Interview users and stakeholders. Map the current experience and define the problem before choosing a solution.' },
  { title: 'Design', description: 'Explore user flows and prototypes. Make the complex understandable, then test the direction with people.' },
  { title: 'Build', description: 'Translate the design into a working product. Connect systems and automate the repetitive parts.' },
  { title: 'Validate', description: 'Test real tasks, check accessibility, and refine the experience using feedback and observed behavior.' },
];