import { describe, expect, test } from 'bun:test';
import { careerFoundation, careerRecognition, priorEducation } from './previewData';
import { enterpriseProjects } from './previewData';

const airForce = careerFoundation.find((item) => item.organization === 'U.S. Air Force');
const boeing = careerFoundation.find((item) => item.organization.includes('Boeing'));
const oqar = enterpriseProjects.find((study) => study.id === 2);

describe('owner-supplied resume evidence', () => {
  test('Air Force scope includes the $10.8B fleet and 9,964 special inspections', () => {
    expect(airForce.perspective).toContain('$10.8B');
    expect(airForce.perspective).toContain('9,964 special inspections');
  });

  test('the historic fleet departure is explicitly limited to that time', () => {
    expect(airForce.perspective).toContain('what was then the largest C-17 fleet departure in history');
  });

  test('Boeing scope includes $7.6M engines and leased-engine overpayment prevention', () => {
    expect(boeing.perspective).toContain('$7.6M each');
    expect(boeing.perspective).toContain('avoid overpayment on leased engines');
  });

  test('the awarded CCAF degree remains separate from the in-progress WGU pathway', () => {
    expect(priorEducation).toEqual({
      institution: 'Community College of the Air Force',
      credential: 'AAS, Maintenance Production Management',
      status: 'Awarded 2009',
    });
  });

  test('OQAR and its recognition use the certificate fleet scale with team attribution', () => {
    expect(oqar.projectGoal).toContain('1,313 engines with over 1.2 million accumulated cycles');
    const excerpt = careerRecognition.boeing.documents.find((item) => item.title === 'OQAR automation & continuous improvement').excerpt;
    expect(excerpt).toContain('the BLEM team');
    expect(excerpt).toContain('1,313 engines with over 1.2 million cycles');
  });
});
