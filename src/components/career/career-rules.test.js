import { test, expect } from 'bun:test';
import { unverifiedNumbers } from '../../../supabase/functions/_shared/career-rules';
test('flags numbers not in the verified record', () => {
  expect(unverifiedNumbers('Cut reporting 45% and saved 90%.', 'reporting 45% faster')).toEqual(['90%']);
});
test('accepts numbers that are in the record', () => {
  expect(unverifiedNumbers('Directed 2 engineers.', 'directing 2 engineers')).toEqual([]);
});
