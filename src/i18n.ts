import { createContext, useContext } from 'react';
import type { Bi, Lang } from './types';

const dict = {
  scroll: { zh: '向下', en: 'scroll' },
  heroSub: { zh: '头显到 PC，开源增强。', en: 'Open-source enhancements. Headset to host.' },
  synced: { zh: '同步于', en: 'synced' },

  /** `{channels}` is replaced with the live channel sweep. */
  manifestLines: {
    zh: ['HEADSET TO HOST', '', '从系统层', '到每一帧', '', '[WARN] factory limits: UNSTABLE', '', '拆开', '重写', '接起来', '', '{channels}', '比出厂更完整'],
    en: [
      'HEADSET TO HOST',
      '',
      'from the system layer',
      'to every frame',
      '',
      '[WARN] factory limits: UNSTABLE',
      '',
      'taken apart',
      'rewritten',
      'wired back',
      '',
      '{channels}',
      'more than it shipped',
    ],
  },
  copy: { zh: '复制', en: 'Copy' },
  copied: { zh: '已复制', en: 'Copied' },

  topologyTitle: { zh: 'TOPOLOGY', en: 'TOPOLOGY' },
  colHeadset: { zh: 'HEADSET', en: 'HEADSET' },
  colProto: { zh: 'PROTOCOL', en: 'PROTOCOL' },
  colPc: { zh: 'HOST', en: 'HOST' },
  standalone: { zh: '独立', en: 'standalone' },
  inbound: { zh: '输入', en: 'in' },
  outbound: { zh: '输出', en: 'out' },
  inspectHint: { zh: '点击节点', en: 'Click a node' },
  chain: { zh: '链路', en: 'chain' },

  modulesTitle: { zh: 'MODULES', en: 'MODULES' },
  all: { zh: '全部', en: 'All' },
  category: {
    tracking: { zh: '眼动面捕', en: 'Eye & Face' },
    'hand-streaming': { zh: '手追 · 串流', en: 'Hands & Streaming' },
    system: { zh: '系统工具', en: 'System' },
  } as Record<string, Bi>,
  side: {
    headset: { zh: '头显', en: 'Headset' },
    pc: { zh: 'PC', en: 'PC' },
    both: { zh: '头显 + PC', en: 'Headset + PC' },
  } as Record<string, Bi>,
  firmware: { zh: '环境', en: 'Runtime' },
  devices: { zh: '设备', en: 'Devices' },
  root: { zh: 'Root', en: 'Root' },
  version: { zh: '版本', en: 'Version' },
  repo: { zh: '仓库', en: 'Repo' },
  release: { zh: 'Release', en: 'Release' },
  noMatch: { zh: '无匹配', en: 'No match' },
  prev: { zh: '上一个', en: 'Prev' },
  next: { zh: '下一个', en: 'Next' },

  logTitle: { zh: 'RELEASE LOG', en: 'RELEASE LOG' },
  prerelease: { zh: '预发布', en: 'pre' },
  showPre: { zh: '含预发布', en: 'pre-releases' },
  assets: { zh: '附件', en: 'assets' },
  notes: { zh: '说明', en: 'notes' },
  openOnGithub: { zh: 'GitHub', en: 'GitHub' },
  loadMore: { zh: '更多', en: 'More' },
  noAssets: { zh: '无附件', en: 'No assets' },
  noNotes: { zh: '无说明', en: 'No notes' },
  emptyFeed: { zh: '无匹配', en: 'No match' },

  communityTitle: { zh: 'JOIN THE CHANNEL', en: 'JOIN THE CHANNEL' },
  discordJoin: { zh: '加入', en: 'Join' },
  qqGroup: { zh: 'QQ 群', en: 'QQ group' },
  github: { zh: '主页', en: 'Profile' },
  disclaimer: {
    zh: '独立开源社区项目，与 PICO、Virtual Desktop、Valve、Meta 无关联。',
    en: 'Independent open-source community projects. Not affiliated with PICO, Virtual Desktop, Valve, or Meta.',
  },
  loading: { zh: '调谐中', en: 'tuning' },
  loadError: { zh: '加载失败，请刷新。', en: 'Load failed. Refresh.' },
};

export type Dict = typeof dict;

export const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'en',
  setLang: () => {},
});

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  const { lang } = useLang();
  return {
    lang,
    d: dict,
    t: (b: Bi) => b[lang],
    f: (b: Bi, vars: Record<string, string>) => b[lang].replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? ''),
    catLabel: (c: string) => dict.category[c] ?? { zh: c, en: c },
    sideLabel: (s: string) => dict.side[s] ?? { zh: s, en: s },
  };
}

export function detectLang(): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'zh' || q === 'en') return q;
  const saved = localStorage.getItem('pe-lang');
  if (saved === 'zh' || saved === 'en') return saved;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  return langs.some((l) => l.toLowerCase().startsWith('zh')) ? 'zh' : 'en';
}
