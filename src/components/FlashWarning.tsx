import { AlertTriangle, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { useLang, useT } from '../i18n';
import { LangToggle, Mark } from './Hud';
import { Window } from './Window';

export function FlashWarning({ onEnter, repoBase }: { onEnter: () => void; repoBase: string }) {
  const { lang, setLang } = useLang();
  const { t, d } = useT();

  const docsUrl = lang === 'zh' ? `${repoBase}/blob/main/README_zh.md` : `${repoBase}#readme`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flash-warn-title"
      aria-describedby="flash-warn-desc"
      className="fixed inset-0 z-[100] flex min-h-[100dvh] flex-col items-center justify-center overflow-y-auto bg-bg px-4 py-8 sm:px-6"
    >
      <div className="w-full max-w-[580px]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mark className="h-6 w-6 shrink-0" />
            <span className="font-display text-[15px] font-extrabold tracking-tight text-fg uppercase">PicoEnhance</span>
          </div>
          <LangToggle lang={lang} setLang={setLang} />
        </div>

        <Window
          dark
          title={t(d.flashWarnWinTitle)}
          className="border border-line/80"
          bodyClass="p-5 sm:p-7"
        >
          <div className="inline-flex items-center gap-2 rounded-[3px] border border-pink/40 bg-pink/10 px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-pink uppercase">
            <AlertTriangle size={13} aria-hidden="true" />
            <span>{t(d.flashWarnBadge)}</span>
          </div>

          <h1
            id="flash-warn-title"
            className="mt-4 font-display text-[21px] leading-[1.3] font-extrabold tracking-tight text-fg sm:text-[24px]"
          >
            {t(d.flashWarnTitle)}
          </h1>

          <div id="flash-warn-desc" className="mt-4 space-y-3 text-[14px] leading-[1.75] text-[#c9cdd8]">
            <p>{t(d.flashWarnBody1)}</p>
            <p className="text-fg/90">{t(d.flashWarnBody2)}</p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <a
              href={docsUrl}
              className="btn w-full justify-center sm:w-auto"
            >
              <Github size={15} aria-hidden="true" />
              <span>{t(d.flashWarnDocsBtn)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onEnter}
              className="btn ghost w-full cursor-pointer justify-center sm:w-auto"
            >
              <span>{t(d.flashWarnEnterBtn)}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <p className="mt-5 border-t border-line/70 pt-3.5 font-mono text-[11px] leading-relaxed text-subtle">
            {t(d.flashWarnHint)}
          </p>
        </Window>
      </div>
    </div>
  );
}
