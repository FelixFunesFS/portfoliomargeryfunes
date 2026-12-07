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

  test('OQAR retains measured processing and accuracy while explaining transcription and lease savings', () => {
    expect(enterpriseProjects.find((study) => study.id === 2)?.keyOutcomes).toEqual([
      '62% faster processing',
      '25% accuracy improvement',
      'Engine-cycle records processed without manual transcription',
      '$2M saved over 5 years by preventing lease overpayment',
    ]);
  });

  test('GUI automation uses task duration and daily time returned without annual extrapolation', () => {
    expect(enterpriseProjects.find((study) => study.id === 5)?.keyOutcomes).toEqual([
      'GUI entry reduced from ~2.5 hours to under 30 seconds',
      '~2 hours/day returned to 50 users',
      '90% reduction in errors',
    ]);
  });
});