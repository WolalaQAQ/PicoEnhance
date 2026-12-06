import { useEffect, useRef, useState } from 'react';
import { createShader } from '../fx/shader';
import { fx, motionOK } from '../fx/store';
import { DotField } from './DotField';
import { cx } from '../lib/util';

/**
 * `global`: fixed full-viewport field behind the page (dots + scroll/pointer reactive holo).
 * `signal`: framed holographic feed used inside a window; paused while offscreen.
 */
export function ShaderCanvas({ mode, className }: { mode: 'global' | 'signal'; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const sh = createShader(canvas);
    if (!sh) return setFailed(true);
    const animate = motionOK();
    let visible = true;
    let raf = 0;
    const t0 = performance.now();

    const size = () => {
      const r = mode === 'global' ? { width: innerWidth, height: innerHeight } : canvas.getBoundingClientRect();
      sh.resize(r.width, r.height, budget);
    };
    const frame = () => {
      const time = animate ? (performance.now() - t0) / 1000 : 12.0;
      if (mode === 'global') {
        sh.render({
          time,
          mouse: [fx.pointer.x, fx.pointer.y],
          vel: fx.vel,
          holo: fx.holo,
          hero: fx.hero,
          burst: fx.burst,
          scroll: window.scrollY,
        });
      } else {
        const r = canvas.getBoundingClientRect();
        sh.render({
          time: time * 1.4,
          mouse: [fx.pointer.x - r.left, fx.pointer.y - r.top],
          vel: fx.vel * 2,
          holo: 1,
          hero: 0,
          burst: Math.max(fx.burst, 0.12),
          scroll: 0,
        });
      }
    };
    // Adaptive resolution: if frames run long, drop the pixel budget (never below 25%).
    let budget = mode === 'global' ? 2.2e6 : 6e5;
    let slow = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = now - last;
      last = now;
      if (!visible || document.hidden) return;
      if (dt > 26 && dt < 250) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow > 40 && budget > 3e5) {
        budget *= 0.6;
        slow = 0;
        size();
      }
      frame();
    };

    size();
    frame();
    const ro = new ResizeObserver(size);
    ro.observe(mode === 'global' ? document.documentElement : canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (mode === 'signal') io.observe(canvas);
    const onScroll = () => !animate && frame();
    addEventListener('scroll', onScroll, { passive: true });
    if (animate) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener('scroll', onScroll);
      sh.destroy();
    };
  }, [mode]);

  if (failed && mode === 'global') return <DotField />;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cx(mode === 'global' ? 'pointer-events-none fixed inset-0 z-0 h-full w-full' : 'block h-full w-full', className)}
    />
  );
}
