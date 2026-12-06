import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../fx/scroll';
import { motionOK } from '../fx/store';

const CHARS = '!<>-_\\/[]{}—=+*^?#01ABCDEFX';

/**
 * Text that decodes from noise. React never owns the children, so GSAP can rewrite them freely.
 * `enter`: the surrounding chapter decodes it on every page entry. Text changes always decode quickly.
 */
export function Scramble({
  text,
  className,
  enter = true,
  duration = 0.5,
  chars = CHARS,
  as: Tag = 'span',
}: {
  text: string;
  className?: string;
  enter?: boolean;
  duration?: number;
  chars?: string;
  as?: 'span' | 'div';
}) {
  const ref = useRef<HTMLElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const el = ref.current!;
    if (first.current || !motionOK()) {
      first.current = false;
      el.textContent = text;
      return;
    }
    const tw = gsap.to(el, { duration, scrambleText: { text, chars, speed: 0.6, revealDelay: duration * 0.25 }, ease: 'none', overwrite: true });
    return () => {
      tw.kill();
      el.textContent = text;
    };
  }, [text]);

  return (
    <Tag
      ref={ref as never}
      className={className}
      aria-label={text}
      data-scramble={enter ? text : undefined}
      data-chars={enter && chars !== CHARS ? chars : undefined}
    />
  );
}
