import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { useT } from '../i18n';
import { Section } from '../components/Section';
import { Window } from '../components/Window';
import type { Catalog, Project, Releases, TopologyLink } from '../types';
import { chColor, chNum, cx } from '../lib/util';
import { COL_X, layoutTopology, NODE_H, NODE_W, PILL } from '../lib/topology';
import { gsap } from '../fx/scroll';
import { glitchBurst, motionOK } from '../fx/store';

type Focus = { kind: 'node'; id: string } | { kind: 'link'; index: number } | null;

/** One signal pulse: headset port → protocol pill → host port, lighting both nodes. */
function pulse(svg: SVGSVGElement, link: TopologyLink, i: number, dur = 0.8) {
  const segs = Array.from(svg.querySelectorAll<SVGPathElement>(`.tp-path[data-link="${i}"]`));
  const dot = svg.querySelector<SVGCircleElement>(`.tp-pulse[data-link="${i}"]`);
  const pill = svg.querySelector(`.tp-pill-flash[data-link="${i}"]`);
  const src = svg.querySelector(`.tp-glow[data-node="${link.from}"]`);
  const dst = svg.querySelector(`.tp-glow[data-node="${link.to}"]`);
  const tl = gsap.timeline();
  if (!dot || segs.length < 2) return tl;
  tl.set(dot, { autoAlpha: 1 }, 0);
  if (src) tl.fromTo(src, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, 0);
  segs.forEach((seg, k) => {
    const len = seg.getTotalLength();
    const o = { p: 0 };
    tl.to(o, {
      p: 1,
      duration: dur / 2,
      ease: k ? 'power1.out' : 'power1.in',
      onUpdate: () => {
        const pt = seg.getPointAtLength(o.p * len);
        dot.setAttribute('cx', String(pt.x));
        dot.setAttribute('cy', String(pt.y));
      },
    });
    if (k === 0 && pill) tl.fromTo(pill, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' });
  });
  tl.set(dot, { autoAlpha: 0 });
  if (dst) tl.fromTo(dst, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.8, ease: 'power2.out' }, '<');
  return tl;
}

export function Topology({ catalog, releases }: { catalog: Catalog; releases: Releases }) {
  const { t, d, lang } = useT();
  const [hover, setHover] = useState<Focus>(null);
  const [pinned, setPinned] = useState<Focus>(() => {
    const id = catalog.topologyLinks[0]?.to ?? catalog.projects[0]?.id;
    return id ? { kind: 'node', id } : null;
  });
  const focus = hover ?? pinned;

  const byId = useMemo(() => Object.fromEntries(catalog.projects.map((p) => [p.id, p])), [catalog]);
  const layout = useMemo(() => layoutTopology(catalog.projects, catalog.topologyLinks), [catalog]);
  const links = layout.links;
  const H = layout.height;

  const trace = (f: Focus) => {
    const nodes = new Set<string>();
    const ls = new Set<number>();
    if (!f) return { nodes, ls };
    if (f.kind === 'link') {
      const l = links[f.index];
      nodes.add(l.from).add(l.to);
      ls.add(f.index);
      return { nodes, ls };
    }
    nodes.add(f.id);
    const walk = (dir: 'down' | 'up', id: string) => {
      links.forEach((l, i) => {
        const [a, b] = dir === 'down' ? [l.from, l.to] : [l.to, l.from];
        if (a === id && !ls.has(i)) {
          ls.add(i);
          nodes.add(b);
          walk(dir, b);
        }
      });
    };
    walk('down', f.id);
    walk('up', f.id);
    return { nodes, ls };
  };
  const lit = useMemo(() => trace(focus), [focus, links]);

  const port = (id: string, toward: 'left' | 'right') => {
    const p = layout.pos[id];
    return { x: toward === 'right' ? p.x + NODE_W : p.x, y: p.y + NODE_H / 2 };
  };
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const mx = (a.x + b.x) / 2;
    return `M${a.x} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
  };

  const linked = new Set(links.flatMap((l) => [l.from, l.to]));
  const svgRef = useRef<SVGSVGElement>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);

  // Clicking a node or protocol traces its live paths with fresh pulses.
  const firstPin = useRef(true);
  useEffect(() => {
    if (firstPin.current) return void (firstPin.current = false);
    if (!motionOK() || !svgRef.current) return;
    const svg = svgRef.current;
    const tl = gsap.timeline();
    [...trace(pinned).ls].forEach((i, k) => tl.add(pulse(svg, links[i], i, 0.6), k * 0.12));
    glitchBurst(0.2);
    return () => void tl.progress(1).kill();
  }, [pinned]);

  const dimmed = (on: boolean) => (focus ? (on ? 1 : 0.22) : 1);

  return (
    <Section
      id="topology"
      title={t(d.topologyTitle)}
      command="pe topology --trace"
      outline="LINK"
      chapter={{
        dependencies: [layout, lang],
        onLeave: () => {
          loop.current?.kill();
          loop.current = null;
        },
        build: (tl, q) => {
          loop.current?.kill();
          loop.current = null;
          const svg = svgRef.current!;
          gsap.set(q('.tp-pulse, .tp-glow, .tp-pill-flash'), { autoAlpha: 0 });
          tl.fromTo(q('.tp-scan'), { attr: { x: 0 }, autoAlpha: 1 }, { attr: { x: 1000 }, autoAlpha: 0.2, duration: 1.3, ease: 'power1.inOut' }, 0.1);
          tl.fromTo(q('.tp-headset'), { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, stagger: 0.06, duration: 0.4, ease: 'power3.out' }, 0.15);
          tl.fromTo(q('.tp-draw'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.03, duration: 0.5, ease: 'power2.inOut' }, 0.4);
          tl.fromTo(q('.tp-pill'), { autoAlpha: 0, scale: 0.5, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, stagger: 0.05, duration: 0.3, ease: 'back.out(2.2)' }, 0.55);
          tl.fromTo(q('.tp-pc'), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, stagger: 0.07, duration: 0.4, ease: 'power3.out' }, 0.75);
          tl.fromTo(q('.tp-flow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 1.0);
          tl.fromTo(q('.tp-inspector'), { autoAlpha: 0, x: 50 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power3.out' }, 0.9);
          tl.call(() => glitchBurst(0.3), [], 1.05);
          links.forEach((l, i) => tl.add(pulse(svg, l, i), 1.1 + i * 0.16));
          tl.call(
            () => {
              const lp = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
              links.forEach((l, i) => lp.add(pulse(svg, l, i, 1), i * 0.35));
              loop.current = lp;
            },
            [],
            '+=0.4',
          );
        },
      }}
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div data-lenis-prevent-touch className="no-scrollbar -mx-5 min-w-0 overflow-x-auto px-5 md:mx-0 md:px-0">
          <div className="min-w-[700px] rounded-[6px] border border-white/8 bg-black/45 p-3 backdrop-blur-sm">
            <svg ref={svgRef} viewBox={`0 0 1000 ${H}`} className="block h-auto max-h-[62dvh] w-full" onMouseLeave={() => setHover(null)}>
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="0.8" fill="#ffffff" opacity="0.08" />
                </pattern>
                <filter id="tp-bloom" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <rect width="1000" height={H} fill="url(#grid)" />
              <rect className="tp-scan" x={0} y={36} width={2} height={H - 40} fill="#22d3ff" opacity={0} />
              {[
                { x: COL_X.headset, w: NODE_W, label: t(d.colHeadset) },
                { x: PILL.x, w: PILL.w, label: t(d.colProto) },
                { x: COL_X.pc, w: NODE_W, label: t(d.colPc) },
              ].map((c) => (
                <g key={c.label}>
                  <text x={c.x} y={22} fill="#646b7d" style={{ font: '600 11px "JetBrains Mono Variable", monospace' }}>
                    {c.label}
                  </text>
                  <line x1={c.x} x2={c.x + c.w} y1={32} y2={32} stroke="#2a303c" />
                </g>
              ))}
              <line x1={500} x2={500} y1={44} y2={H - 10} stroke="#0a24ff" strokeOpacity="0.35" strokeDasharray="2 6" />

              {links.map((l, i) => {
                const src = layout.pos[l.from];
                const dst = layout.pos[l.to];
                const py = layout.pillY[i];
                const srcSide = src.col === 'headset' ? 'right' : 'left';
                const dstSide = dst.col === 'headset' ? 'right' : 'left';
                const pillIn = { x: src.col === 'headset' ? PILL.x : PILL.x + PILL.w, y: py };
                const pillOut = { x: dst.col === 'headset' ? PILL.x : PILL.x + PILL.w, y: py };
                const on = lit.ls.has(i);
                const color = chColor(l.from);
                const p1 = curve(port(l.from, srcSide), pillIn);
                const p2 = curve(pillOut, port(l.to, dstSide));
                return (
                  <g key={i} opacity={dimmed(on)} className="transition-opacity duration-300">
                    {[p1, p2].map((p, k) => (
                      <g key={k}>
                        <path d={p} fill="none" pathLength={1} className="tp-draw" stroke={on ? color : '#56607a'} strokeWidth={on ? 1.6 : 1} />
                        <g className="tp-flow">
                          <path d={p} fill="none" stroke={on ? '#fff' : color} strokeWidth={on ? 2.2 : 1.6} className="flow tp-path" data-link={i} opacity={on ? 1 : 0.55} />
                        </g>
                      </g>
                    ))}
                    <g className="tp-pill">
                      <g
                        role="button"
                        tabIndex={0}
                        aria-label={`${l.protocol}: ${byId[l.from].name} → ${byId[l.to].name}`}
                        className="cursor-pointer outline-none"
                        onMouseEnter={() => setHover({ kind: 'link', index: i })}
                        onFocus={() => setHover({ kind: 'link', index: i })}
                        onBlur={() => setHover(null)}
                        onClick={() => setPinned({ kind: 'link', index: i })}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPinned({ kind: 'link', index: i })}
                      >
                        <rect x={PILL.x} y={py - PILL.h / 2} width={PILL.w} height={PILL.h} rx={3} fill={on ? '#0a24ff' : '#0d1016'} stroke={on ? '#3a52ff' : '#2a303c'} />
                        <rect className="tp-pill-flash" data-link={i} x={PILL.x} y={py - PILL.h / 2} width={PILL.w} height={PILL.h} rx={3} fill={color} opacity={0} />
                        <text
                          x={PILL.x + PILL.w / 2}
                          y={py + 4}
                          textAnchor="middle"
                          fill={on ? '#fff' : '#9aa1b2'}
                          style={{ font: '600 11px "JetBrains Mono Variable", monospace' }}
                        >
                          {l.protocol}
                        </text>
                      </g>
                    </g>
                  </g>
                );
              })}

              {catalog.projects.map((p) => {
                const pos = layout.pos[p.id];
                const on = lit.nodes.has(p.id);
                const color = chColor(p.id);
                const standalone = !linked.has(p.id);
                const selected = focus?.kind === 'node' && focus.id === p.id;
                return (
                  <g key={p.id} className={`tp-node tp-${pos.col}`}>
                    <g
                      role="button"
                      tabIndex={0}
                      aria-label={p.name}
                      transform={`translate(${pos.x} ${pos.y})`}
                      opacity={dimmed(on)}
                      className="cursor-pointer outline-none transition-opacity duration-300"
                      onMouseEnter={() => setHover({ kind: 'node', id: p.id })}
                      onFocus={() => setHover({ kind: 'node', id: p.id })}
                      onBlur={() => setHover(null)}
                      onClick={() => setPinned({ kind: 'node', id: p.id })}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPinned({ kind: 'node', id: p.id })}
                    >
                      {selected && <rect x={-4} y={-4} width={NODE_W + 8} height={NODE_H + 8} rx={6} fill="none" stroke={color} strokeOpacity={0.5} />}
                      <rect
                        width={NODE_W}
                        height={NODE_H}
                        rx={4}
                        fill={selected ? '#eceef3' : '#0d1016'}
                        stroke={on ? color : '#2a303c'}
                        strokeDasharray={standalone ? '4 4' : undefined}
                      />
                      <rect x={0} y={0} width={5} height={NODE_H} fill={color} />
                      <text x={18} y={24} fill={selected ? '#0a24ff' : color} style={{ font: '700 11px "JetBrains Mono Variable", monospace' }}>
                        CH{chNum(p.channel)}
                      </text>
                      <text x={56} y={24} fill={selected ? '#6b7080' : '#646b7d'} style={{ font: '500 10px "JetBrains Mono Variable", monospace' }}>
                        {`· ${({ headset: 'HMD', pc: 'PC', both: 'HMD+PC' } as Record<string, string>)[p.side] ?? p.side}`}
                      </text>
                      <text
                        x={NODE_W - 12}
                        y={24}
                        textAnchor="end"
                        fill={selected ? '#5b6170' : '#646b7d'}
                        style={{ font: '500 9.5px "JetBrains Mono Variable", monospace' }}
                      >
                        {p.topology.layer}
                      </text>
                      <text x={18} y={48} fill={selected ? '#12151b' : '#f3f4f8'} style={{ font: '800 17px "Tektur Variable", sans-serif' }}>
                        {p.name}
                      </text>
                      {!standalone && (
                        <>
                          <rect x={NODE_W - 3} y={NODE_H / 2 - 3} width={6} height={6} fill={pos.col === 'headset' ? color : '#2a303c'} />
                          <rect x={-3} y={NODE_H / 2 - 3} width={6} height={6} fill={pos.col === 'pc' ? color : '#2a303c'} />
                        </>
                      )}
                      <rect
                        className="tp-glow pointer-events-none"
                        data-node={p.id}
                        x={-3}
                        y={-3}
                        width={NODE_W + 6}
                        height={NODE_H + 6}
                        rx={6}
                        fill={color}
                        fillOpacity={0.16}
                        stroke={color}
                        strokeWidth={2.5}
                        filter="url(#tp-bloom)"
                        opacity={0}
                      />
                    </g>
                  </g>
                );
              })}
              {links.map((l, i) => (
                <circle key={i} className="tp-pulse pointer-events-none" data-link={i} r={4.5} cx={-20} cy={-20} fill="#fff" stroke={chColor(l.from)} strokeWidth={2} filter="url(#tp-bloom)" opacity={0} />
              ))}
            </svg>
            <div className="flex flex-wrap gap-x-6 gap-y-1 px-2 pt-2 pb-1 font-mono text-[10.5px] text-subtle">
              <span className="flex items-center gap-2">
                <i className="block h-3 w-6 rounded-[2px] border border-dashed border-subtle" /> {t(d.standalone)}
              </span>
            </div>
          </div>
        </div>

        <div className="tp-inspector">
          <Inspector focus={focus} links={links} catalog={catalog} releases={releases} byId={byId} lit={lit.nodes} onPick={setPinned} />
        </div>
      </div>
    </Section>
  );
}

function Inspector({
  focus,
  links,
  catalog,
  releases,
  byId,
  lit,
  onPick,
}: {
  focus: Focus;
  links: TopologyLink[];
  catalog: Catalog;
  releases: Releases;
  byId: Record<string, Project>;
  lit: Set<string>;
  onPick: (f: Focus) => void;
}) {
  const { t, d, sideLabel } = useT();

  if (!focus) {
    return (
      <Window title="inspect.log" dark bodyClass="p-4 font-mono text-[12px] text-muted">
        {t(d.inspectHint)}
      </Window>
    );
  }

  if (focus.kind === 'link') {
    const l = links[focus.index];
    return (
      <Window title={`inspect — ${l.protocol}`} dark bodyClass="p-4">
        <div className="font-mono text-[11px] text-subtle">PROTOCOL</div>
        <div className="mt-1 font-display text-[22px] leading-tight font-extrabold">{l.protocol}</div>
        <div className="mt-5 flex flex-col gap-2">
          {[l.from, l.to].map((id, i) => (
            <button
              key={id}
              type="button"
              onClick={() => onPick({ kind: 'node', id })}
              className="flex items-center gap-3 rounded-[3px] border border-line px-3 py-2.5 text-left hover:border-accent-2"
            >
              <span className="font-mono text-[10px] text-subtle">{i === 0 ? 'FROM' : 'TO'}</span>
              <i className="block h-2.5 w-2.5" style={{ background: chColor(id) }} />
              <span className="font-display text-[14px] font-bold">{byId[id].name}</span>
              <span className="ml-auto font-mono text-[10px] text-subtle">{byId[id].topology.layer}</span>
            </button>
          ))}
        </div>
      </Window>
    );
  }

  const p = byId[focus.id];
  const r = releases.repos[p.id];
  const inbound = links.filter((l) => l.to === p.id);
  const outbound = links.filter((l) => l.from === p.id);
  const chain = catalog.projects
    .filter((x) => lit.has(x.id))
    .sort((a, b) => a.installOrder - b.installOrder)
    .map((x) => x.name);

  return (
    <Window title={`inspect — ch${chNum(p.channel)}`} dark bodyClass="p-4">
      <div className="flex items-center gap-2 font-mono text-[11px]" style={{ color: chColor(p.id) }}>
        <i className="block h-2.5 w-2.5" style={{ background: chColor(p.id) }} /> CH{chNum(p.channel)} · {p.topology.layer}
      </div>
      <div className="mt-2 font-display text-[24px] leading-tight font-extrabold">{p.name}</div>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">{t(p.tagline)}</p>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 font-mono text-[11.5px]">
        <dt className="text-subtle">SIDE</dt>
        <dd>{t(sideLabel(p.side))}</dd>
        <dt className="text-subtle">ROOT</dt>
        <dd>{t(catalog.rootModes.find((x) => x.id === p.rootLevel)!.label)}</dd>
        <dt className="text-subtle">{t(d.inbound).toUpperCase()}</dt>
        <dd className="whitespace-pre-line">{inbound.length ? inbound.map((l) => `${byId[l.from].name} · ${l.protocol}`).join('\n') : '—'}</dd>
        <dt className="text-subtle">{t(d.outbound).toUpperCase()}</dt>
        <dd className="whitespace-pre-line">{outbound.length ? outbound.map((l) => `${byId[l.to].name} · ${l.protocol}`).join('\n') : '—'}</dd>
      </dl>

      {chain.length > 1 && (
        <div className="mt-4 rounded-[3px] border border-line p-3">
          <div className="font-mono text-[10px] text-subtle">{t(d.chain).toUpperCase()}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1 text-[12px]">
            {chain.map((n, i) => (
              <span key={n} className="flex items-center gap-1">
                {i > 0 && <ArrowRight size={11} className="text-subtle" />}
                <span className={cx(n === p.name && 'text-fg font-bold', n !== p.name && 'text-muted')}>{n}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {r && (
        <a href={r.latestUrl} target="_blank" rel="noreferrer" className="btn mt-4 w-full justify-center">
          {r.latestTag ?? 'Releases'} <ExternalLink size={13} />
        </a>
      )}
    </Window>
  );
}
