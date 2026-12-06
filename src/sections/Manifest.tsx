import { useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { useT } from '../i18n';
import { Window } from '../components/Window';
import { ShaderCanvas } from '../components/ShaderCanvas';
import { gsap } from '../fx/scroll';
import { useChapter } from '../fx/chapter';
import { fx, glitchBurst } from '../fx/store';
import type { Catalog, Releases } from '../types';
import { channelRange, chColor, chNum, cx, fmtDateTime, rootRank } from '../lib/util';

/** Text node owned by the DOM (not React) so the entry timeline can retype it. */
function Typed({ text, className, tag: Tag = 'div' }: { text: string; className?: string; tag?: 'div' | 'span' }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    ref.current!.textContent = text;
  }, [text]);
  return <Tag ref={ref as never} className={className} data-type={text} />;
}

function Timecode() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let visible = false;
    const t0 = performance.now();
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const tick = () => {
      if (!visible) return;
      const s = (performance.now() - t0) / 1000;
      const p = (n: number) => String(Math.floor(n)).padStart(2, '0');
      el.textContent = `${p(s / 60)}:${p(s % 60)}:${p((s * 30) % 30)}`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);
  return <span ref={ref} className="tabular-nums">00:00:00</span>;
}

const FRAME_PX = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frame')) || 0;

/** Title-bar drag (clamped to the viewport inside the marquee frame) + click-to-front. */
function useStageWindows() {
  const z = useRef(30);
  const drag = useRef<{ el: HTMLElement; id: number; x: number; y: number; ox: number; oy: number; rect: DOMRect } | null>(null);

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.zIndex = String(++z.current);
    const target = e.target as HTMLElement;
    if (e.button !== 0 || !target.closest('.win-bar') || target.closest('a,button')) return;
    // GSAP writes `translate: none` when it animates transforms, so the drag offset lives in data-*.
    const ox = +(el.dataset.dx ?? 0);
    const oy = +(el.dataset.dy ?? 0);
    drag.current = { el, id: e.pointerId, x: e.clientX, y: e.clientY, ox, oy, rect: el.getBoundingClientRect() };
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    e.preventDefault();
    glitchBurst(0.18);
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const f = FRAME_PX() + 4;
    const { rect: r } = d;
    const minX = f - r.left;
    const maxX = Math.max(minX, innerWidth - f - r.right);
    const minY = f - r.top;
    const maxY = Math.max(minY, innerHeight - f - r.bottom);
    const dx = Math.min(maxX, Math.max(minX, e.clientX - d.x));
    const dy = Math.min(maxY, Math.max(minY, e.clientY - d.y));
    d.el.dataset.dx = String(d.ox + dx);
    d.el.dataset.dy = String(d.oy + dy);
    d.el.style.translate = `${d.ox + dx}px ${d.oy + dy}px`;
  };
  const onPointerUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.el.classList.remove('dragging');
    drag.current = null;
  };
  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
}

type Pos = { l: string; t: string; w: string };

function StageWin({
  pos,
  order,
  title,
  dark,
  children,
  bodyClass,
  handlers,
  className,
}: {
  pos: Pos;
  order: number;
  title: ReactNode;
  dark?: boolean;
  children: ReactNode;
  bodyClass?: string;
  handlers: ReturnType<typeof useStageWindows>;
  className?: string;
}) {
  return (
    <div
      className={cx('stage-win', className)}
      data-order={order}
      style={{ ['--l' as string]: pos.l, ['--t' as string]: pos.t, ['--w' as string]: pos.w, zIndex: 10 + order } as CSSProperties}
      {...handlers}
    >
      <Window title={title} dark={dark} bodyClass={bodyClass} className="h-full">
        {children}
      </Window>
    </div>
  );
}

export function Manifest({ catalog, releases }: { catalog: Catalog; releases: Releases }) {
  const { d, t, lang } = useT();
  const root = useRef<HTMLElement>(null);
  const handlers = useStageWindows();
  const s = releases.summary;
  const range = channelRange(catalog.projects);

  const chs = catalog.projects.map((p) => `CH${chNum(p.channel)}`);
  const sweep = [...new Set([chs[0], chs[Math.floor(chs.length / 2)], chs[chs.length - 1]])].join('... ') + '...';
  const lines = d.manifestLines[lang].map((l) => (l === '{channels}' ? sweep : l));
  const rows = [
    `devices: ${catalog.devices.map((x) => x.label.en).join(' · ')}`,
    `root: ${catalog.rootModes.map((x) => x.id).join(' | ')}`,
    'sync: 0 */6 * * *',
  ];
  const stats = [
    { v: catalog.projects.length, k: 'modules' },
    { v: s.totalStars, k: 'stars' },
    { v: s.recentReleaseCount, k: 'releases' },
    { v: s.recentAssetDownloads, k: 'downloads' },
  ];
  const compat = catalog.devices.map((dev) => ({
    dev,
    counts: catalog.rootModes.map(
      (rm) => catalog.projects.filter((p) => p.devices.includes(dev.id) && rootRank(rm.id) >= rootRank(p.rootLevel)).length,
    ),
  }));
  const max = Math.max(1, ...compat.flatMap((c) => c.counts));

  useChapter(root, {
    burst: 0.9,
    dependencies: [lang, catalog],
    onEnter: () => gsap.to(fx, { holo: 0.92, duration: 0.9, ease: 'power2.out', overwrite: 'auto' }),
    onLeave: () => gsap.to(fx, { holo: 0, duration: 0.6, ease: 'power2.in', overwrite: 'auto' }),
    build: (tl, q) => {
      const wins = q('.stage-win').sort((a, b) => +a.dataset.order! - +b.dataset.order!);
      wins.forEach((w, i) => {
        const at = 0.12 + i * 0.2;
        // Animate the inner chrome: the wrapper's CSS `translate` belongs to the drag handler.
        tl.fromTo(
          w.firstElementChild,
          { autoAlpha: 0, scale: 0.78, y: 46, filter: 'brightness(2.6) saturate(0) blur(2px)' },
          { autoAlpha: 1, scale: 1, y: 0, filter: 'brightness(1) saturate(1) blur(0px)', duration: 0.42, ease: 'back.out(1.8)', clearProps: 'filter' },
          at,
        );
        tl.call(() => glitchBurst(0.32), [], at);
      });

      // typewriter
      let at = 0.3;
      for (const el of q('.mf-type')) {
        const full = el.dataset.type ?? '';
        el.textContent = '';
        const o = { n: 0 };
        const dur = Math.max(0.05, full.length * 0.011);
        tl.fromTo(o, { n: 0 }, { n: full.length, duration: dur, ease: 'none', onUpdate: () => (el.textContent = full.slice(0, Math.round(o.n))) }, at);
        at += dur + 0.015;
      }

      for (const el of q('.mf-count')) {
        const v = +(el.dataset.type ?? 0);
        const o = { v: 0 };
        el.textContent = '00';
        tl.fromTo(
          o,
          { v: 0 },
          { v, duration: 1.1, ease: 'power3.out', onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, '0')) },
          0.45,
        );
      }
      tl.fromTo(q('.mf-ch'), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, stagger: 0.04, duration: 0.2, ease: 'power2.out' }, 0.6);
      tl.fromTo(q('.mf-bar'), { scaleY: 0 }, { scaleY: 1, stagger: 0.05, duration: 0.55, ease: 'power3.out' }, 0.95);
      tl.fromTo(q('.mf-bar-n'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.25 }, 1.15);
    },
  });

  return (
    <section ref={root} id="manifest" data-page aria-label="Manifest" className="page relative overflow-hidden py-[calc(var(--frame)+64px)] min-[900px]:h-[100dvh] min-[900px]:py-0">
      <div className="stage relative z-[1] mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-5 md:px-10 min-[900px]:absolute min-[900px]:inset-x-0 min-[900px]:top-[calc(var(--frame)+64px)] min-[900px]:bottom-[calc(var(--frame)+24px)] min-[900px]:block">
        <div className="stage-inner relative flex h-full w-full flex-col gap-5 min-[900px]:block">
          <StageWin pos={{ l: '0%', t: '0%', w: '41%' }} order={0} title="picoenhance.exe" bodyClass="flex h-full flex-col p-5" handlers={handlers} className="min-[900px]:h-[92%]">
            <div className="font-pixel text-[14px] leading-[1.55] xl:text-[16px]">
              <div className="flex">
                <span className="mr-2 font-bold text-accent">$</span>
                <Typed tag="span" className="mf-type font-bold" text="./picoenhance --manifest" />
              </div>
              <div className="mt-3">
                {lines.map((l, i) =>
                  l === '' ? (
                    <div key={i} className="h-[0.8em]" />
                  ) : (
                    <Typed key={i} text={l} className={cx('mf-type min-h-[1.55em]', l.startsWith('[WARN]') && 'text-[#d4004f]', i === 0 && 'font-bold text-accent')} />
                  ),
                )}
              </div>
              <div className="mt-1 flex items-center">
                <span className="mr-2 font-bold text-accent">$</span>
                <span className="blink inline-block h-[1em] w-[0.6em] bg-ink" />
              </div>
            </div>
            <div className="mt-auto flex flex-col gap-1 border-t border-black/10 pt-3 font-mono text-[11.5px] text-[#3a404d]">
              {rows.map((r) => (
                <Typed key={r} text={r} className="mf-type min-h-[1.4em]" />
              ))}
            </div>
          </StageWin>

          <StageWin pos={{ l: '44%', t: '1%', w: '30%' }} order={1} title="status.json" dark bodyClass="p-4" handlers={handlers}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              {stats.map((x) => (
                <div key={x.k}>
                  <Typed
                    text={String(x.v).padStart(2, '0')}
                    className="mf-count font-display text-[clamp(2rem,3.4vw,3.1rem)] leading-none font-extrabold tracking-[-0.04em] tabular-nums"
                  />
                  <div className="mt-1 font-mono text-[10px] tracking-widest text-subtle uppercase">/ {x.k}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-white/10 pt-2 font-mono text-[10.5px] text-subtle">
              {t(d.synced)} {fmtDateTime(releases.generatedAt)}
            </div>
          </StageWin>

          <StageWin pos={{ l: '77%', t: '5%', w: '23%' }} order={2} title="channels.txt" bodyClass="p-2" handlers={handlers}>
            <div className="max-h-[280px] overflow-hidden">
              {catalog.projects.map((p) => (
                <a
                  key={p.id}
                  href="#modules"
                  onClick={(e) => (e.preventDefault(), dispatchEvent(new CustomEvent('pe:tune', { detail: p.id })))}
                  className="mf-ch flex items-center gap-2 rounded-[2px] px-1.5 py-[3px] font-pixel text-[11.5px] text-[#2b303b] hover:bg-accent hover:text-white"
                >
                  <i className="block h-2 w-2 shrink-0" style={{ background: chColor(p.id) }} />
                  <span className="opacity-60">CH{chNum(p.channel)}</span>
                  <span className="truncate">{p.name}</span>
                </a>
              ))}
            </div>
          </StageWin>

          <StageWin pos={{ l: '47%', t: '33%', w: '36%' }} order={3} title={`signal.mov — ${range}`} dark bodyClass="relative aspect-[16/10]" handlers={handlers}>
            <ShaderCanvas mode="signal" />
            <div className="crt-lines" />
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 font-mono text-[11px] text-white mix-blend-difference">
              <div className="flex justify-between">
                <span>
                  <span className="blink text-[#ff2e88]">●</span> REC <Timecode />
                </span>
                <span>{range}</span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <span className="font-display text-[clamp(18px,2.2vw,28px)] leading-none font-black">HEADSET → HOST</span>
                <span className="shrink-0">[SIGNAL FOUND]</span>
              </div>
            </div>
          </StageWin>

          <StageWin pos={{ l: '71%', t: '59%', w: '29%' }} order={4} title="compat.ini" bodyClass="p-3" handlers={handlers}>
            <div className="flex items-end gap-3">
              {compat.map(({ dev, counts }) => (
                <div key={dev.id} className="flex min-w-0 flex-1 flex-col">
                  <div className="flex h-[96px] items-end gap-[3px] border-b border-black/15">
                    {counts.map((c, i) => (
                      <div key={i} className="relative flex h-full flex-1 flex-col justify-end" title={`${dev.label.en} · ${catalog.rootModes[i].id}: ${c}`}>
                        <span className="mf-bar-n mb-0.5 text-center font-mono text-[10px] text-[#3a404d]">{c}</span>
                        <span
                          className="mf-bar block origin-bottom"
                          style={{ height: `${(c / max) * 72}%`, background: ['#0a24ff', '#3a52ff', '#ff2e88', '#22d3ff'][i % 4] }}
                        />
                      </div>
                    ))}
                  </div>
                  <span className="mt-1 truncate font-mono text-[10px] font-bold text-ink">{dev.label.en}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[9.5px] text-[#6b7080]">
              {catalog.rootModes.map((r, i) => (
                <span key={r.id} className="flex items-center gap-1">
                  <i className="block h-2 w-2" style={{ background: ['#0a24ff', '#3a52ff', '#ff2e88', '#22d3ff'][i % 4] }} />
                  {r.id}
                </span>
              ))}
            </div>
          </StageWin>
        </div>
      </div>
    </section>
  );
}
