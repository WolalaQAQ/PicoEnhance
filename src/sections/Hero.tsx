import { useEffect, useRef } from 'react';
import { useT } from '../i18n';
import { Scramble } from '../components/Scramble';
import { useChapter } from '../fx/chapter';
import { createHeroRenderer, paintLogo } from '../fx/heroGL';
import { fx, glitchBurst, motionOK } from '../fx/store';
import type { Catalog, Releases } from '../types';
import { channelRange, chColor, chNum, fmtDateTime } from '../lib/util';

export function Hero({ catalog, releases }: { catalog: Catalog; releases: Releases }) {
  const { t, d } = useT();
  const s = releases.summary;
  const latest = s.latestRelease;
  const count = catalog.projects.length;
  const range = channelRange(catalog.projects);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const state = useRef({ intro: motionOK() ? 0 : 1, kick: 0 });

  useChapter(root, {
    burst: 0.8,
    end: 'bottom 6%',
    build: (tl, q) => {
      tl.fromTo(state.current, { intro: 0 }, { intro: 1, duration: 1.7, ease: 'power2.out' }, 0);
      tl.fromTo(q('.hero-chip'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.045, ease: 'power3.out' }, 0.9);
      tl.call(() => glitchBurst(0.5), [], 1.25);
    },
  });

  useEffect(() => {
    const el = canvas.current!;
    const r = createHeroRenderer(el);
    if (!r) return;
    const animate = motionOK();
    const st = state.current;
    let rect: [number, number, number, number] = [0, 0, 1, 1];
    let visible = true;
    let raf = 0;
    const t0 = performance.now();

    const size = () => {
      const c = el.getBoundingClientRect();
      const b = box.current!.getBoundingClientRect();
      r.resize(c.width, c.height);
      rect = [b.left - c.left, b.top - c.top, b.width, b.height];
      r.setLogo(paintLogo(b.width, Math.min(devicePixelRatio || 1, 2), count, range));
    };
    const frame = () => {
      const c = el.getBoundingClientRect();
      const b = box.current!.getBoundingClientRect();
      rect = [b.left - c.left, b.top - c.top, b.width, b.height];
      const leave = animate ? Math.min(1, Math.max(0, -c.top / (c.height * 0.85))) : 0;
      fx.hero = 1 - leave;
      st.kick *= 0.92;
      const mx = fx.pointer.x - c.left;
      const my = fx.pointer.y - c.top;
      const inside = mx > 0 && my > 0 && mx < c.width && my < c.height;
      r.render({
        time: animate ? (performance.now() - t0) / 1000 : 4,
        intro: st.intro,
        leave,
        burst: animate ? Math.min(1.5, fx.burst * 0.8 + st.kick) : 0,
        hover: animate && inside ? 1 : 0,
        mouse: inside ? [mx, my] : [-9999, -9999],
        rect,
      });
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (visible && !document.hidden) frame();
    };

    size();
    frame();
    const ro = new ResizeObserver(() => (size(), frame()));
    ro.observe(el);
    ro.observe(box.current!);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    if (animate) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      r.destroy();
    };
  }, [count, range]);

  const kick = () => {
    if (!motionOK()) return;
    state.current.kick = 1;
    glitchBurst(0.35);
  };

  return (
    <section ref={root} id="top" data-page className="page relative flex h-[100dvh] min-h-[560px] flex-col overflow-hidden">
      <h1 className="sr-only">PicoEnhance</h1>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pt-[calc(var(--frame)+48px)]">
        <div
          ref={box}
          onPointerEnter={kick}
          role="img"
          aria-label={`PicoEnhance ×${count} ${range}`}
          className="aspect-[1000/330] w-[min(86vw,880px)]"
        />
        <p className="mt-8 text-center font-mono text-[13px] tracking-wide text-muted" data-reveal>
          <Scramble text={t(d.heroSub)} />
        </p>
        <div className="mt-6 flex max-w-[640px] flex-wrap items-center justify-center gap-1.5">
          {catalog.projects.map((p) => (
            <a
              key={p.id}
              href="#modules"
              onClick={(e) => {
                e.preventDefault();
                dispatchEvent(new CustomEvent('pe:tune', { detail: p.id }));
              }}
              onPointerEnter={() => glitchBurst(0.15)}
              title={p.name}
              className="hero-chip group flex items-center gap-1.5 rounded-[3px] border border-white/10 bg-black/40 px-2 py-1 font-mono text-[11px] text-muted backdrop-blur transition-colors hover:border-white/40 hover:bg-accent hover:text-white"
            >
              <i className="block h-2 w-2" style={{ background: chColor(p.id) }} />
              CH{chNum(p.channel)}
            </a>
          ))}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 items-end gap-4 px-5 pb-[calc(var(--frame)+18px)] font-mono text-[11px] text-muted sm:grid-cols-3 md:px-10" data-reveal>
        <div className="hidden leading-relaxed sm:block">
          <div>
            <span className="blink text-accent-2">●</span> SIGNAL // {count} CH
          </div>
          <div className="text-subtle">
            {count} MOD · {s.totalStars} ★ · {s.recentReleaseCount} REL
          </div>
        </div>
        <a href="#manifest" className="flex flex-col items-center gap-1 justify-self-center text-white/60 hover:text-white">
          <span className="text-[11px] capitalize">{t(d.scroll)}</span>
          <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true" className="animate-bounce">
            <path d="M1 1l10 9 10-9" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </a>
        {latest && (
          <a href={latest.url} target="_blank" rel="noreferrer" className="hidden text-right leading-relaxed hover:text-fg sm:block">
            <div>
              <span style={{ color: chColor(latest.projectId) }}>■</span> {latest.projectName} <span className="text-fg">{latest.tag}</span>
            </div>
            <div className="text-subtle">{fmtDateTime(latest.publishedAt)}</div>
          </a>
        )}
      </div>
    </section>
  );
}
