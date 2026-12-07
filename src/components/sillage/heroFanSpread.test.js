import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./sillage.css', import.meta.url), 'utf8');
const fanRule = css.match(/\.sillage-preview \.sil-hero-fan \{[^}]*\}/)?.[0] ?? '';
const cardRule = css.match(/\.sillage-preview \.sil-fan-card \{[^}]*\}/)?.[0] ?? '';

test('the fan container never locks the scroll-spread value the hero animates', () => {
  expect(fanRule).not.toContain('--sil-spread');
});

test('the spread preview starts tighter than the steady fan and straightens as it opens', () => {
  const spreadRule = css.match(/\.sillage-preview\[data-desktop-preview='spread'\] \.sil-hero-fan \{[^}]*\}/)?.[0] ?? '';
  const base = (value) => Number(/--sil-fan-base: (\d+)%/.exec(value)?.[1]);
  expect(base(spreadRule)).toBeLessThan(base(fanRule));
  expect(cardRule).toContain('var(--sil-spread, 0)');
  expect(cardRule).toContain('var(--sil-fan-base, 70%)');
});

test('the steady fan keeps the spread pinned closed', () => {
  expect(css).toContain(".sillage-preview[data-desktop-preview='fan'] .sil-hero-media { --sil-spread: 0 !important; }");
});
