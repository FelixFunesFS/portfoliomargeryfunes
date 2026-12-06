import { test, expect } from 'bun:test';
import { motionPolicy, sillageMotion } from './motionTokens';

test('pause returns every scene and scroll to static native behavior', () => {
  expect(motionPolicy(true, false, false)).toEqual({ animate: false, smoothScroll: false });
});
test('reduced motion disables animations and smooth scrolling', () => {
  expect(motionPolicy(false, true, false)).toEqual({ animate: false, smoothScroll: false });
});
test('touch keeps native scrolling while allowing unpinned reveals', () => {
  expect(motionPolicy(false, false, true)).toEqual({ animate: true, smoothScroll: false });
});
test('desktop uses the original Sillage glide and shutter durations', () => {
  expect(motionPolicy(false, false, false).smoothScroll).toBe(true);
  expect(sillageMotion.scrollLerp).toBe(0.085);
  expect(sillageMotion.cut.duration).toBe(1.35);
});
