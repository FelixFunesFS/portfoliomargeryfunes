import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { localizedProjects, spanishScreens } from './localization';
import { selectedProjects } from './pwaProjects';
import { caseStudiesData } from '@/data/caseStudies';
import { enterpriseFlows } from './enterpriseFlows';
import { guiEntryOutcome } from '@/data/caseStudies/caseStudy5';
import { resumeData } from './resumeData';
import { engineeringProjectIds, inTrack, trackProjects } from './engineeringData';
import { navigationChapters } from './navigationChapters';
import { pageMeta } from './pageMeta';

describe('English and Spanish share facts', () => {
  test('every screen has its own Spanish description', () => {
    for (const project of selectedProjects) for (const screen of project.screens) expect(spanishScreens[screen.key]).toBeDefined();
  });
  test('Spanish keeps the same structure as English', () => {
    const es = localizedProjects('es');
    selectedProjects.forEach((project, i) => {
      for (const field of ['decisions', 'edgeCases', 'journey', 'highlights', 'screens']) expect(es[i][field].length).toBe(project[field].length);
      expect(es[i].screens.map(s => s.src)).toEqual(project.screens.map(s => s.src));
    });
  });
  test('catering result matches the research write-up in both languages', () => {
    const outcome = caseStudiesData.find(s => s.id === 6).keyOutcomes[0];
    expect(outcome).toBe('Quote response time reduced from 24–48 hours to under 4 hours');
    expect(selectedProjects.find(p => p.id === 'soul-trains').resultTitle).toBe('Quote replies in under 4 hours, down from 24–48');
    expect(localizedProjects('es').find(p => p.id === 'soul-trains').resultTitle).toBe('Respuestas a cotizaciones en menos de 4 horas, frente a 24–48');
  });
});

test('GUI entry result is the same in Results, System view, and résumé', () => {
  expect(caseStudiesData.find(s => s.id === 5).keyOutcomes).toContain(guiEntryOutcome);
  expect(enterpriseFlows.find(f => f.studyId === 5).steps.at(-1).detail).toBe('~2.5 hours → under 30 seconds');
  expect(resumeData('en').previous[0].outcomes).toContain(guiEntryOutcome);
});

test('résumé project links use the site route helpers', () => {
  expect(resumeData('es').consulting.projects[0].url).toBe('https://margeryfunes.com/servicios/work/soul-trains');
});

test('résumé PDFs were regenerated from the current résumé data', () => {
  const snapshot = JSON.parse(readFileSync(new URL('../../../public/downloads/resume-source.json', import.meta.url), 'utf8'));
  expect(snapshot).toEqual(JSON.parse(JSON.stringify({ en: resumeData('en'), es: resumeData('es') })));
});

test('Software & AI order and roster come from one list', () => {
  expect(trackProjects(selectedProjects, 'engineering').map(p => p.id)).toEqual([...engineeringProjectIds]);
  expect(inTrack('rooted', 'engineering')).toBe(false);
});

test('each chapter jumps to the section it highlights', () => {
  for (const track of ['ux', 'engineering']) for (const chapter of navigationChapters('en', track)) expect(chapter.target).toBe(chapter.sections[0]);
});

test('Spanish pages get their own preview', () => {
  expect(pageMeta('/servicios/consulting').lang).toBe('es');
  expect(pageMeta('/servicios/consulting').image).toBe('https://margeryfunes.com/og/servicios-consulting.jpg');
  expect(pageMeta('/servicios/work/drake').url).toBe('https://margeryfunes.com/servicios/work/drake');
});
