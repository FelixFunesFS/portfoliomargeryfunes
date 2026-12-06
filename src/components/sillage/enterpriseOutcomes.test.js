import { describe, expect, test } from 'bun:test';
import { enterpriseProjects } from './previewData';

describe('preserve user-authored enterprise outcomes', () => {
  test('Boeing logistics retains its original reporting and manual-step results', () => {
    expect(enterpriseProjects.find((study) => study.id === 1)?.keyOutcomes).toEqual([
      '45% faster reporting',
      '65% reduction in manual steps',
      'Real-time global engine visibility',
    ]);
  });

  test('OQAR retains its original processing, accuracy, entry, and savings results', () => {
    expect(enterpriseProjects.find((study) => study.id === 2)?.keyOutcomes).toEqual([
      '62% faster processing',
      '25% accuracy improvement',
      '80% reduction in manual entries',
      '$2M saved over 5 years',
    ]);
  });

  test('GUI automation retains saved time rather than substituting original task duration', () => {
    expect(enterpriseProjects.find((study) => study.id === 5)?.keyOutcomes).toEqual([
      '80% time reduction',
      '~2 hours/day saved per user',
      '90% reduction in errors',
      '26,000 hours saved annually across 50 users',
    ]);
  });
});