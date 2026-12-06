import { useEffect, useRef, useState } from 'react';
import { Github } from 'lucide-react';
import { useLang, useT } from '../i18n';
import { cx } from '../lib/util';
import { CHAPTERS } from '../lib/chapters';
import { gsap, pages, scrollToId } from '../fx/scroll';
import { glitchBurst, motionOK } from '../fx/store';
import { Scramble } from './Scramble';

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="#0A24FF" />
      <g fill="#fff">
        <rect x="7" y="7" width="3" height="18" />
        <rect x="10" y="7" width="8" height="3" />
        <rect x="18" y="10" width="3" height="5" />
        <rect x="10" y="15" width="8" height="3" />
      </g>
      <g fill="#FF2E88">
        <rect x="22" y="19" width="2" height="6" />
        <rect x="20" y="21" width="6" height="2" />
      </g>
    </svg>
  );
}

export function LangToggle({ lang, setLang }: { lang: 'zh' | 'en'; setLang: (l: 'zh' | 'en') => void }) {
  return (
    <div role="group" aria-label="Language" className="hud-box flex shrink-0 overflow-hidden font-mono text-[11px]">
      {(['zh', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={cx('px-2.5 py-[5px] transition-colors', lang === l ? 'bg-accent text-white' : 'text-muted hover:text-fg')}
        >
          {l === 'zh' ? '中' : 'EN'}
        </button>
      ))}
    </div>
  );
}

function useActiveChapter() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mid = scrollY + innerHeight * 0.5;
      const ps = pages();
      let i = 0;
      ps.forEach((p, k) => p.top <= mid && (i = k));
      setActive(i);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(measure));
    measure();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

const nn = (i: number) => String(i + 1).padStart(2, '0');

/** Corner HUD + chapter rail + retro mini-window menu. Sits inside the marquee frame, never over it. */
export function Hud({ github }: { github: string }) {
  const { lang, setLang } = useLang();
  const { t } = useT();
  const active = useActiveChapter();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLButtonElement>(null);
  const total = nn(CHAPTERS.length - 1);
  const cur = CHAPTERS[active];

  const go = (id: string) => {
    setOpen(false);
    history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    scrollToId(id);
  };

  useEffect(() => {
    if (!open) return;
    const m = menu.current!;
    if (motionOK()) {
      gsap.fromTo(m, { scaleY: 0.03, scaleX: 1.08, autoAlpha: 0, filter: 'brightness(3)' }, { scaleY: 1, scaleX: 1, autoAlpha: 1, filter: 'brightness(1)', duration: 0.32, ease: 'expo.out', clearProps: 'filter,transform' });
      gsap.fromTo(m.querySelectorAll('li'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.22, stagger: 0.035, delay: 0.08, ease: 'power2.out' });
      glitchBurst(0.25);
    }
    m.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        badge.current?.focus();
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = Array.from(m.querySelectorAll<HTMLElement>('button'));
        const k = items.indexOf(document.activeElement as HTMLElement);
        items[(k + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
        e.preventDefault();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!m.contains(e.target as Node) && !badge.current!.contains(e.target as Node)) setOpen(false);
    };
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onDown);
    return () => {
      removeEventListener('keydown', onKey);
      removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <>
      <div className="hud-corner left-[calc(var(--frame)+10px)]">
        <button
          ref={badge}
          type="button"
          aria-expanded={open}
          aria-controls="hud-menu"
          aria-label={lang === 'zh' ? '章节菜单' : 'Chapter menu'}
          onClick={() => setOpen((o) => !o)}
          className="hud-box group flex items-center gap-2.5 py-[3px] pr-3 pl-[3px] font-mono text-[11px] text-muted hover:text-fg"
        >
          <Mark className="h-[22px] w-[22px] shrink-0" />
          <span className="hidden font-display text-[12.5px] font-extrabold tracking-tight text-fg uppercase sm:inline">PicoEnhance</span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" />
          <span className="tabular-nums">
            <span className="text-fg">{nn(active)}</span>
            <span className="text-subtle">/{total}</span>
          </span>
          <Scramble text={cur.code} enter={false} duration={0.35} className="min-w-[7ch] text-left text-fg" />
          <span className={cx('hud-burger', open && 'open')} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>

        {open && (
          <div id="hud-menu" ref={menu} className="win absolute top-[calc(100%+8px)] left-0 w-[250px] origin-top-left">
            <div className="win-bar">
              <span className="win-dots" aria-hidden="true">
                <i style={{ background: '#ff5f57' }} />
                <i style={{ background: '#febc2e' }} />
                <i style={{ background: '#28c840' }} />
              </span>
              <span className="flex-1">chapters.sys</span>
            </div>
            <ul className="p-1.5">
              {CHAPTERS.map((c, i) => (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-current={i === active}
                    onClick={() => go(c.id)}
                    className={cx(
                      'flex w-full items-center gap-3 rounded-[3px] px-2.5 py-[7px] text-left font-pixel text-[12.5px] outline-none',
                      i === active ? 'bg-accent text-white' : 'text-[#2b303b] hover:bg-black/5 focus-visible:bg-black/5',
                    )}
                  >
                    <span className={i === active ? 'text-white/70' : 'text-[#6b7080]'}>{nn(i)}</span>
                    <span className="flex-1">{c.code}</span>
                    <span className={cx('font-sans text-[11px]', i === active ? 'text-white/70' : 'text-[#8a8f9c]')}>{t(c.label)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-black/10 px-3 py-1.5 font-mono text-[10px] text-[#6b7080]">↑↓ ⏎ · esc</div>
          </div>
        )}
      </div>

      <div className="hud-corner right-[calc(var(--frame)+10px)] flex items-center gap-1.5">
        <LangToggle lang={lang} setLang={setLang} />
        <a href={github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hud-box grid h-[28px] w-[28px] place-items-center text-muted hover:text-fg">
          <Github size={14} />
        </a>
      </div>

      <nav aria-label={lang === 'zh' ? '章节' : 'Chapters'} className="hud-rail">
        {CHAPTERS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} aria-current={i === active ? 'true' : undefined} className="hud-rail-item" onClick={(e) => (e.preventDefault(), go(c.id))}>
            <span className="hud-rail-label">{c.code}</span>
            <span className="hud-rail-num">{nn(i)}</span>
            <span className="hud-rail-bar" />
          </a>
        ))}
      </nav>
    </>
  );
}
