import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, MessageCircle } from 'lucide-react';
import { useT } from '../i18n';
import { Section } from '../components/Section';
import { Window } from '../components/Window';
import { Mark } from '../components/Hud';
import type { Catalog, Releases } from '../types';
import { chColor, fmtDateTime } from '../lib/util';

export function Community({ catalog, releases }: { catalog: Catalog; releases: Releases }) {
  const { t, d } = useT();
  const c = catalog.community;
  const [copied, setCopied] = useState(false);

  const copyQQ = async () => {
    await navigator.clipboard.writeText(c.qqGroup).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Section id="community" title={t(d.communityTitle)} command="pe connect" outline="JOIN" className="!pb-[calc(var(--frame)+20px)]">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_340px_minmax(0,1fr)]">
        <a href={c.discord} target="_blank" rel="noreferrer" className="group block" data-reveal>
          <Window title="discord.lnk" bodyClass="flex min-h-[260px] flex-col justify-between p-5">
            <div>
              <MessageCircle size={34} className="text-[#5865F2]" />
              <div className="mt-4 font-display text-[30px] leading-none font-extrabold tracking-tight">Discord</div>
              <div className="mt-2 font-mono text-[12px] text-[#5b6170]">{c.discord.replace('https://', '')}</div>
            </div>
            <span className="btn self-start !bg-[#5865F2] group-hover:!bg-[#6d78ff]">
              {t(d.discordJoin)} <ArrowUpRight size={14} />
            </span>
          </Window>
        </a>

        <div data-reveal style={{ ['--d' as string]: '100ms' }}>
          <Window title="qq_group.png" bodyClass="p-4" className="!bg-[#262626]">
            <img
              src={c.qqQrPath}
              alt={`${t(d.qqGroup)} ${c.qqGroup} QR`}
              width={480}
              height={608}
              loading="lazy"
              className="mx-auto block h-auto w-full max-w-[300px] rounded-[4px]"
            />
            <div className="mt-4 flex items-center justify-between gap-3 text-fg">
              <div>
                <div className="font-mono text-[11px] text-subtle">{t(d.qqGroup)}</div>
                <div className="font-display text-[22px] font-extrabold tracking-tight">{c.qqGroup}</div>
              </div>
              <button type="button" onClick={copyQQ} className="btn">
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t(d.copied) : t(d.copy)}
              </button>
            </div>
          </Window>
        </div>

        <a href={c.githubProfile} target="_blank" rel="noreferrer" className="group block md:col-span-2 lg:col-span-1" data-reveal style={{ ['--d' as string]: '200ms' }}>
          <Window title="github.url" bodyClass="flex min-h-[260px] flex-col justify-between p-5">
            <div>
              <Github size={34} />
              <div className="mt-4 font-display text-[30px] leading-none font-extrabold tracking-tight">@{catalog.owner}</div>
              <div className="mt-2 font-mono text-[12px] text-[#5b6170]">{c.githubProfile.replace('https://', '')}</div>
              <div className="mt-5 flex flex-wrap gap-1">
                {catalog.projects.map((p) => (
                  <span key={p.id} className="block h-3 w-6" style={{ background: chColor(p.id) }} title={p.name} />
                ))}
              </div>
            </div>
            <span className="btn self-start">
              {t(d.github)} <ArrowUpRight size={14} />
            </span>
          </Window>
        </a>
      </div>
      <Footer catalog={catalog} releases={releases} />
    </Section>
  );
}

function Footer({ catalog, releases }: { catalog: Catalog; releases: Releases }) {
  const { t, d } = useT();
  return (
    <footer className="relative z-[1] mt-12" data-reveal>
      <div className="border-t border-line pt-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3">
              <Mark className="h-10 w-10" />
              <span className="font-display text-[34px] leading-none font-black tracking-[-0.04em] uppercase">PicoEnhance</span>
            </div>
            <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-subtle">{t(d.disclaimer)}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-1.5 font-mono text-[12px] text-muted sm:grid-cols-3">
            {catalog.projects.map((p) => (
              <a key={p.id} href={`https://github.com/${catalog.owner}/${p.repo}`} target="_blank" rel="noreferrer" className="hover:text-fg">
                {p.name}
              </a>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-col justify-between gap-2 font-mono text-[11px] text-subtle sm:flex-row">
          <span>© 2026 {catalog.owner} · MIT</span>
          <span>
            data {fmtDateTime(releases.generatedAt)} · <a href={`https://github.com/${catalog.owner}/${catalog.repo}`} className="hover:text-fg" target="_blank" rel="noreferrer">{catalog.owner}/{catalog.repo}</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
