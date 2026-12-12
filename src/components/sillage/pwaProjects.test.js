import { describe, expect, test } from 'bun:test';
import { selectedProjects } from './pwaProjects';
import { careerFoundation, funFacts } from './previewData';

const ids = ['soul-trains', 'drake', 'ernest', 'campout'];
const copyOf = (project) => JSON.stringify({ ...project, study: undefined, screens: project.screens.map(({ alt, caption }) => ({ alt, caption })) });

describe('five highest-impact capabilities per requested PWA', () => {
  for (const id of ids) {
    test(`${id} has exactly five highlights`, () => {
      expect(selectedProjects.find((item) => item.id === id)?.highlights).toHaveLength(5);
    });
  }
  test('the selected roster includes the four curated small-business apps', () => {
    expect(selectedProjects.map((project) => project.id).sort()).toEqual([...ids].sort());
  });
});

describe('each project leads with its result, problem, decisions, and current standing', () => {
  for (const id of ids) {
    test(`${id} carries the full senior write-up`, () => {
      const project = selectedProjects.find((item) => item.id === id);
      for (const field of ['resultTitle', 'role', 'intro', 'problemShort', 'problem', 'status']) expect(project[field].trim().length).toBeGreaterThan(10);
      expect(project.resultTitle).not.toBe(project.title);
      expect(project.decisions.length).toBeGreaterThanOrEqual(2);
      for (const decision of project.decisions) for (const part of ['choice', 'over', 'why']) expect(decision[part].trim().length).toBeGreaterThan(10);
      expect(project.edgeCases.length).toBeGreaterThanOrEqual(3);
      expect(project.journey.length).toBeGreaterThanOrEqual(4);
      expect(new Set(project.journey.map((step) => step.actor)).size).toBeGreaterThanOrEqual(2);
      expect(project.screens.length).toBeGreaterThanOrEqual(1);
    });
  }
});

describe('measured, human wording', () => {
  const banned = /\b(never|always|zero|guarantee\w*|eliminat\w*|flawless|perfect\w*|seamless\w*|cutting-edge|game-chang\w*|passionate|leverag\w*|testament)\b|100%/i;
  test('project and background copy avoids absolutes and marketing phrases', () => {
    const copy = [...selectedProjects.map(copyOf), JSON.stringify(careerFoundation), JSON.stringify(funFacts)].join(' ');
    expect(copy.match(banned)?.[0]).toBeUndefined();
  });
});

describe('background stays true to the owner’s account', () => {
  test('Air Force service dates are 2001–2009', () => {
    expect(careerFoundation.find((item) => item.organization === 'U.S. Air Force')?.years).toBe('2001–2009');
  });
  test('Boeing employment dates are 2009–2021', () => {
    expect(careerFoundation.find((item) => item.organization.includes('Boeing'))?.years).toBe('2009–2021');
  });
  test('Air Force role is C-17 maintenance planning and documentation, not avionics or flight-line work', () => {
    const airForce = careerFoundation.find((item) => item.organization === 'U.S. Air Force');
    expect(airForce.role).toBe('C-17 maintenance planner and documentation specialist');
    expect(JSON.stringify(careerFoundation)).not.toMatch(/avionics|flight line|flight-line|Aircraft Systems Specialist/i);
  });
  test('Boeing role is tied to C-17 engines', () => {
    expect(careerFoundation.find((item) => item.organization.includes('Boeing')).role).toContain('C-17 engines');
  });
});

describe('owner-confirmed business names and locations', () => {
  const expected = {
    'soul-trains': ["Soul Train’s Eatery", 'Catering / North Charleston, SC'],
    drake: ['Drake Fitness', 'Fitness studio / Charleston, SC'],
    ernest: ['ContractorPro', 'Contractor Pro Invoicing / Charleston, SC'],
    campout: ['Melanated Campout', 'Annual 3-day outdoor event / Atlanta, GA'],
  };
  for (const [id, [title, context]] of Object.entries(expected)) test(`${id} uses the confirmed business identity`, () => {
    const project = selectedProjects.find((item) => item.id === id);
    expect(project.title).toBe(title);
    expect(project.context).toBe(context);
  });
});

describe('owner-confirmed integrations stay attached to the right project', () => {
  const engineering = (id) => selectedProjects.find((project) => project.id === id).highlights.map((item) => item.engineering).join(' ');
  test("Soul Train's names live Stripe and Google OAuth connections", () => {
    expect(engineering('soul-trains')).toContain('Stripe API/webhook');
    expect(engineering('soul-trains')).toContain('Google OAuth scopes');
  });
  test('Drake describes the PunchPass migration and in-progress Stripe transfer', () => {
    expect(engineering('drake')).toContain('PunchPass');
    expect(engineering('drake')).toContain('Stripe billing is in progress');
  });
  test('Melanated Campout names the RegFox API, endpoint, and webhook update path', () => {
    expect(engineering('campout')).toContain('RegFox APIs, endpoints, and webhooks');
  });
  test('ContractorPro does not claim a live Stripe integration', () => {
    expect(JSON.stringify(selectedProjects.find((project) => project.id === 'ernest'))).not.toMatch(/Stripe/i);
  });
});

describe('live app links open the real sign-in pages', () => {
  const expected = { 'soul-trains': 'https://www.soultrainseatery.com/admin/auth', drake: 'https://www.drake.fitness/auth', ernest: 'https://contractorchs.com/login', campout: 'https://go.melanatedcampout.com/staff' };
  for (const [id, url] of Object.entries(expected)) test(`${id} links to its sign-in page`, () => {
    expect(selectedProjects.find((project) => project.id === id)?.signInUrl).toBe(url);
  });
});
