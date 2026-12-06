/** Exact values from 8B Sillage index.gsap.html (MIT, see LICENSE). */
export const sillageMotion = {
  scrollLerp: 0.085,
  rise: { duration: 0.95, ease: 'power3.out', stagger: 0.1 },
  cut: { duration: 1.35, ease: 'expo.inOut' },
  settle: { duration: 1.7, ease: 'expo.out', scale: 1.18 },
  rule: { duration: 1.1, ease: 'power3.inOut' },
  trail: { duration: 1.25, ease: 'power3.out' },
} as const;

export function motionPolicy(paused: boolean, reduced: boolean, touch: boolean) {
  return { animate: !paused && !reduced, smoothScroll: !paused && !reduced && !touch };
}
