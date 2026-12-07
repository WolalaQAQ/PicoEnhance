import { useEffect, useState } from 'react';
import { detectLang, LangContext, useT } from './i18n';
import type { Catalog, Lang, Releases } from './types';
import { EdgeFrame } from './components/EdgeFrame';
import { FlashWarning } from './components/FlashWarning';
import { ShaderCanvas } from './components/ShaderCanvas';
import { GlitchLayer } from './components/GlitchLayer';
import { scrollToId, ScrollTrigger } from './fx/scroll';
import { glitchBurst } from './fx/store';
import { Hud } from './components/Hud';
import { Hero } from './sections/Hero';
import { Manifest } from './sections/Manifest';
import { Modules } from './sections/Modules';
import { Topology } from './sections/Topology';
import { ReleaseFeed } from './sections/Releases';
import { Community } from './sections/Community';

const FLASH_WARN_KEY = 'pe-flash-warn-ack';
const DEFAULT_REPO_BASE = 'https://github.com/WolalaQAQ/PicoEnhance';

function hasAckedFlashWarning(): boolean {
  try {
    return localStorage.getItem(FLASH_WARN_KEY) === '1';
  } catch {
    return false;
  }
}

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; catalog: Catalog; releases: Releases };

async function load(): Promise<State> {
  const get = (p: string) => fetch(p, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
  const fonts = Promise.all([
    document.fonts.load('900 100px "Tektur Variable"', 'PICOENHANCE'),
    document.fonts.load('400 16px "DotGothic16"', 'picoenhance'),
    document.fonts.load('600 12px "JetBrains Mono Variable"', 'CH01'),
  ]).catch(() => {});
  const [catalog, releases] = await Promise.all([get('./data/projects.json'), get('./data/releases.json'), fonts]);
  return { status: 'ready', catalog, releases };
}

function Boot({ error }: { error?: boolean }) {
  const { t, d } = useT();
  return (
    <div className="fixed inset-0 z-40 grid place-items-center">
      <pre className="font-mono text-[12px] leading-relaxed text-muted">
        {'$ pe dial-in\n'}
        {error ? <span className="text-pink">[ERROR] {t(d.loadError)}</span> : <>[LOADING...] {t(d.loading)}<span className="blink">_</span></>}
      </pre>
    </div>
  );
}

export default function App() {
  const [lang, setLangState] = useState<Lang>(detectLang);
  const [accepted, setAccepted] = useState<boolean>(hasAckedFlashWarning);
  const [state, setState] = useState<State>({ status: 'loading' });

  const setLang = (l: Lang) => {
    try {
      localStorage.setItem('pe-lang', l);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
    if (accepted && l !== lang) glitchBurst(0.7);
    setLangState(l);
  };

  const acceptWarning = () => {
    try {
      localStorage.setItem(FLASH_WARN_KEY, '1');
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
    setAccepted(true);
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    if (!accepted) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lang, accepted]);

  useEffect(() => {
    load().then(setState, () => setState({ status: 'error' }));
  }, []);

  useEffect(() => {
    if (!accepted || state.status !== 'ready') return;
    const id = setTimeout(() => {
      ScrollTrigger.refresh();
      if (location.hash) scrollToId(location.hash.slice(1), true);
    }, 60);
    return () => clearTimeout(id);
  }, [accepted, state.status]);

  const repoBase =
    state.status === 'ready' ? `https://github.com/${state.catalog.owner}/${state.catalog.repo}` : DEFAULT_REPO_BASE;

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {!accepted ? (
        <FlashWarning onEnter={acceptWarning} repoBase={repoBase} />
      ) : (
        <>
          <ShaderCanvas mode="global" />
          <GlitchLayer />
          <EdgeFrame
            parts={
              state.status === 'ready'
                ? [
                    `${state.catalog.projects.length} Channels`,
                    state.catalog.devices.map((x) => x.label.en).join(' / '),
                    `© ${new Date().getFullYear()} ${state.catalog.owner}`,
                  ]
                : []
            }
          />
          {state.status !== 'ready' ? (
            <Boot error={state.status === 'error'} />
          ) : (
            <>
              <a
                href="#manifest"
                className="sr-only focus:not-sr-only focus:fixed focus:top-10 focus:left-10 focus:z-[70] focus:bg-bg focus:p-2"
              >
                {lang === 'zh' ? '跳到正文' : 'Skip to content'}
              </a>
              <Hud github={state.catalog.community.githubProfile} />
              <main className="relative z-[1]" style={{ padding: '0 var(--frame)' }}>
                <Hero catalog={state.catalog} releases={state.releases} />
                <Manifest catalog={state.catalog} releases={state.releases} />
                <Modules catalog={state.catalog} releases={state.releases} />
                <Topology catalog={state.catalog} releases={state.releases} />
                <ReleaseFeed catalog={state.catalog} releases={state.releases} />
                <Community catalog={state.catalog} releases={state.releases} />
              </main>
            </>
          )}
        </>
      )}
    </LangContext.Provider>
  );
}
