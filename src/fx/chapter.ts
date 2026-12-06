import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from './scroll';
import { glitchBurst, motionOK } from './store';

export type Q = (sel: string) => HTMLElement[];

export interface ChapterOpts {
  /** Add the entry choreography to a fresh, paused timeline. Use fromTo / set only: it is rebuilt on every reset. */
  build?: (tl: gsap.core.Timeline, q: Q) => void;
  onEnter?: () => void;
  onLeave?: () => void;
  burst?: number;
  start?: string;
  end?: string;
  dependencies?: unknown[];
}

/** Shared entry: [data-reveal] blocks glitch in, [data-scramble] text decodes. */
export function revealBlocks(tl: gsap.core.Timeline, q: Q, at = 0) {
  const blocks = q('[data-reveal]');
  if (blocks.length) {
    tl.fromTo(
      blocks,
      { autoAlpha: 0, y: 34, skewX: -6, clipPath: 'inset(0% 0% 100% 0%)' },
      {
        autoAlpha: 1,
        y: 0,
        skewX: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.7,
        ease: 'expo.out',
        stagger: 0.09,
        clearProps: 'clipPath,transform',
      },
      at,
    );
    tl.fromTo(blocks, { filter: 'brightness(2.4) saturate(0)' }, { filter: 'brightness(1) saturate(1)', duration: 0.45, stagger: 0.09, clearProps: 'filter' }, at);
  }
  // Hidden (not emptied) until decode, so layout never shifts under the reader.
  q('[data-scramble]').forEach((el, i) => {
    const text = el.dataset.scramble!;
    tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at + 0.05 + i * 0.08);
    tl.to(el, { duration: Math.min(1.2, 0.4 + text.length * 0.035), scrambleText: { text, chars: el.dataset.chars || '!<>-_\\/[]{}=+*^?#01', speed: 0.7, revealDelay: 0.2 }, ease: 'none' }, at + 0.05 + i * 0.08);
  });
}

/**
 * Auto-play on every entry (down or back up), reset on every leave. No scrub: once a page is
 * entered its timeline runs on its own clock.
 */
export function useChapter(ref: RefObject<HTMLElement | null>, opts: ChapterOpts = {}) {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !motionOK()) return;
      const q: Q = (sel) => Array.from(el.querySelectorAll<HTMLElement>(sel));
      let tl: gsap.core.Timeline | null = null;

      const reset = () => {
        tl?.kill();
        tl = gsap.timeline({ paused: true });
        revealBlocks(tl, q);
        opts.build?.(tl, q);
        tl.progress(0, true).pause();
      };
      const enter = () => {
        reset();
        glitchBurst(opts.burst ?? 0.6);
        tl!.play(0);
        opts.onEnter?.();
      };
      const leave = () => {
        reset();
        opts.onLeave?.();
      };

      reset();
      const st = ScrollTrigger.create({
        trigger: el,
        start: opts.start ?? 'top 62%',
        end: opts.end ?? 'bottom 38%',
        onEnter: enter,
        onEnterBack: enter,
        onLeave: leave,
        onLeaveBack: leave,
      });
      return () => {
        st.kill();
        tl?.kill();
        opts.onLeave?.();
      };
    },
    { scope: ref, dependencies: opts.dependencies ?? [], revertOnUpdate: true },
  );
}
