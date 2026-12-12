import { guiEntryDuration } from '@/data/caseStudies/caseStudy5';
export type EnterpriseFlow = {
  studyId: number;
  tab: string;
  title: string;
  summary: string;
  steps: { label: string; detail: string }[];
  /** Optional upstream data intake, shown before the work steps. */
  intake?: string[];
  /** Optional audiences the system served. */
  audiences?: { label: string; detail: string }[];
};

/** Simplified, separate workflow views derived only from the owner's authored case studies. */
export const enterpriseFlows: EnterpriseFlow[] = [
  {
    studyId: 1,
    tab: 'Engine tracking',
    title: 'ISEMS workflows & reporting',
    summary: 'Task ownership and work in progress stay visible across section handoffs, with detailed engine-manager reports and leadership dashboards.',
    steps: [
      { label: 'Logistics arrival', detail: 'Arrival tracked; records handed over' },
      { label: 'Engine-record review', detail: 'Technical analysts pick up responsibility' },
      { label: 'Maintenance scheduling', detail: 'Requirements, changes & EGT margins' },
      { label: 'Next-section acceptance', detail: 'Work handed over; progress tracked' },
    ],
    intake: ['G081 + CEMS daily CSV exports', 'JavaScript upload to SharePoint', 'SQL + Power Pivot models'],
    audiences: [
      { label: 'Engine managers', detail: 'Task queues, engine records, maintenance requirements, EGT margins, and handoff acceptance' },
      { label: 'Senior leadership', detail: 'Fleet-wide dashboards and exportable reports across bases' },
    ],
  },
  {
    studyId: 2,
    tab: 'OQAR data',
    title: 'OQAR extraction & validation',
    summary: 'Repetitive extraction broken into parsing, calculation, and review.',
    steps: [
      { label: 'OQAR files', detail: 'Data across 1,313 engines' },
      { label: 'Parse + calculate', detail: 'JavaScript + Excel VBA' },
      { label: 'Validate', detail: 'Review checkpoints & error logs' },
      { label: 'Populate', detail: 'Engine tracking systems' },
    ],
  },
  {
    studyId: 5,
    tab: 'GUI entry',
    title: 'Legacy GUI data entry',
    summary: 'Existing data mapped into legacy screens through a familiar Excel entry point.',
    steps: [
      { label: 'SQL + Excel', detail: 'Pre-fill & user input' },
      { label: 'VBA + HTML mapping', detail: 'Repetitive entry automated' },
      { label: 'Legacy GUI', detail: '50+ screens' },
      { label: 'Completed entry', detail: `${guiEntryDuration.before} → ${guiEntryDuration.after}` },
    ],
  },
];
