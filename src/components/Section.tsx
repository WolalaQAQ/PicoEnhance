import { useRef, type ReactNode } from 'react';
import { cx } from '../lib/util';
import { Scramble } from './Scramble';
import { useChapter, type ChapterOpts } from '../fx/chapter';
import { CHAPTERS } from '../lib/chapters';

/** One full-viewport page: chapter tag, decoding title and an auto-playing entry timeline. */
export function Section({
  id,
  title,
  command,
  outline,
  outlineSide = 'left',
  children,
  className,
  chapter,
  align = 'center',
}: {
  id: string;
  title: string;
  command: string;
  outline?: string;
  outlineSide?: 'left' | 'right';
  children: ReactNode;
  className?: string;
  chapter?: ChapterOpts;
  align?: 'center' | 'start';
}) {
  const ref = useRef<HTMLElement>(null);
  useChapter(ref, chapter);
  const n = CHAPTERS.findIndex((c) => c.id === id) + 1;

  return (
    <section
      ref={ref}
      id={id}
      data-page
      aria-labelledby={`${id}-title`}
      className={cx(
        'page relative flex min-h-[100dvh] flex-col overflow-x-clip pt-[calc(var(--frame)+72px)] pb-[calc(var(--frame)+40px)]',
        align === 'center' ? 'justify-center' : 'justify-start',
        className,
      )}
    >
      {outline && (
        <div
          aria-hidden="true"
          className="outline-word bottom-0"
          style={outlineSide === 'left' ? { left: '-0.12em' } : { right: '-0.12em', transform: 'rotate(180deg)' }}
        >
          {outline}
        </div>
      )}
      <div className="relative z-[1] mx-auto w-full max-w-[1200px] px-5 md:px-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 md:mb-8" data-reveal>
          <div>
            <p className="kicker mb-3 flex items-center gap-3">
              <span className="chapter-tag">{String(n).padStart(2, '0')}</span>
              <span>
                <span className="text-accent-2">$</span> <Scramble text={command} />
              </span>
            </p>
            <h2 id={`${id}-title`} className="h-section">
              <a href={`#${id}`} className="hover:text-accent-2">
                <Scramble text={title} chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/" />
              </a>
            </h2>
          </div>
        </header>
        {children}
      </div>
    </section>
  );
}
