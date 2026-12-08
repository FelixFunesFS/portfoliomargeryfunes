import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./sillage.css', import.meta.url), 'utf8');

const ruleFor = (selector) =>
  css.match(new RegExp(`\\.sillage-preview \\.${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[^}]*\\}`))?.[0] ?? '';

// Every filter strip pins below the 61px navigation bar so the story never loses its switcher.
test('the Selected Work shortcut strip sticks below the navigation', () => {
  const rule = ruleFor('sil-work-shortcuts');
  expect(rule).toContain('position: sticky');
  expect(rule).toContain('top: 61px');
  expect(rule).toContain('z-index: 20');
});

test('the case study breakdown tabs stick below the navigation', () => {
  const rule = ruleFor('sil-tabs-list');
  expect(rule).toContain('position: sticky');
  expect(rule).toContain('top: 61px');
  expect(rule).toContain('z-index: 20');
});

test('the mobile work header sticks below the navigation with an opaque background', () => {
  const rule = ruleFor('sil-work-mobile-header');
  expect(rule).toContain('position: sticky');
  expect(rule).toContain('top: 61px');
  expect(rule).toContain('z-index: 20');
  expect(rule).toContain('background: hsl(var(--sil-paper))');
});
