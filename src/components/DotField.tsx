import { useEffect, useRef } from 'react';

const PALETTE = ['#ffffff', '#0a24ff', '#3a52ff', '#22d3ff', '#ff2e88', '#8cff3f', '#ffd60a', '#a56bff'];

function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** LED-wall style dot matrix that sits behind the whole page. */
export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    const GAP = 14;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const time = t / 1000;
      const scrollY = scrollY_();
      mouse.x += (mouse.tx - mouse.x) * 0.18;
      mouse.y += (mouse.ty - mouse.y) * 0.18;
      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / GAP) + 1;
      const rows = Math.ceil(h / GAP) + 1;
      const shift = Math.floor(scrollY / GAP);
      const offY = -(scrollY % GAP);
      for (let r = 0; r < rows; r++) {
        const gy = r + shift;
        const y = r * GAP + offY;
        const band = Math.max(0, 1 - y / (h * 0.55));
        for (let c = 0; c < cols; c++) {
          const x = c * GAP;
          const n =
            Math.sin(c * 0.11 + time * 0.6) * Math.cos(gy * 0.07 - time * 0.45) +
            Math.sin((c + gy) * 0.045 + time * 0.3) * 0.8 +
            Math.sin(c * 0.023 - gy * 0.031 + time * 0.21) * 0.6;
          const rnd = hash(c, gy);
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const md = Math.sqrt(dx * dx + dy * dy);
          const halo = md < 150 ? 1 - md / 150 : 0;
          let a = 0.06;
          let color = '#ffffff';
          if (n > 1.2 - band * 1.0 && rnd > 0.3) {
            a = 0.22 + band * 0.6;
            color = PALETTE[Math.floor(rnd * 997) % PALETTE.length];
          }
          if (halo > 0) {
            a = Math.max(a, halo * 0.9);
            if (rnd > 0.6) color = halo > 0.5 ? '#ffffff' : '#3a52ff';
          }
          ctx.globalAlpha = a;
          ctx.fillStyle = color;
          const s = a > 0.2 ? 2.4 : 1.6;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const scrollY_ = () => window.scrollY;

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t;
      draw(t);
    };

    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    const onLeave = () => {
      mouse.tx = -9999;
      mouse.ty = -9999;
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop);
    };
    const onScroll = () => reduce && draw(0);

    resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);
    addEventListener('scroll', onScroll, { passive: true });
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('scroll', onScroll);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
