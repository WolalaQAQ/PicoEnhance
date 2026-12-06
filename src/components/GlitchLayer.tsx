/** Fixed overlay for glitch bursts plus shared SVG filters (RGB split driven by GSAP via feOffset dx). */
export function GlitchLayer() {
  return (
    <>
      <div id="glitch-layer" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} className="absolute block opacity-0" />
        ))}
      </div>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          {['card'].map((id) => (
            <filter key={id} id={`rgb-${id}`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
              <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
              <feOffset id={`rgb-${id}-r`} in="r" dx="0" dy="0" result="ro" />
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
              <feOffset id={`rgb-${id}-b`} in="b" dx="0" dy="0" result="bo" />
              <feBlend in="ro" in2="g" mode="screen" result="rg" />
              <feBlend in="rg" in2="bo" mode="screen" />
            </filter>
          ))}
          <filter id="crt-noise" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="1" seed="2">
              <animate attributeName="seed" values="1;8;3;12;5" dur="0.4s" calcMode="discrete" repeatCount="indefinite" />
            </feTurbulence>
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>
    </>
  );
}
