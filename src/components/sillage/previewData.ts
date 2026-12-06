import { caseStudiesData } from '@/data/caseStudies';
import { webDevelopmentStudies } from '@/data/caseStudies/webDevelopmentStudies';
import soulTrain from '@/assets/soul-train-homepage.png';
import visions from '@/assets/visions-of-hope-hero.png';
import benefits from '@/assets/bbvaw-hero.png';
import travel from '@/assets/el-salvador-tourism.png';

export const disciplines = ['All work', 'UX Research', 'UX Design', 'Development', 'Automation'] as const;
export type Discipline = typeof disciplines[number];
const sources = [...caseStudiesData, ...webDevelopmentStudies];
const selection = [
  { id: 6, image: soulTrain, categories: ['UX Research', 'UX Design', 'Development', 'Automation'], note: 'Intake forms · dashboards · event tracking', alt: "Soul Train’s Eatery website screenshot showing catering services and a Request Quote button" },
  { id: 10, image: visions, categories: ['UX Research', 'UX Design', 'Development'], note: 'Service architecture · client journeys · content management', alt: 'Visions of Hope website screenshot showing youth services and program navigation' },
  { id: 11, image: benefits, categories: ['UX Research', 'UX Design', 'Development'], note: 'Guided navigation · plain language · resource discovery', alt: 'Benefits Beyond the VA Wall website screenshot showing veteran support services' },
  { id: 12, image: travel, categories: ['UX Design', 'Development'], note: 'Travel discovery · booking experience · mobile design', alt: 'Discover El Salvador website screenshot showing destination discovery and tour navigation' },
];

export const selectedProjects = selection.flatMap((entry) => {
  const study = sources.find((item) => item.id === entry.id);
  return study ? [{ ...entry, study }] : [];
});
export const enterpriseProjects = caseStudiesData.filter((study) => [1, 2, 4].includes(study.id));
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