export type Lang = 'zh' | 'en';
export type Bi = Record<Lang, string>;
export type BiList = Record<Lang, string[]>;

export type DeviceId = '4pro' | '4' | 'neo3';
export type RootId = 'none' | 'magisk' | 'zygisk';
export type GoalId = 'et' | 'hand' | 'vd' | 'index' | 'region' | 'usb';
export type Side = 'headset' | 'pc' | 'both';
export type Category = 'tracking' | 'hand-streaming' | 'system';

export interface Project {
  id: string;
  channel: string;
  name: string;
  repo: string;
  category: Category;
  side: Side;
  rootLevel: RootId;
  devices: DeviceId[];
  firmware: string;
  goals: GoalId[];
  installOrder: number;
  license: string;
  tagline: Bi;
  highlights: BiList;
  topology: { column: 'headset' | 'pc'; layer: string; outputs: string[] };
  cliCmd: string;
}

export interface SynergyTip {
  id: string;
  whenAll: string[];
  whenNone?: string[];
  title: Bi;
  body: Bi;
}

export interface TopologyLink {
  from: string;
  to: string;
  protocol: string;
}

export interface Catalog {
  owner: string;
  suiteName: string;
  repo: string;
  homepage: string;
  community: { discord: string; qqGroup: string; qqQrPath: string; githubProfile: string };
  devices: { id: DeviceId; label: Bi }[];
  rootModes: { id: RootId; label: Bi }[];
  goals: { id: GoalId; label: Bi; short: Bi }[];
  projects: Project[];
  synergyTips: SynergyTip[];
  topologyLinks: TopologyLink[];
}

export interface RepoStats {
  repo: string;
  url: string;
  stars: number;
  forks: number;
  openIssues: number;
  pushedAt: string;
  description: string;
  latestTag: string | null;
  latestUrl: string;
  latestPublishedAt: string;
}

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadCount: number;
  url: string;
}

export interface Release {
  id: string;
  projectId: string;
  projectName: string;
  channel: string;
  repo: string;
  tag: string;
  name: string;
  prerelease: boolean;
  publishedAt: string;
  url: string;
  body: string;
  assets: ReleaseAsset[];
  repoUrl: string;
}

export interface Releases {
  generatedAt: string;
  owner: string;
  summary: {
    projectCount: number;
    totalStars: number;
    recentReleaseCount: number;
    recentAssetDownloads: number;
    latestRelease: { projectId: string; projectName: string; tag: string; publishedAt: string; url: string } | null;
  };
  repos: Record<string, RepoStats>;
  feed: Release[];
}
