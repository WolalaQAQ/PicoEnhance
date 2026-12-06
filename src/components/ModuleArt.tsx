import type { ReactNode } from 'react';
import { chColor, hashString } from '../lib/util';

const W = '#ffffff';

function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}

const HAND: [number, number][] = [
  [150, 300],
  [115, 282], [95, 257], [82, 234], [72, 212],
  [130, 232], [125, 192], [122, 166], [120, 142],
  [152, 226], [152, 182], [152, 154], [152, 128],
  [172, 230], [176, 191], [178, 166], [180, 145],
  [190, 242], [200, 214], [206, 194], [210, 176],
];

const motifs: Record<string, (c: string) => ReactNode> = {
  'picoet-enhance': (c) => (
    <g>
      <ellipse cx="150" cy="190" rx="110" ry="62" fill="none" stroke={W} strokeWidth="3" />
      <circle cx="150" cy="190" r="56" fill="none" stroke={W} strokeWidth="1" strokeDasharray="2 4" />
      {range(40).map((i) => {
        const a = (i / 40) * Math.PI * 2;
        return <rect key={i} x={150 + Math.cos(a) * 44 - 2} y={190 + Math.sin(a) * 44 - 2} width="4" height="4" fill={i % 3 ? c : W} />;
      })}
      <circle cx="150" cy="190" r="26" fill={c} />
      <circle cx="150" cy="190" r="12" fill="#0a0c12" />
      <rect x="160" y="172" width="8" height="8" fill={W} />
      <line x1="30" x2="270" y1="190" y2="190" stroke={c} strokeWidth="1" opacity=".6" />
      <line x1="150" x2="150" y1="90" y2="290" stroke={c} strokeWidth="1" opacity=".6" />
      <text x="40" y="320" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        90/90 Hz · L|R
      </text>
    </g>
  ),
  picofacialbridge: (c) => (
    <g>
      {range(26).map((i) => {
        const h = 30 + Math.abs(Math.sin(i * 0.55) * 90) + (i % 4) * 6;
        return <rect key={i} x={40 + i * 8.6} y={200 - h / 2} width="4.6" height={h} fill={i % 5 === 0 ? W : c} />;
      })}
      <path d="M30 290 Q150 160 270 290" fill="none" stroke={W} strokeWidth="3" />
      {range(9).map((i) => (
        <line key={i} x1={54 + i * 24} x2={54 + i * 24} y1={290} y2={290 - (i === 0 || i === 8 ? 14 : 40 + Math.sin((i / 8) * Math.PI) * 20)} stroke={W} strokeWidth="1.5" />
      ))}
      <text x="40" y="94" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        UDP :9030
      </text>
    </g>
  ),
  unifiedpicomodule: (c) => (
    <g>
      {range(7).map((i) => (
        <path key={i} d={`M30 ${90 + i * 32} C130 ${90 + i * 32} 150 190 200 190`} fill="none" stroke={i === 3 ? W : c} strokeWidth={i === 3 ? 3 : 2} />
      ))}
      <rect x="196" y="176" width="28" height="28" fill={W} />
      <rect x="224" y="186" width="46" height="8" fill={c} />
      {[9030, 29765, 29763].map((p, i) => (
        <text key={p} x="36" y={82 + i * 96} fill={W} style={{ font: '700 11px "JetBrains Mono Variable", monospace' }}>
          :{p}
        </text>
      ))}
      <text x="160" y="320" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        ONE.DLL
      </text>
    </g>
  ),
  'vrcft-enhance': (c) => (
    <g>
      <circle cx="150" cy="170" r="84" fill="none" stroke={W} strokeWidth="2" />
      {range(60).map((i) => {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const r1 = i % 5 ? 76 : 66;
        return <line key={i} x1={150 + Math.cos(a) * r1} y1={170 + Math.sin(a) * r1} x2={150 + Math.cos(a) * 84} y2={170 + Math.sin(a) * 84} stroke={i < 15 ? c : W} strokeWidth={i % 5 ? 1 : 2.5} />;
      })}
      <path d="M150 170 L150 100" stroke={c} strokeWidth="4" />
      <path d="M150 170 L196 196" stroke={W} strokeWidth="2.5" />
      <path
        d={`M30 300 ${range(12).map((i) => `H${40 + i * 20} V${i % 2 ? 300 : 278}`).join(' ')} H270`}
        fill="none"
        stroke={c}
        strokeWidth="2.5"
      />
      <text x="34" y="70" fill={W} style={{ font: '800 22px "Tektur Variable", sans-serif' }}>
        4ms / 1ms
      </text>
    </g>
  ),
  picohandenhance: (c) => (
    <g>
      {[[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [0, 9, 10, 11, 12], [0, 13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]].map((chain, i) => (
        <polyline key={i} points={chain.map((k) => HAND[k].join(',')).join(' ')} fill="none" stroke={W} strokeWidth="2" />
      ))}
      {HAND.map(([x, y], i) => (
        <rect key={i} x={x - 5} y={y - 5} width="10" height="10" fill={i % 4 === 0 ? W : c} />
      ))}
      <circle cx="150" cy="200" r="120" fill="none" stroke={c} strokeDasharray="1 7" strokeWidth="2" />
      <text x="36" y="80" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        HTA · 21 KP
      </text>
    </g>
  ),
  'vd-picoenhance': (c) => (
    <g>
      {range(9).map((i) => (
        <line key={`h${i}`} x1="30" x2="270" y1={240 + i * i * 1.6} y2={240 + i * i * 1.6} stroke={c} strokeWidth="1" opacity={0.4 + i * 0.07} />
      ))}
      {range(13).map((i) => (
        <line key={`v${i}`} x1={150 + (i - 6) * 8} y1="240" x2={150 + (i - 6) * 44} y2="340" stroke={c} strokeWidth="1" opacity=".7" />
      ))}
      <rect x="56" y="88" width="188" height="118" fill="none" stroke={W} strokeWidth="3" />
      {range(9).map((i) => (
        <rect key={i} x="66" y={98 + i * 11} width={60 + ((i * 37) % 110)} height="5" fill={i % 3 ? W : c} opacity={i % 3 ? 0.7 : 1} />
      ))}
      <text x="190" y="196" fill={c} style={{ font: '900 30px "Tektur Variable", sans-serif' }}>
        3×
      </text>
    </g>
  ),
  picoindexbridge: (c) => (
    <g>
      {range(9).map((i) => (
        <line key={`a${i}`} x1="36" y1="60" x2={60 + i * 26} y2="330" stroke={W} strokeWidth="1" opacity=".55" />
      ))}
      {range(9).map((i) => (
        <line key={`b${i}`} x1="264" y1="60" x2={40 + i * 26} y2="330" stroke={c} strokeWidth="1" opacity=".75" />
      ))}
      <rect x="24" y="48" width="24" height="24" fill={W} />
      <rect x="252" y="48" width="24" height="24" fill={c} />
      <path d="M110 300 C80 230 96 160 150 150 C204 140 214 214 196 260" fill="none" stroke={W} strokeWidth="14" strokeLinecap="square" />
      <path d="M110 300 C80 230 96 160 150 150 C204 140 214 214 196 260" fill="none" stroke={c} strokeWidth="4" strokeDasharray="2 6" />
      <text x="40" y="104" fill={W} style={{ font: '700 12px "JetBrains Mono Variable", monospace' }}>
        BLE · LH 1.0/2.0
      </text>
    </g>
  ),
  picoregionswitch: (c) => (
    <g>
      <clipPath id="globe-l">
        <rect x="40" y="70" width="110" height="240" />
      </clipPath>
      <circle cx="150" cy="190" r="105" fill={c} opacity=".9" clipPath="url(#globe-l)" />
      {range(5).map((i) => (
        <ellipse key={i} cx="150" cy="190" rx={20 + i * 21} ry="105" fill="none" stroke={W} strokeWidth="1.5" />
      ))}
      {range(5).map((i) => (
        <line key={i} x1={150 - Math.sqrt(105 ** 2 - (i - 2) ** 2 * 1600)} x2={150 + Math.sqrt(105 ** 2 - (i - 2) ** 2 * 1600)} y1={190 + (i - 2) * 40} y2={190 + (i - 2) * 40} stroke={W} strokeWidth="1.5" />
      ))}
      <circle cx="150" cy="190" r="105" fill="none" stroke={W} strokeWidth="3" />
      <line x1="150" x2="150" y1="60" y2="320" stroke={W} strokeWidth="4" />
      <text x="40" y="330" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        CN ⇄ GLOBAL
      </text>
    </g>
  ),
  'picousb-quiet': (c) => (
    <g>
      {range(4).map((i) => (
        <path key={i} d={`M${196 + i * 16} ${130 - i * 8} Q${226 + i * 16} 190 ${196 + i * 16} ${250 + i * 8}`} fill="none" stroke={c} strokeWidth="2" opacity={1 - i * 0.2} />
      ))}
      <g stroke={W} strokeWidth="6" fill="none" strokeLinecap="square">
        <line x1="120" y1="300" x2="120" y2="100" />
        <line x1="120" y1="230" x2="80" y2="195" />
        <line x1="80" y1="195" x2="80" y2="160" />
        <line x1="120" y1="250" x2="160" y2="215" />
        <line x1="160" y1="215" x2="160" y2="175" />
      </g>
      <polygon points="120,72 104,100 136,100" fill={W} />
      <circle cx="80" cy="152" r="10" fill={W} />
      <rect x="150" y="160" width="20" height="18" fill={W} />
      <line x1="44" y1="300" x2="230" y2="90" stroke={c} strokeWidth="8" />
      <text x="40" y="330" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        system_server · mute
      </text>
    </g>
  ),
};

/** Fallback for projects without a hand-drawn motif: a mirrored pixel glyph seeded by the id. */
function glyph(id: string, label: string, c: string) {
  let h = hashString(id);
  const cells: ReactNode[] = [];
  const S = 24;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 4; x++) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      if (h % 100 < 52) {
        const fill = h % 7 === 0 ? W : c;
        for (const gx of [x, 7 - x]) cells.push(<rect key={`${gx}-${y}`} x={54 + gx * S} y={84 + y * S} width={S - 3} height={S - 3} fill={fill} />);
      }
    }
  }
  return (
    <g>
      {cells}
      <text x="40" y="320" fill={W} style={{ font: '700 13px "JetBrains Mono Variable", monospace' }}>
        {label}
      </text>
    </g>
  );
}

export function ModuleArt({ id, label = '' }: { id: string; label?: string }) {
  const c = chColor(id);
  return (
    <svg viewBox="0 0 300 380" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <pattern id={`ht-${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="0.7" fill="#fff" opacity=".22" />
        </pattern>
      </defs>
      <rect width="300" height="380" fill="#fff" />
      <rect x="30" y="40" width="240" height="300" fill="#0a24ff" />
      <svg x="0" y="0" width="300" height="380" viewBox="0 0 300 380" overflow="hidden">
        <clipPath id={`clip-${id}`}>
          <rect x="30" y="40" width="240" height="300" />
        </clipPath>
        <g clipPath={`url(#clip-${id})`}>
          {motifs[id] ? motifs[id](c) : glyph(id, label, c)}
          <rect x="30" y="40" width="240" height="300" fill={`url(#ht-${id})`} />
        </g>
      </svg>
      <g>
        {range(34).map((i) => {
          const w = [1, 2, 1, 3, 1, 1, 2][(i * 7 + id.length) % 7];
          return <rect key={i} x={96 + i * 3.4} y="350" width={w} height="20" fill="#0a24ff" />;
        })}
      </g>
      <text x="30" y="28" fill="#0a24ff" style={{ font: '700 10px "JetBrains Mono Variable", monospace' }}>
        PICOENHANCE // {id.toUpperCase()}
      </text>
    </svg>
  );
}
