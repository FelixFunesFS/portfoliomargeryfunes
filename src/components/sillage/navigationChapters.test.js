import { expect, test } from 'bun:test';
import { activeNavigationChapter, navigationChapters } from './navigationChapters';

test('the current chapter follows the last section above the reading line, not dataset order', () => {
  expect(activeNavigationChapter([{ id: 'work', top: -900 }, { id: 'education', top: 500 }, { id: 'corporate', top: 76 }], 140)).toBe('corporate');
  expect(activeNavigationChapter([{ id: 'work', top: 400 }], 140)).toBe(null);
});
test('approach continues the how-I-work chapter in both editions', () => {
  for (const language of ['en', 'es']) {
    expect(navigationChapters(language, 'ux').find(chapter => chapter.id === 'expertise')?.sections).toEqual(['sil-expertise', 'sil-approach']);
  }
});