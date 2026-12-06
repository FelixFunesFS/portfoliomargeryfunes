import { describe, expect, test } from 'bun:test';
import { archivedRoutes, portfolioHome, portfolioWork } from './portfolioRoutes';
import { localizedProjects } from './localization';

describe('one public portfolio with two language editions', () => {
  test('Sillage is the English homepage', () => expect(portfolioHome('en')).toBe('/'));
  test('Servicios is the Spanish edition', () => expect(portfolioHome('es')).toBe('/servicios'));
  test('legacy presentations including the capabilities deck are archived', () => {
    expect([...archivedRoutes]).toEqual(['/classic', '/case-studies', '/case-studies/soul-trains-eatery', '/insights', '/developer', '/capabilities']);
  });
  test('project language switching preserves the selected project', () => {
    expect(portfolioWork('en', 'soul-trains')).toBe('/work/soul-trains');
    expect(portfolioWork('es', 'soul-trains')).toBe('/servicios/work/soul-trains');
  });
  test('both editions use the same projects, real screens, sample-data flags and app links', () => {
    const identity = project => ({ id: project.id, url: project.url, categories: project.categories, screens: project.screens.map(({ src, sampleData }) => ({ src, sampleData })) });
    expect(localizedProjects('es').map(identity)).toEqual(localizedProjects('en').map(identity));
  });
});
describe('dedicated software and AI portfolio', () => {
  test('technical resumes have a direct English address', () => expect(portfolioHome('en', 'engineering')).toBe('/engineering'));
  test('Spanish language switching stays in the engineering track', () => expect(portfolioHome('es', 'engineering')).toBe('/servicios/engineering'));
  test('technical project links preserve language and project identity', () => {
    expect(portfolioWork('en', 'soul-trains', 'engineering')).toBe('/engineering/work/soul-trains');
    expect(portfolioWork('es', 'soul-trains', 'engineering')).toBe('/servicios/engineering/work/soul-trains');
  });
});
