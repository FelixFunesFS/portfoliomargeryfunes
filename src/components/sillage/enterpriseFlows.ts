import { guiEntryDuration } from '@/data/caseStudies/caseStudy5';
export type EnterpriseFlow = {
  studyId: number;
  tab: string;
  title: string;
  summary: string;
  steps: { label: string; detail: string }[];
};

/** Simplified, separate workflow views derived only from the owner's authored case studies. */
export const enterpriseFlows: EnterpriseFlow[] = [
  {
    studyId: 1,
    tab: 'Engine tracking',
    title: 'ISEMS workflows & reporting',
    summary: 'Maintenance and logistics records support detailed engine-manager workflows and leadership reporting.',
    steps: [
      { label: 'Engine requirements', detail: 'Maintenance, changes & EGT margins' },
      { label: 'SharePoint + SQL', detail: 'Structured data & logic' },
      { label: 'Engine-manager workflows', detail: 'Detailed tracking & reporting' },
      { label: 'Leadership dashboards', detail: 'Fleet-level view & report exports' },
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
