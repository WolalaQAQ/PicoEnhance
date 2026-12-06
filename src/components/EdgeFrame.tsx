import { useRef } from 'react';
import { gsap, useGSAP } from '../fx/scroll';
import { fx, motionOK } from '../fx/store';

function Track({ phrase }: { phrase: string }) {
  const text = phrase.repeat(Math.max(4, Math.ceil(2400 / Math.max(1, phrase.length))));
  return (
    <div className="edge-track">
      <span>{text}</span>
      <span>{text}</span>
    </div>
  );
}

/** Four marquee bands; their speed and direction follow scroll velocity, then settle with weight. */
export function EdgeFrame({ parts }: { parts: string[] }) {
  const phrase = ['PicoEnhance', 'Headset to Host', ...parts, 'Open Source', ''].join(' · ');
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motionOK()) return;
      const tracks = gsap.utils.toArray<HTMLElement>('.edge-track', ref.current);
      const tweens = tracks.map((el, i) => {
        const vertical = el.parentElement!.classList.contains('edge-v');
        const reverse = i % 2 === 1;
        return gsap.fromTo(
          el,
          vertical ? { yPercent: reverse ? -50 : 0 } : { xPercent: reverse ? -50 : 0 },
          { ...(vertical ? { yPercent: reverse ? 0 : -50 } : { xPercent: reverse ? 0 : -50 }), duration: 140, ease: 'none', repeat: -1 },
        );
      });
      let scale = 1;
      const tick = () => {
        const target = (1 + Math.min(Math.abs(fx.vel) * 0.9, 24)) * (fx.dir < 0 ? -1 : 1);
        scale += (target - scale) * 0.08;
        tweens.forEach((t) => t.timeScale(scale));
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: ref, dependencies: [phrase] },
  );

  return (
    <div ref={ref} aria-hidden="true">
      <div className="edge edge-h top-0">
        <Track phrase={phrase} />
      </div>
      <div className="edge edge-h bottom bottom-0">
        <Track phrase={phrase} />
      </div>
      <div className="edge edge-v left">
        <Track phrase={phrase} />
      </div>
      <div className="edge edge-v right">
        <Track phrase={phrase} />
      </div>
    </div>
  );
}
