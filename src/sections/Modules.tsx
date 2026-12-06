import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, GitFork, Github, Star, CircleDot } from 'lucide-react';
import { useT } from '../i18n';
import { Section } from '../components/Section';
import { Window } from '../components/Window';
import { ModuleArt } from '../components/ModuleArt';
import type { Catalog, Category, DeviceId, Releases } from '../types';
import { chColor, chNum, cx, fmtDate } from '../lib/util';
import { Scramble } from '../components/Scramble';
import { gsap, scrollToId } from '../fx/scroll';
import { glitchBurst, motionOK } from '../fx/store';

const TEARS = 7;

export function Modules({ catalog, releases }: { catalog: Catalog; releases: Releases }) {
  const { t, d, lang, catLabel, sideLabel } = useT();
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [dev, setDev] = useState<DeviceId | 'all'>('all');
  const [current, setCurrent] = useState(catalog.projects[0].id);
  const [glitchKey, setGlitchKey] = useState(0);

  const cats = useMemo(() => [...new Set(catalog.projects.map((x) => x.category))], [catalog]);
  const list = useMemo(
    () => catalog.projects.filter((p) => (cat === 'all' || p.category === cat) && (dev === 'all' || p.devices.includes(dev))),
    [catalog, cat, dev],
  );

  useEffect(() => {
    if (list.length && !list.some((p) => p.id === current)) setCurrent(list[0].id);
  }, [list, current]);

  useEffect(() => {
    const onTune = (e: Event) => {
      setCat('all');
      setDev('all');
      setCurrent((e as CustomEvent<string>).detail);
      scrollToId('modules');
    };
    addEventListener('pe:tune', onTune);
    return () => removeEventListener('pe:tune', onTune);
  }, []);

  const card = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const prevIdx = useRef(-1);

  // CRT channel switch: collapse/flash, RGB split, static, horizontal tears, OSD, art pulse.
  useEffect(() => {
    setGlitchKey((k) => k + 1);
    const i = catalog.projects.findIndex((x) => x.id === current);
    const dir = i >= prevIdx.current ? 1 : -1;
    const first = prevIdx.current === -1;
    prevIdx.current = i;
    if (first || !motionOK() || !card.current) return;
    glitchBurst(0.4);
    const c = card.current;
    const q = gsap.utils.selector(c);
    c.style.filter = 'url(#rgb-card)';
    const tl = gsap.timeline({ onComplete: () => (c.style.filter = '') });
    tl.fromTo(c, { scaleY: 0.02, scaleX: 1.15, filter: 'url(#rgb-card) brightness(3.2)' }, { scaleY: 1, scaleX: 1, filter: 'url(#rgb-card) brightness(1)', duration: 0.36, ease: 'expo.out' })
      .fromTo('#rgb-card-r', { attr: { dx: -18 } }, { attr: { dx: 0 }, duration: 0.55, ease: 'steps(6)' }, 0)
      .fromTo('#rgb-card-b', { attr: { dx: 18 } }, { attr: { dx: 0 }, duration: 0.55, ease: 'steps(6)' }, 0)
      .fromTo(q('.crt-noise'), { opacity: 0.9 }, { opacity: 0, duration: 0.45, ease: 'steps(5)' }, 0)
      .fromTo(q('.art-pulse'), { scale: 1.08 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }, 0.1)
      .fromTo(q('.ch-osd'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, delay: 0.75, ease: 'steps(3)' }, 0);
    q('.tear').forEach((bar, k) => {
      tl.fromTo(
        bar,
        { autoAlpha: 0, top: `${gsap.utils.random(0, 96)}%`, height: gsap.utils.random(2, 18), x: 0 },
        { autoAlpha: 0.9, x: gsap.utils.random(-60, 60), duration: 0.05, ease: 'steps(1)', yoyo: true, repeat: 3 },
        k * 0.025,
      ).set(bar, { autoAlpha: 0 });
    });
    if (detail.current) gsap.fromTo(detail.current, { x: 40 * dir, autoAlpha: 0.15 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' });
    return () => {
      tl.kill();
      c.style.filter = '';
    };
  }, [current]);

  const p = catalog.projects.find((x) => x.id === current) ?? catalog.projects[0];
  const idx = list.findIndex((x) => x.id === p.id);
  const goTo = (i: number) => list.length && setCurrent(list[(i + list.length) % list.length].id);
  const step = (dir: number) => goTo(idx + dir);
  const r = releases.repos[p.id];
  const color = chColor(p.id);
  const total = String(catalog.projects.length).padStart(2, '0');

  return (
    <Section
      id="modules"
      title={t(d.modulesTitle)}
      command={`pe tune --ch ${chNum(p.channel)}`}
      outline="CREW"
      outlineSide="right"
      chapter={{
        dependencies: [lang],
        build: (tl, q) => {
          tl.fromTo(q('.mod-row button'), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.035, ease: 'power2.out' }, 0.35);
          tl.fromTo(q('.art-pulse'), { scale: 0.6, autoAlpha: 0, filter: 'brightness(3)' }, { scale: 1, autoAlpha: 1, filter: 'brightness(1)', duration: 0.6, ease: 'expo.out', clearProps: 'filter' }, 0.45);
          tl.fromTo(q('.mod-meta > *'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power3.out' }, 0.55);
        },
      }}
    >
      <div className="mb-6 flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-5" data-reveal>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="chip" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
            {t(d.all)}
          </button>
          {cats.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {t(catLabel(c))}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="chip" aria-pressed={dev === 'all'} onClick={() => setDev('all')}>
            {t(d.devices)}: {t(d.all)}
          </button>
          {catalog.devices.map((x) => (
            <button key={x.id} type="button" className="chip" aria-pressed={dev === x.id} onClick={() => setDev(x.id)}>
              {t(x.label)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[230px_310px_minmax(0,1fr)]">
        <div data-reveal>
          <Window title="channels.txt" bodyClass="p-2">
            {list.length === 0 && <p className="p-3 font-pixel text-[13px] text-[#6b7080]">{t(d.noMatch)}</p>}
            <div
              role="listbox"
              aria-label="Modules"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') (e.preventDefault(), step(1));
                if (e.key === 'ArrowUp') (e.preventDefault(), step(-1));
              }}
              className="outline-none"
            >
              {cats
                .filter((c) => list.some((x) => x.category === c))
                .map((c) => (
                  <div key={c} className="mod-row">
                    <div className="px-2.5 pt-2 pb-1 font-pixel text-[12px] font-bold text-accent">{t(catLabel(c))}</div>
                    {list
                      .filter((x) => x.category === c)
                      .map((x) => (
                        <button
                          key={x.id}
                          type="button"
                          role="option"
                          aria-selected={x.id === p.id}
                          onClick={() => goTo(list.indexOf(x))}
                          className={cx(
                            'flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-[6px] text-left font-pixel text-[12.5px]',
                            x.id === p.id ? 'bg-accent text-white' : 'text-[#2b303b] hover:bg-black/5',
                          )}
                        >
                          <i className="block h-2.5 w-2.5 shrink-0 border border-black/10" style={{ background: chColor(x.id) }} />
                          <span className={x.id === p.id ? 'text-white/70' : 'text-[#6b7080]'}>CH{chNum(x.channel)}</span>
                          <span className="truncate">{x.name}</span>
                        </button>
                      ))}
                  </div>
                ))}
            </div>
          </Window>
        </div>

        <div data-reveal>
          <Window title={`ch${chNum(p.channel)}_${p.id}.bin`} bodyClass="relative">
            <div className="relative origin-center overflow-hidden" ref={card}>
              <div className="art-pulse">
                <ModuleArt key={p.id} id={p.id} label={p.topology?.layer} />
              </div>
              <div className="crt-lines" />
              <div className="crt-noise" />
              {Array.from({ length: TEARS }, (_, k) => (
                <i key={k} className="tear" style={{ background: k % 2 ? color : k % 3 ? '#fff' : '#22d3ff' }} />
              ))}
              <div className="pointer-events-none absolute inset-x-0 top-[47%] flex justify-center px-2">
                <span
                  key={glitchKey}
                  data-text={p.name}
                  className="glitch font-display text-[clamp(1.4rem,2.6vw,2rem)] font-black tracking-[-0.03em] text-white italic [text-shadow:0_0_1px_#000,2px_2px_0_#000,-1px_-1px_0_#000]"
                >
                  {p.name}
                </span>
              </div>
              <div className="ch-osd pointer-events-none invisible absolute top-3 right-3 font-pixel text-[26px] leading-none text-[#8cff3f] opacity-0 [text-shadow:0_0_8px_#8cff3f]">
                CH {chNum(p.channel)}
              </div>
            </div>
            <div className="flex justify-between border-t border-black/10 px-2.5 py-1.5 font-mono text-[10.5px] text-[#5b6170]">
              <span>
                CH {chNum(p.channel)} / {total}
              </span>
              <span>[SIGNAL FOUND]</span>
            </div>
          </Window>
          <div className="mt-3 flex justify-between">
            <button type="button" className="chip" onClick={() => step(-1)} aria-label={t(d.prev)}>
              <ChevronLeft size={14} /> {t(d.prev)}
            </button>
            <button type="button" className="chip" onClick={() => step(1)} aria-label={t(d.next)}>
              {t(d.next)} <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="relative min-w-0" data-reveal>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 right-0 hidden font-display text-[7.5rem] leading-none font-black tracking-[-0.05em] text-transparent [writing-mode:vertical-rl] xl:block"
            style={{ WebkitTextStroke: `1.5px ${color}`, opacity: 0.35 }}
          >
            {p.name.toLowerCase()}
          </div>
          <div ref={detail} className="mod-meta relative xl:pr-36">
            <div className="flex items-start gap-2">
              <Scramble
                text={chNum(p.channel)}
                enter={false}
                chars="0123456789"
                duration={0.4}
                className="font-display text-[clamp(3.6rem,6.4vw,5.2rem)] leading-[0.8] font-black tracking-[-0.06em]"
              />
              <span className="mt-1 font-mono text-[20px] text-muted">/ {total}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-[2px] bg-chrome px-1.5 py-[2px] font-mono text-[11px] font-bold text-ink">{t(catLabel(p.category))}</span>
              <span className="rounded-[2px] px-1.5 py-[2px] font-mono text-[11px] font-bold text-ink" style={{ background: color }}>
                {t(sideLabel(p.side))}
              </span>
              {r?.latestTag && <span className="rounded-[2px] bg-accent px-1.5 py-[2px] font-mono text-[11px] font-bold text-white">{r.latestTag}</span>}
            </div>
            <h3
              className="mt-3 font-display leading-[0.95] font-extrabold tracking-[-0.04em] break-words"
              style={{ fontSize: `clamp(1.6rem, ${Math.min(5.2, 62 / p.name.length).toFixed(2)}vw, ${Math.min(3.4, 40 / p.name.length).toFixed(2)}rem)` }}
            >
              <Scramble text={p.name} enter={false} duration={0.45} />
            </h3>
            <div className="mt-2 font-mono text-[12px] leading-relaxed text-muted">
              <div>
                <span className="text-accent-2">$</span> {p.cliCmd}
              </div>
              <div>
                [SIGNAL FOUND] <span style={{ color }}>{p.topology.layer}</span>
              </div>
            </div>
            <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-fg/90">{t(p.tagline)}</p>
            <ul className="mt-3 flex max-w-xl flex-col gap-1.5">
              {p.highlights[lang].map((h, i) => (
                <li key={i} className="flex gap-3 text-[13px] leading-relaxed text-muted">
                  <span className="mt-[7px] block h-1.5 w-1.5 shrink-0" style={{ background: color }} />
                  {h}
                </li>
              ))}
            </ul>

            <dl className="mt-4 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-t border-line pt-3 font-mono text-[12px]">
              <dt className="text-subtle">{t(d.firmware)}</dt>
              <dd>{p.firmware}</dd>
              <dt className="text-subtle">{t(d.root)}</dt>
              <dd>{t(catalog.rootModes.find((x) => x.id === p.rootLevel)!.label)}</dd>
              <dt className="text-subtle">{t(d.devices)}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {catalog.devices.map((x) => (
                  <span
                    key={x.id}
                    className={cx('rounded-[2px] border px-1.5', p.devices.includes(x.id) ? 'border-fg/40 text-fg' : 'border-line text-subtle line-through')}
                  >
                    {t(x.label)}
                  </span>
                ))}
              </dd>
              {r && (
                <>
                  <dt className="text-subtle">{t(d.version)}</dt>
                  <dd>
                    {r.latestTag ?? '—'} <span className="text-subtle">· {fmtDate(r.latestPublishedAt)} · {p.license}</span>
                  </dd>
                  <dt className="text-subtle">GitHub</dt>
                  <dd className="flex gap-4">
                    <span className="flex items-center gap-1">
                      <Star size={12} /> {r.stars}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork size={12} /> {r.forks}
                    </span>
                    <span className="flex items-center gap-1">
                      <CircleDot size={12} /> {r.openIssues}
                    </span>
                  </dd>
                </>
              )}
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              <a className="btn" href={r?.latestUrl ?? `https://github.com/${catalog.owner}/${p.repo}/releases`} target="_blank" rel="noreferrer">
                {t(d.release)} {r?.latestTag} <ExternalLink size={13} />
              </a>
              <a className="btn ghost" href={r?.url ?? `https://github.com/${catalog.owner}/${p.repo}`} target="_blank" rel="noreferrer">
                <Github size={14} /> {t(d.repo)}
              </a>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
