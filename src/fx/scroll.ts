import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { fx, motionOK } from './store';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis: Lenis | null = null;
let glide: gsap.core.Tween | null = null;
let pointerDown = false;
// Idle = no visible movement (Lenis' sub-pixel easing tail does not count) for IDLE_MS.
let lastMove = 0;
let armed = false;

const IDLE_MS = 260;
const THRESHOLD = 0.3;

const currentY = () => (lenis ? lenis.scroll : window.scrollY);
const setY = (y: number) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y));

export function killGlide() {
  glide?.kill();
  glide = null;
}

/** Programmatic scroll owned by GSAP; any wheel / touch / key input kills it. */
function glideTo(y: number, duration: number, ease: string) {
  killGlide();
  const o = { y: currentY() };
  if (Math.abs(o.y - y) < 1) return;
  glide = gsap.to(o, {
    y,
    duration,
    ease,
    onUpdate: () => setY(o.y),
    onComplete: () => (glide = null),
  });
}

export function pages() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-page]')).map((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    return { el, id: el.id, top, bottom: top + r.height };
  });
}

/**
 * Boundary snap: when input settles with a page boundary inside the viewport, finish the move
 * if the user travelled ≥30% past it, otherwise settle back. Tall pages scroll freely inside.
 */
function trySnap() {
  if (!motionOK() || glide || pointerDown) return;
  const y = currentY();
  const vh = innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const ps = pages();
  for (let i = 1; i < ps.length; i++) {
    const b = ps[i].top;
    if (b <= y + 2 || b >= y + vh - 2) continue;
    const intoNext = (y + vh - b) / vh;
    const down = Math.min(b, max);
    const back = Math.max(ps[i - 1].top, b - vh);
    const target = fx.dir > 0 ? (intoNext >= THRESHOLD ? down : back) : 1 - intoNext >= THRESHOLD ? back : down;
    glideTo(target, 0.75, 'power3.out');
    return;
  }
}


function targetY(id: string) {
  if (id === 'top' || id === '') return 0;
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top + window.scrollY : null;
}

export function scrollToId(id: string, immediate = false) {
  const y = targetY(id);
  if (y == null) return;
  lenis?.resize(); // the page may have grown since Lenis last measured its scroll limit
  if (immediate || !motionOK()) {
    killGlide();
    setY(y);
    return;
  }
  const dist = Math.abs(y - currentY());
  glideTo(y, Math.min(1.6, 0.7 + dist / 9000), 'power3.inOut');
}

export function initScroll() {
  const root = document.documentElement;
  let shownV = 0;

  if (motionOK()) {
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 0.9, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  let lastY = window.scrollY;
  gsap.ticker.add(() => {
    const y = window.scrollY;
    let raw = y - lastY;
    lastY = y;
    const now = performance.now();
    if (Math.abs(raw) > 1.5) {
      lastMove = now;
      armed = true;
      if (Math.abs(raw) < 400 && !glide) fx.dir = raw > 0 ? 1 : -1;
    }
    if (armed && !glide && !pointerDown && now - lastMove > IDLE_MS) {
      armed = false;
      trySnap();
    }
    // Jumps (hash restore, resize) are teleports, not motion; reduced motion gets no chroma.
    if (Math.abs(raw) > 400 || !motionOK()) raw = 0;
    fx.vel += (raw - fx.vel) * 0.14;
    if (Math.abs(fx.vel) < 0.01) fx.vel = 0;
    const v = Math.max(-12, Math.min(12, fx.vel * 0.35));
    if (Math.abs(v - shownV) > 0.05) {
      shownV = v;
      root.style.setProperty('--v', v.toFixed(2));
    }
  });

  for (const ev of ['wheel', 'touchstart', 'touchmove', 'keydown'] as const) addEventListener(ev, killGlide, { passive: true });
  addEventListener('pointerdown', () => (pointerDown = true), { passive: true });
  addEventListener(
    'pointerup',
    () => {
      pointerDown = false;
      lastMove = performance.now();
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    (e) => {
      fx.pointer.x = e.clientX;
      fx.pointer.y = e.clientY;
    },
    { passive: true },
  );

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const id = a.getAttribute('href')!.slice(1);
    if (id && !document.getElementById(id) && id !== 'top') return;
    e.preventDefault();
    history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    scrollToId(id);
  });
}

export { gsap, ScrollTrigger, useGSAP };
