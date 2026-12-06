import { useLayoutEffect, type RefObject } from 'react';

/** Template motion without experimental scroll timelines or intercepted scrolling. */
export function useSillageMotion(rootRef: RefObject<HTMLDivElement>, paused: boolean) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop = () => {};

    const configure = () => {
      stop();
      if (paused || preference.matches || !('IntersectionObserver' in window)) return;
      root.dataset.silMotion = 'running';
      const observed = new Set<Element>();
      const revealTargets = new Map<Element, Set<Element>>();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealTargets.get(entry.target)?.forEach((target) => target.classList.add('sil-in'));
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
      const register = () => {
        root.querySelectorAll('h2, .sil-project-image, .sil-hero-window, .sil-project-plate, .sil-verbs, .sil-service, .sil-process li, .sil-feature, .sil-about, .sil-contact').forEach((element) => {
          if (observed.has(element)) return;
          observed.add(element);
          // Observe an unclipped frame: hidden text masks cannot intersect themselves.
          const trigger = element.matches('h2, .sil-project-image, .sil-hero-window')
            ? element.parentElement ?? element : element;
          const targets = revealTargets.get(trigger) ?? new Set<Element>();
          targets.add(element);
          revealTargets.set(trigger, targets);
          observer.observe(trigger);
        });
      };
      register();
      // Filtering replaces project plates; observe the new evidence as well.
      const mutations = new MutationObserver(register);
      mutations.observe(root, { childList: true, subtree: true });
      const hero = root.querySelector('.sil-hero');
      const heroObserver = new IntersectionObserver(([entry]) => {
        root.dataset.silHeroActive = entry?.isIntersecting ? 'true' : 'false';
      });
      if (hero) heroObserver.observe(hero);
      let frame = 0;
      const update = () => {
        frame = 0;
        if (!hero) return;
        const box = hero.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (60 - box.top) / Math.max(1, box.height * 0.7)));
        root.style.setProperty('--sil-scroll', String(progress));
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      update();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      stop = () => {
        observer.disconnect();
        mutations.disconnect();
        heroObserver.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
        delete root.dataset.silMotion;
        delete root.dataset.silHeroActive;
        root.style.removeProperty('--sil-scroll');
      };
    };
    configure();
    preference.addEventListener('change', configure);
    return () => { stop(); preference.removeEventListener('change', configure); };
  }, [rootRef, paused]);
}