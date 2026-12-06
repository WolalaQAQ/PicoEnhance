import type { Project, TopologyLink } from '../types';

export const NODE_W = 270;
export const NODE_H = 64;
export const COL_X = { headset: 20, pc: 710 } as const;
export const PILL = { x: 405, w: 190, h: 30 };
const TOP = 50;
const ROW = 90;
const GROUP_GAP = 20;
const PILL_GAP = 62;

export type Col = 'headset' | 'pc';

export interface TopologyLayout {
  links: TopologyLink[];
  pos: Record<string, { x: number; y: number; col: Col }>;
  pillY: number[];
  height: number;
}

/**
 * Lays out any set of projects: nodes are grouped by connected chain (ordered by install order),
 * standalone nodes go last, protocol pills stack per chain, and PC nodes sit beside their pills.
 */
export function layoutTopology(projects: Project[], allLinks: TopologyLink[]): TopologyLayout {
  const ids = new Set(projects.map((p) => p.id));
  const links = allLinks.filter((l) => ids.has(l.from) && ids.has(l.to));
  const order = new Map(projects.map((p) => [p.id, p.installOrder]));
  const col = (p: Project): Col => (p.topology?.column === 'pc' ? 'pc' : 'headset');

  // Union-find over links to get chains.
  const parent = new Map(projects.map((p) => [p.id, p.id]));
  const find = (x: string): string => (parent.get(x) === x ? x : find(parent.get(x)!));
  for (const l of links) parent.set(find(l.from), find(l.to));
  const linked = new Set(links.flatMap((l) => [l.from, l.to]));

  const groups = new Map<string, Project[]>();
  for (const p of projects) {
    const key = linked.has(p.id) ? find(p.id) : '__standalone';
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const minOrder = (g: Project[]) => Math.min(...g.map((p) => p.installOrder));
  const ordered = [...groups.entries()]
    .sort(([ka, a], [kb, b]) => (ka === '__standalone' ? 1 : kb === '__standalone' ? -1 : minOrder(a) - minOrder(b)))
    .map(([, g]) => g.sort((a, b) => a.installOrder - b.installOrder));

  const pos: TopologyLayout['pos'] = {};
  const pillY: number[] = new Array(links.length).fill(0);
  let hy = TOP;
  let py = TOP + NODE_H / 2;
  const pcWanted: { id: string; y: number }[] = [];

  ordered.forEach((group, gi) => {
    if (gi > 0) hy += GROUP_GAP;
    const headsetNodes = group.filter((p) => col(p) === 'headset');
    const firstY = hy + NODE_H / 2;
    for (const p of headsetNodes) {
      pos[p.id] = { x: COL_X.headset, y: hy, col: 'headset' };
      hy += ROW;
    }
    const inGroup = new Set(group.map((p) => p.id));
    const groupLinks = links
      .map((l, i) => ({ l, i }))
      .filter(({ l }) => inGroup.has(l.from))
      .sort((a, b) => (order.get(a.l.from)! - order.get(b.l.from)!) || (order.get(a.l.to)! - order.get(b.l.to)!));
    py = Math.max(py, headsetNodes.length ? firstY : py);
    for (const { i } of groupLinks) {
      pillY[i] = py;
      py += PILL_GAP;
    }
    for (const p of group.filter((x) => col(x) === 'pc')) {
      const ys = groupLinks.filter(({ l }) => l.from === p.id || l.to === p.id).map(({ i }) => pillY[i]);
      pcWanted.push({ id: p.id, y: (ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : hy) - NODE_H / 2 });
    }
  });

  let floor = TOP;
  for (const w of pcWanted) {
    const y = Math.max(w.y, floor);
    pos[w.id] = { x: COL_X.pc, y, col: 'pc' };
    floor = y + ROW;
  }

  const bottoms = [...Object.values(pos).map((p) => p.y + NODE_H), ...pillY.map((y) => y + PILL.h / 2)];
  return { links, pos, pillY, height: Math.max(...bottoms, 200) + 24 };
}
