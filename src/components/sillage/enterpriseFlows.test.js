import { describe, expect, test } from 'bun:test';
import { enterpriseFlows } from './enterpriseFlows';
import { enterpriseProjects } from './previewData';
import { translator } from './localization';

const flowFor = (studyId) => enterpriseFlows.find((flow) => flow.studyId === studyId);

describe('enterprise workflow visuals', () => {
  test('each enterprise case study has one distinct four-step workflow', () => {
    expect(enterpriseFlows.map((flow) => flow.studyId)).toEqual(enterpriseProjects.map((study) => study.id));
    expect(new Set(enterpriseFlows.map((flow) => flow.title)).size).toBe(3);
    for (const flow of enterpriseFlows) expect(flow.steps).toHaveLength(4);
  });
  test('ISEMS follows work across logistics, records, scheduling, and next-section acceptance', () => {
    expect(flowFor(1).steps.map((step) => step.label)).toEqual(['Logistics arrival', 'Engine-record review', 'Maintenance scheduling', 'Next-section acceptance']);
  });
  test('OQAR automation retains validation before populating tracking systems', () => {
    expect(flowFor(2).steps.map((step) => step.label)).toEqual(['OQAR files', 'Parse + calculate', 'Validate', 'Populate']);
    expect(flowFor(2).steps[0].detail).toContain('1,313 engines');
  });
  test('GUI automation retains SQL, Excel, VBA, HTML mapping, and the authored duration', () => {
    expect(flowFor(5).steps.map((step) => step.label)).toEqual(['SQL + Excel', 'VBA + HTML mapping', 'Legacy GUI', 'Completed entry']);
    expect(flowFor(5).steps[2].detail).toBe('50+ screens');
    expect(flowFor(5).steps[3].detail).toBe('~2.5 hours → under 30 seconds');
  });
  test('workflow controls and technical steps have authored Spanish labels', () => {
    const t = translator('es');
    expect(t('Engine tracking')).toBe('Seguimiento de motores');
    expect(t('OQAR files')).toBe('Archivos OQAR');
    expect(t('Review checkpoints & error logs')).toBe('Puntos de revisión y registros de errores');
    expect(t('~2.5 hours → under 30 seconds')).toBe('~2,5 horas → menos de 30 segundos');
    expect(t('SharePoint + SQL')).toBe('SharePoint + SQL');
  });
  test('ISEMS intake starts from daily G081 and CEMS exports loaded by JavaScript', () => {
    expect(flowFor(1).intake).toEqual(['G081 + CEMS daily CSV exports', 'JavaScript upload to SharePoint', 'SQL + Power Pivot models']);
    expect(flowFor(1).audiences.map((a) => a.label)).toEqual(['Engine managers', 'Senior leadership']);
  });
});
