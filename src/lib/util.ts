import type { RootId } from '../types';

const CH_COLORS: Record<string, string> = {
  'picoet-enhance': '#FF2E88',
  picofacialbridge: '#22D3FF',
  unifiedpicomodule: '#8CFF3F',
  'vrcft-enhance': '#FFD60A',
  picohandenhance: '#FF8A1F',
  'vd-picoenhance': '#A56BFF',
  picoindexbridge: '#FF4D5E',
  picoregionswitch: '#3DFFC5',
  'picousb-quiet': '#C9CEDB',
};

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Known projects keep their signature color; new ones get a stable hue from their id. */
export function chColor(id: string) {
  return CH_COLORS[id] ?? `hsl(${hashString(id) % 360} 95% 62%)`;
}

export const ROOT_RANK: Record<RootId, number> = { none: 0, magisk: 1, zygisk: 2 };

export function rootRank(id: string) {
  return ROOT_RANK[id as RootId] ?? Object.keys(ROOT_RANK).length;
}

export function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function chNum(channel: string) {
  return channel.replace(/\D/g, '').padStart(2, '0');
}

export function channelRange(projects: { channel: string }[]) {
  const nums = projects.map((p) => chNum(p.channel)).sort((a, b) => +a - +b);
  return nums.length ? `CH${nums[0]}—${nums[nums.length - 1]}` : '';
}

export function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 100 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`;
}

export function fmtDate(iso: string) {
  const d = new Date(iso);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}

export function fmtDateTime(iso: string) {
  const d = new Date(iso);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${fmtDate(iso)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function relTime(iso: string, lang: 'zh' | 'en') {
  const diff = Date.now() - new Date(iso).getTime();
  const rtf = new Intl.RelativeTimeFormat(lang === 'zh' ? 'zh-CN' : 'en', { numeric: 'auto' });
  const min = Math.round(diff / 60000);
  if (Math.abs(min) < 60) return rtf.format(-min, 'minute');
  const h = Math.round(min / 60);
  if (Math.abs(h) < 48) return rtf.format(-h, 'hour');
  const days = Math.round(h / 24);
  if (Math.abs(days) < 60) return rtf.format(-days, 'day');
  return rtf.format(-Math.round(days / 30), 'month');
}

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}
