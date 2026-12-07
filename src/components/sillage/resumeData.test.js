import { describe, expect, test } from 'bun:test';
import { consultingEmployer, resumeData, resumeDownload, resumePath } from './resumeData';

describe('resume employment and education rules', () => {
  for (const language of ['en', 'es']) {
    test(`${language}: all current small-business engagements belong to MKQ Consulting LLC`, () => {
      const data = resumeData(language);
      expect(consultingEmployer).toBe('MKQ Consulting LLC');
      expect(data.consulting.organization).toBe('MKQ Consulting LLC');
      expect(data.consulting.projects.map(project => project.id)).toEqual(['soul-trains', 'drake', 'ernest', 'campout']);
      expect(data.previous).toHaveLength(2);
    });
    test(`${language}: historical employers retain confirmed dates`, () => {
      expect(resumeData(language).previous.map(item => item.years)).toEqual(['2009–2021', '2001–2009']);
    });
  }
  test('WGU remains in progress and the CCAF degree remains awarded in 2009', () => {
    expect(resumeData('en').education.map(item => item.status)).toEqual(['Currently enrolled · In progress', 'Awarded 2009']);
  });
  test('consulting employment starts in the owner-confirmed year 2021', () => {
    expect(resumeData('en').consulting.dates).toBe('2021–Present');
    expect(resumeData('es').consulting.dates).toBe('2021–Actualidad');
  });
  test('each language has its own page and same-origin PDF', () => {
    expect(resumePath('en')).toBe('/resume');
    expect(resumePath('es')).toBe('/servicios/resume');
    expect(resumeDownload('en')).toBe('/downloads/margery-funes-resume-en.pdf');
    expect(resumeDownload('es')).toBe('/downloads/margery-funes-resume-es.pdf');
  });
});