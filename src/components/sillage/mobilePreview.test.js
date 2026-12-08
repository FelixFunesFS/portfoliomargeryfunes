import { test, expect } from 'bun:test';
import { desktopPreview, mobilePreview } from './mobilePreview';

test('phones use the selected Bespoke layout', () => {
  expect(mobilePreview).toBe('bespoke');
});

test('desktop and tablets use the selected steady fan', () => {
  expect(desktopPreview).toBe('fan');
});
