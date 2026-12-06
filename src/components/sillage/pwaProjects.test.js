import { describe, expect, test } from 'bun:test';
import { selectedProjects } from './pwaProjects';

describe('five highest-impact capabilities per requested PWA', () => {
  for (const id of ['soul-trains', 'drake', 'rooted', 'ernest', 'campout']) {
    test(`${id} has exactly five highlights`, () => {
      const project = selectedProjects.find((item) => item.id === id);
      expect(project?.highlights).toHaveLength(5);
    });
  }
  test('the selected roster includes all five requested apps', () => {
    expect(selectedProjects.map((project) => project.id).sort()).toEqual(['campout', 'drake', 'ernest', 'rooted', 'soul-trains']);
  });
});