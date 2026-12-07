// Adapted from 8B Sillage index.gsap.html; MIT notice in ./LICENSE.
import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { motionPolicy, sillageMotion as motion } from './motionTokens';

gsap.registerPlugin(ScrollTrigger);

/** Route-owned scenes: no global triggers or touch interception; the desktop hero owns the only pin. */
export function useSillageMotion(rootRef: RefObject<HTMLDivElement>, paused: boolean, sceneKey?: string) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touch = window.matchMedia('(hover: none), (pointer: coarse), (max-width: 1100px)');
    let stop = () => {};
    const configure = () => {
      stop();
      const policy = motionPolicy(paused, reduced.matches, touch.matches);
      if (!policy.animate) return;
      root.dataset.silMotion = 'gsap';
      const navHeight = () => root.querySelector('.sil-nav-bar')?.getBoundingClientRect().height ?? 60;
      const lenis = policy.smoothScroll ? new Lenis({
        lerp: motion.scrollLerp, anchors: { offset: -navHeight() },
        prevent: (node) => node.closest('[role="dialog"]') !== null,
      }) : undefined;
      const tick = (time: number) => lenis?.raf(time * 1000);
      if (lenis) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        root.dataset.silScroll = 'smooth';
      } else root.dataset.silScroll = 'native';

      const ctx = gsap.context(() => {}, root);
      const registered = new Set<Element>();
      const scenes = new Map<Element, gsap.core.Timeline>();
      const register = () => ctx.add(() => {
        for (const [element, scene] of scenes) {
          if (!root.contains(element)) { scene.scrollTrigger?.kill(); scene.kill(); scenes.delete(element); }
        }
        root.querySelectorAll<HTMLElement>('h2:not(.sr-only), .sil-project-plate, .sil-hero-window, .sil-service, .sil-process li, .sil-career-foundation article, .sil-facts li, .sil-verbs, .sil-detail-screen, .sil-detail-head h1').forEach((element) => {
          if (registered.has(element)) return;
          registered.add(element);
          const timeline = gsap.timeline({ scrollTrigger: {
            trigger: element, start: 'top 88%', toggleActions: 'play none none none',
          } });
          if (element.matches('.sil-project-plate, .sil-hero-window, .sil-detail-screen')) {
            const frame = element.querySelector('.sil-project-image') ?? element;
            timeline.fromTo(frame, { clipPath: 'inset(47% 0% 47% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', ...motion.cut, clearProps: 'clipPath' });
            const picture = frame.querySelector('img');
            if (picture) timeline.fromTo(picture, { scale: motion.settle.scale },
              { scale: 1, duration: motion.settle.duration, ease: motion.settle.ease, clearProps: 'transform' }, 0);
            if (element.matches('.sil-project-plate')) timeline.fromTo(element,
              { '--sil-echo': 1, '--sil-trail-x': '-56px', '--sil-trail-y': '28px' },
              { '--sil-echo': 0, '--sil-trail-x': '0px', '--sil-trail-y': '0px', ...motion.trail }, 0);
          } else if (element.matches('h2, h1')) {
            timeline.fromTo(element, { yPercent: 45, clipPath: 'inset(0% 0% 100% 0%)' },
              { yPercent: 0, clipPath: 'inset(0% 0% -25% 0%)', duration: motion.rise.duration, ease: motion.rise.ease, clearProps: 'clipPath,transform' });
          } else {
            timeline.fromTo(element, { '--sil-rule-progress': '100%' },
              { '--sil-rule-progress': '0%', ...motion.rule });
            // Animate content, not the framed section: each rule has a quiet stagger.
            timeline.fromTo(Array.from(element.children), { y: 16, opacity: 0 },
              { y: 0, opacity: 1, ...motion.rise, clearProps: 'transform,opacity' }, 0);
          }
          scenes.set(element, timeline);
        });
      });
      register();
      ctx.add(() => {
        const inks = root.querySelectorAll('.sil-ink');
        if (inks.length) gsap.fromTo(inks, { yPercent: 42, clipPath: 'inset(0% -30% 100% -30%)' },
          { yPercent: 0, clipPath: 'inset(-20% -30% -60% -30%)', duration: 0.8, stagger: 0.05, ease: 'power3.out', clearProps: 'clipPath,transform' });
        const hero = root.querySelector('.sil-hero');
        if (hero && policy.smoothScroll) {
          const glyphs = hero.querySelectorAll('.sil-glyph');
          const name = hero.querySelector('.sil-name');
          const info = hero.querySelector('.sil-hero-info');
          const media = hero.querySelector('.sil-hero-media');
          const caption = hero.querySelector('.sil-hero-media figcaption');
          const middle = (glyphs.length - 1) / 2;
          const heroOffset = () => root.querySelector('.sil-navigation')?.getBoundingClientRect().height ?? navHeight();
          // Hold the hero for ~0.6 viewport so dispersion and full-bleed expansion finish in view.
          const exit = gsap.timeline({ scrollTrigger: {
            trigger: hero,
            start: () => `top top+=${heroOffset()}`,
            end: () => `+=${Math.round(window.innerHeight * 0.45)}`,
            scrub: true,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          } });
          glyphs.forEach((glyph, index) => {
            const side = index < glyphs.length / 2 ? -1 : 1;
            const inner = middle ? 1 - Math.abs(index - middle) / middle : 1;
            exit.to(glyph, {
              x: () => side * window.innerWidth * (0.62 + inner * 0.3),
              y: () => -window.innerHeight * 0.16,
              scale: 1.12,
              transformOrigin: '50% 0%',
              ease: 'power2.in',
              duration: 1,
            }, 0);
          });
          exit.to(glyphs, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0.6);
          if (name) exit.to(name, { height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, duration: 1, ease: 'power2.inOut' }, 0);
          if (info) exit.to(info, { height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, borderWidth: 0, duration: 1, ease: 'power2.inOut' }, 0);
          if (caption) exit.to(caption, { height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, borderWidth: 0, duration: 1, ease: 'power2.inOut' }, 0);
          // --sil-spread only affects the scroll-spread desktop fan; other heroes ignore it.
          const fan = hero.querySelector('.sil-hero-fan');
          // Parallax handoff: once the pin releases, the cards trail the page and fade while the next section glides in.
          const spacer = hero.parentElement?.classList.contains('pin-spacer') ? hero.parentElement : hero;
          const next = spacer.nextElementSibling;
          if (fan && next) gsap.fromTo(fan, { y: 0, opacity: 1, scale: 1 }, {
            y: () => window.innerHeight * 0.32, opacity: 0, scale: 0.94, ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: () => `top top+=${heroOffset() + window.innerHeight * 0.2}`, scrub: true, invalidateOnRefresh: true },
          });
          if (media) exit.fromTo(media, { '--sil-spread': 0 }, { marginLeft: 0, marginRight: 0, '--sil-spread': 1, duration: 1, ease: 'power2.inOut' }, 0);
        }
        const feature = root.querySelector('.sil-feature');
        const title = feature?.querySelector('h2');
        if (feature && title && !touch.matches) {
          gsap.fromTo(title, { xPercent: 38 }, { xPercent: 0, ease: 'power1.out', scrollTrigger: { trigger: feature, start: 'top bottom', end: 'top 20%', scrub: true } });
        }
        const divider = root.querySelector('.sil-divider');
        if (divider && policy.smoothScroll) divider.querySelectorAll('.sil-divider-line').forEach((line, index) => {
          gsap.fromTo(line, { xPercent: index % 2 ? 40 : -40 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: divider, start: 'top bottom', end: 'center center', scrub: true } });
        });
        const arrow = root.querySelector('.sil-contact h2 > svg');
        if (arrow) gsap.fromTo(arrow, { rotate: -45, scale: 0.8 }, { rotate: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: arrow, start: 'top 95%', end: 'top 50%', scrub: true } });
      });
      let refreshFrame = 0;
      const refresh = () => { cancelAnimationFrame(refreshFrame); refreshFrame = requestAnimationFrame(() => { lenis?.resize(); ScrollTrigger.refresh(); }); };
      const mutations = new MutationObserver(() => { register(); refresh(); });
      mutations.observe(root, { childList: true, subtree: true });
      const onLoad = () => refresh();
      root.addEventListener('load', onLoad, true);
      const onFocus = (event: FocusEvent) => {
        if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
          // Reveal hidden entrance content immediately for keyboard users.
          for (const [element, scene] of scenes) if (element.contains(event.target)) scene.progress(1);
          lenis?.scrollTo(event.target, { immediate: true, offset: -navHeight() - 12 });
        }
      };
      root.addEventListener('focusin', onFocus);
      const hero = root.querySelector('.sil-hero');
      const heroVisibility = new IntersectionObserver(([entry]) => {
        root.dataset.silHeroActive = entry?.isIntersecting ? 'true' : 'false';
      });
      if (hero) heroVisibility.observe(hero);
      let alive = true;
      document.fonts?.ready.then(() => { if (alive) refresh(); });
      refresh();
      stop = () => {
        alive = false;
        mutations.disconnect();
        heroVisibility.disconnect();
        cancelAnimationFrame(refreshFrame);
        root.removeEventListener('load', onLoad, true);
        root.removeEventListener('focusin', onFocus);
        ctx.revert();
        if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); gsap.ticker.lagSmoothing(500, 33); }
        delete root.dataset.silMotion;
        delete root.dataset.silScroll;
        delete root.dataset.silHeroActive;
      };
    };
    configure();
    reduced.addEventListener('change', configure);
    touch.addEventListener('change', configure);
    return () => { stop(); reduced.removeEventListener('change', configure); touch.removeEventListener('change', configure); };
  }, [rootRef, paused, sceneKey]);
}
