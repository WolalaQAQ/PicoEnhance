import type { Bi } from '../types';

export const CHAPTERS: { id: string; code: string; label: Bi }[] = [
  { id: 'top', code: 'HERO', label: { zh: '首页', en: 'Hero' } },
  { id: 'manifest', code: 'MANIFEST', label: { zh: '宣言', en: 'Manifest' } },
  { id: 'modules', code: 'MODULES', label: { zh: '模块', en: 'Modules' } },
  { id: 'topology', code: 'TOPOLOGY', label: { zh: '拓扑', en: 'Topology' } },
  { id: 'log', code: 'RELEASE LOG', label: { zh: '日志', en: 'Release log' } },
  { id: 'community', code: 'COMMUNITY', label: { zh: '社区', en: 'Community' } },
];
