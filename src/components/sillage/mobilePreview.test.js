import { test, expect } from 'bun:test';
import { resolveMobilePreview } from './mobilePreview';

test('published visitors without a comparison query start in Editorial', () => {
  expect(resolveMobilePreview(null)).toBe('editorial');
});

test('both comparison selections resolve to their requested layout', () => {
  expect(resolveMobilePreview('editorial')).toBe('editorial');
  expect(resolveMobilePreview('visual')).toBe('visual');
});

test('all four additional review directions can be selected', () => {
  expect(resolveMobilePreview('artifact')).toBe('artifact');
  expect(resolveMobilePreview('recruiter')).toBe('recruiter');
  expect(resolveMobilePreview('bespoke')).toBe('bespoke');
  expect(resolveMobilePreview('tracks')).toBe('tracks');
});

test('unknown layout queries fall back to Editorial', () => {
  expect(resolveMobilePreview('unknown')).toBe('editorial');
});