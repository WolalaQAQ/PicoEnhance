import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Download, ExternalLink, Package } from 'lucide-react';
import { ScrollTrigger } from '../fx/scroll';
import { useT } from '../i18n';
import { Section } from '../components/Section';
import type { Catalog, Release, Releases as ReleasesData } from '../types';
import { chColor, chNum, cx, fmtBytes, fmtDate, fmtDateTime, relTime } from '../lib/util';
import { pickLanguage, renderMarkdown } from '../lib/markdown';

const PAGE = 8;

export function ReleaseFeed({ catalog, releases }: { catalog: Catalog; releases: ReleasesData }) {
  const { t, d } = useT();
  const [project, setProject] = useState<string>('all');
  const [showPre, setShowPre] = useState(true);
  const [open, setOpen] = useState<string | null>(releases.feed[0]?.id ?? null);
  const [limit, setLimit] = useState(PAGE);

  const feed = useMemo(
    () => releases.feed.filter((r) => (project === 'all' || r.projectId === project) && (showPre || !r.prerelease)),
    [releases, project, showPre],
  );
  const visible = feed.slice(0, limit);
  const s = releases.summary;

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [open, limit, project, showPre]);

  let lastMonth = '';

  return (
    <Section id="log" title={t(d.logTitle)} command="pe log --all" outline="LOG" align="start">
      <div className="mb-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end" data-reveal>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="chip" aria-pressed={project === 'all'} onClick={() => (setProject('all'), setLimit(PAGE))}>
              {t(d.all)} <span className="opacity-60">{releases.feed.length}</span>
            </button>
            {catalog.projects.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip"
                aria-pressed={project === p.id}
                onClick={() => (setProject(p.id), setLimit(PAGE))}
              >
                <i className="block h-2 w-2" style={{ background: chColor(p.id) }} />
                {p.name}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 font-mono text-[12px] text-muted select-none">
            <input type="checkbox" checked={showPre} onChange={(e) => setShowPre(e.target.checked)} className="accent-[#0a24ff]" />
            {t(d.showPre)}
          </label>
        </div>
        <div className="font-mono text-[11px] leading-relaxed text-subtle md:text-right">
          {s.recentReleaseCount} REL · {s.recentAssetDownloads} ↓ · {fmtDateTime(releases.generatedAt)}
        </div>
      </div>

      {feed.length === 0 ? (
        <p className="font-mono text-[13px] text-muted">{t(d.emptyFeed)}</p>
      ) : (
        <ol className="flex flex-col">
          {visible.map((r) => {
            const month = fmtDate(r.publishedAt).slice(0, 7);
            const sep = month !== lastMonth;
            lastMonth = month;
            return (
              <li key={r.id} data-reveal>
                {sep && (
                  <div className="flex items-center gap-3 pt-6 pb-3 font-mono text-[11px] text-subtle">
                    <span className="text-accent-2">■</span> {month}
                    <span className="h-px flex-1 bg-line" />
                  </div>
                )}
                <ReleaseRow release={r} open={open === r.id} onToggle={() => setOpen(open === r.id ? null : r.id)} />
              </li>
            );
          })}
        </ol>
      )}

      {feed.length > limit && (
        <div className="mt-8 flex justify-center">
          <button type="button" className="btn ghost" onClick={() => setLimit((l) => l + PAGE)}>
            {t(d.loadMore)} <span className="text-subtle">({feed.length - limit})</span>
          </button>
        </div>
      )}
    </Section>
  );
}

function ReleaseRow({ release: r, open, onToggle }: { release: Release; open: boolean; onToggle: () => void }) {
  const { t, d, lang } = useT();
  const color = chColor(r.projectId);
  const downloads = r.assets.reduce((a, x) => a + x.downloadCount, 0);
  const html = useMemo(() => (open ? renderMarkdown(pickLanguage(r.body, lang)) : ''), [open, r.body, lang]);
  const panelId = `rel-${r.id}`;
  const title = r.name && r.name !== r.tag && !r.name.endsWith(r.tag) ? r.name : '';

  return (
    <div className={cx('border-t border-line transition-colors', open && 'bg-white/[0.025]')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-2 py-4 text-left md:grid-cols-[120px_auto_minmax(0,1fr)_auto_auto] md:px-3"
      >
        <div className="font-mono text-[11.5px] leading-tight text-muted md:order-none">
          <div className="text-fg">{fmtDate(r.publishedAt)}</div>
          <div className="text-subtle">{relTime(r.publishedAt, lang)}</div>
        </div>
        <div className="hidden items-center gap-2 font-mono text-[11px] md:flex" style={{ color }}>
          <i className="block h-2.5 w-2.5" style={{ background: color }} />
          CH{chNum(r.channel)}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-[17px] font-bold group-hover:text-white">{r.projectName}</span>
            <span className="font-display text-[22px] leading-none font-black tracking-tight" style={{ color }}>
              {r.tag}
            </span>
            {r.prerelease && (
              <span className="rounded-[2px] border border-[#ffd60a]/50 px-1.5 font-mono text-[10px] text-[#ffd60a] uppercase">{t(d.prerelease)}</span>
            )}
          </div>
          {title && <div className="mt-0.5 truncate text-[12.5px] text-subtle">{title}</div>}
        </div>
        <div className="hidden items-center gap-3 font-mono text-[11px] text-subtle md:flex">
          <span className="flex items-center gap-1">
            <Package size={12} /> {r.assets.length}
          </span>
          <span className="flex items-center gap-1">
            <Download size={12} /> {downloads}
          </span>
        </div>
        <ChevronDown size={18} className={cx('text-subtle transition-transform group-hover:text-fg', open && 'rotate-180 text-fg')} />
      </button>

      {open && (
        <div id={panelId} className="grid gap-6 px-2 pb-8 md:grid-cols-[minmax(0,1fr)_320px] md:px-3 md:pl-[152px]">
          <div className="min-w-0">
            <div className="kicker mb-3">// {t(d.notes)}</div>
            {html ? <div className="md" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-[13px] text-muted">{t(d.noNotes)}</p>}
          </div>
          <div className="flex flex-col gap-3">
            <div className="kicker">// {t(d.assets)}</div>
            {r.assets.length === 0 ? (
              <p className="text-[13px] text-muted">{t(d.noAssets)}</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {r.assets.map((a) => (
                  <li key={a.url}>
                    <a
                      href={a.url}
                      className="group/a flex items-center gap-3 rounded-[3px] border border-line bg-black/40 px-3 py-2.5 hover:border-accent-2 hover:bg-accent/15"
                    >
                      <Download size={14} className="shrink-0 text-accent-2 group-hover/a:text-white" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[12px] text-fg">{a.name}</span>
                        <span className="font-mono text-[10.5px] text-subtle">
                          {fmtBytes(a.size)} · {a.downloadCount} ↓
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <a href={r.url} target="_blank" rel="noreferrer" className="btn ghost mt-1 justify-center">
              {t(d.openOnGithub)} <ExternalLink size={13} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
