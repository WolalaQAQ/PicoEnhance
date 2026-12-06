import { gsap } from 'gsap';

/** Shared, mutable FX state read every frame by the shader, marquee and CSS vars. */
export const fx = {
  vel: 0, // smoothed scroll velocity (px/frame)
  dir: 1,
  holo: 0, // holographic shader layer 0..1 (Manifest stage)
  hero: 1, // hero atmosphere 0..1
  burst: 0, // transient glitch spike 0..1
  pointer: { x: -9999, y: -9999 },
};

export const motionOK = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BAR_COLORS = ['#0a24ff', '#ff2e88', '#22d3ff', '#ffffff', '#8cff3f', '#a56bff'];

/** Full-screen RGB tear flash + shader spike. Cheap: a handful of absolutely positioned bars. */
export function glitchBurst(strength = 1) {
  if (!motionOK()) return;
  gsap.killTweensOf(fx, 'burst');
  fx.burst = Math.max(fx.burst, strength);
  gsap.to(fx, { burst: 0, duration: 0.7 + strength * 0.4, ease: 'expo.out' });

  const layer = document.getElementById('glitch-layer');
  if (!layer) return;
  const bars = Array.from(layer.children) as HTMLElement[];
  const count = Math.max(2, Math.round(bars.length * Math.min(1, strength)));
  bars.forEach((bar, i) => {
    gsap.killTweensOf(bar);
    if (i >= count) return gsap.set(bar, { autoAlpha: 0 });
    const h = gsap.utils.random(2, 34 * strength + 6);
    gsap.set(bar, {
      top: `${gsap.utils.random(0, 100)}%`,
      height: h,
      left: `${gsap.utils.random(-20, 40)}%`,
      width: `${gsap.utils.random(20, 90)}%`,
      background: gsap.utils.random(BAR_COLORS),
      mixBlendMode: i % 2 ? 'screen' : 'difference',
      x: 0,
      autoAlpha: 0,
    });
    gsap
      .timeline({ delay: gsap.utils.random(0, 0.08) })
      .to(bar, { autoAlpha: gsap.utils.random(0.35, 0.9), duration: 0.02 })
      .to(bar, { x: gsap.utils.random(-120, 120), duration: 0.06, ease: 'steps(2)' })
      .to(bar, { autoAlpha: 0, duration: 0.02 })
      .to(bar, { autoAlpha: gsap.utils.random(0.2, 0.6), x: gsap.utils.random(-40, 40), duration: 0.03, delay: 0.04 })
      .to(bar, { autoAlpha: 0, duration: 0.05 });
  });
}
