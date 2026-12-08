import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./sillage.css', import.meta.url), 'utf8');
const fanRule = css.match(/\.sillage-preview \.sil-hero-fan \{[^}]*\}/)?.[0] ?? '';
const cardRule = css.match(/\.sillage-preview \.sil-fan-card \{[^}]*\}/)?.[0] ?? '';

test('the steady fan does not depend on the retired scroll-spread variable', () => {
  expect(fanRule).not.toContain('--sil-spread');
  expect(cardRule).not.toContain('--sil-spread');
});

test('tablet fan geometry has a dedicated compact range', () => {
  expect(css).toContain('@media (min-width: 701px) and (max-width: 1100px)');
  expect(css).toContain('--sil-fan-base: 50%');
  expect(css).toContain('--sil-fan-tilt: 2.5deg');
});
