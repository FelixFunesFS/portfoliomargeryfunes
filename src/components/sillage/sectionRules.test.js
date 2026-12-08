import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./sillage.css', import.meta.url), 'utf8');

const ruleFor = (selector) =>
  css.match(new RegExp(`\\.sillage-preview \\.${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[^}]*\\}`))?.[0] ?? '';

// A boundary has exactly one owner: the section that opens it, never the list that closes.
test('the enterprise list does not cap itself below Recognition', () => {
  expect(css).not.toMatch(/\.sil-enterprise-link:last-child\s*\{[^}]*border-bottom/);
});

test('the award docket does not cap itself below Education', () => {
  expect(ruleFor('sil-award-docket')).not.toContain('border-bottom');
});

test('Recognition and Education each open with a single rule', () => {
  expect(ruleFor('sil-recognition-section')).toContain('border-top');
  expect(ruleFor('sil-credentials')).toContain('border-top');
});
