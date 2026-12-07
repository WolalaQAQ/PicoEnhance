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

  flashWarnWinTitle: { zh: 'photosensitivity_notice.txt', en: 'photosensitivity_notice.txt' },
  flashWarnBadge: { zh: '视觉与闪光提示', en: 'PHOTOSENSITIVITY NOTICE' },
  flashWarnTitle: {
    zh: '进入前提示：本页面包含较强闪烁与动态特效',
    en: 'Before You Enter: Flashing & Glitch Effects Ahead',
  },
  flashWarnBody1: {
    zh: 'PicoEnhance 网页版包含高频故障闪烁（Glitch）、高对比度色彩切换、WebGL 动态背景与滚动触发特效。如果你对闪光、强视觉刺激或高频动画比较敏感，请留意可能引起的不适。',
    en: 'The PicoEnhance web portal includes frequent glitch flashes, high-contrast color shifts, animated WebGL shaders, and scroll-triggered effects. If you are sensitive to flashing lights or rapid motion, please proceed with caution.',
  },
  flashWarnBody2: {
    zh: '如果你不太能接受这类特效和闪光，推荐直接前往 GitHub 文档查看——那里以纯静态图文形式完整收录了全部模块介绍、系统架构、推荐组合与下载入口。',
    en: 'If you prefer to avoid these effects, please use the GitHub documentation instead — it offers the complete module index, architecture overview, recommended stacks, and release links in a calm, static format.',
  },
  flashWarnDocsBtn: { zh: '前往 GitHub 文档（无特效）', en: 'GitHub Docs (Static)' },
  flashWarnEnterBtn: { zh: '我已知晓，进入网站', en: 'Continue to Site' },
  flashWarnHint: {
    zh: '仅在首次访问时提示（状态保存在当前浏览器本地）。开启系统「减弱动态效果」也可减少大部分动画。',
    en: 'Shown on your first visit only (saved locally in this browser). Enabling system "Reduce Motion" also disables most animations.',
  },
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
  try {
    const saved = localStorage.getItem('pe-lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  return langs.some((l) => l.toLowerCase().startsWith('zh')) ? 'zh' : 'en';
}
