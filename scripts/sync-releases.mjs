import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const projectsPath = path.join(rootDir, 'public', 'data', 'projects.json');
const outPath = path.join(rootDir, 'public', 'data', 'releases.json');

function resolveToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  try {
    return execSync('gh auth token', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

async function ghJson(url, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PicoEnhance-ReleaseSync/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} for ${url}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

function normalizeRelease(project, owner, rel) {
  return {
    id: `${project.id}-${rel.id}`,
    projectId: project.id,
    projectName: project.name,
    channel: project.channel,
    repo: project.repo,
    tag: rel.tag_name,
    name: rel.name || rel.tag_name,
    prerelease: Boolean(rel.prerelease),
    publishedAt: rel.published_at || rel.created_at,
    url: rel.html_url,
    body: (rel.body || '').trim(),
    assets: (rel.assets || []).map((a) => ({
      name: a.name,
      size: a.size,
      downloadCount: a.download_count ?? 0,
      url: a.browser_download_url,
    })),
    repoUrl: `https://github.com/${owner}/${project.repo}`,
  };
}

async function main() {
  const catalog = JSON.parse(await readFile(projectsPath, 'utf8'));
  const token = resolveToken();
  const owner = catalog.owner;

  console.log(`Syncing ${catalog.projects.length} repositories for ${owner} (auth: ${token ? 'yes' : 'anonymous'})...`);

  const repoEntries = await Promise.all(
    catalog.projects.map(async (project) => {
      const [repoInfo, releases] = await Promise.all([
        ghJson(`https://api.github.com/repos/${owner}/${project.repo}`, token),
        ghJson(`https://api.github.com/repos/${owner}/${project.repo}/releases?per_page=4`, token),
      ]);

      const published = releases.filter((r) => !r.draft).map((r) => normalizeRelease(project, owner, r));
      const latest = published[0] || null;

      return {
        projectId: project.id,
        stats: {
          repo: project.repo,
          url: repoInfo.html_url,
          stars: repoInfo.stargazers_count ?? 0,
          forks: repoInfo.forks_count ?? 0,
          openIssues: repoInfo.open_issues_count ?? 0,
          pushedAt: repoInfo.pushed_at,
          description: repoInfo.description || '',
          latestTag: latest?.tag || null,
          latestUrl: latest?.url || `${repoInfo.html_url}/releases`,
          latestPublishedAt: latest?.publishedAt || repoInfo.pushed_at,
        },
        releases: published,
      };
    }),
  );

  const repos = {};
  let totalStars = 0;
  let totalDownloads = 0;
  const feed = [];

  for (const entry of repoEntries) {
    repos[entry.projectId] = entry.stats;
    totalStars += entry.stats.stars;
    for (const rel of entry.releases) {
      feed.push(rel);
      for (const a of rel.assets) totalDownloads += a.downloadCount || 0;
    }
  }

  feed.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const payload = {
    generatedAt: new Date().toISOString(),
    owner,
    summary: {
      projectCount: catalog.projects.length,
      totalStars,
      recentReleaseCount: feed.length,
      recentAssetDownloads: totalDownloads,
      latestRelease: feed[0]
        ? {
            projectId: feed[0].projectId,
            projectName: feed[0].projectName,
            tag: feed[0].tag,
            publishedAt: feed[0].publishedAt,
            url: feed[0].url,
          }
        : null,
    },
    repos,
    feed,
  };

  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `Done: ${payload.summary.projectCount} repos, ${payload.summary.totalStars} stars, ${payload.summary.recentReleaseCount} releases -> ${path.relative(rootDir, outPath)}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
