/**
 * Hero mark renderer: the PICO / ENHANCE logo is painted to an offscreen canvas, uploaded as a
 * texture and torn apart by a fragment shader (band tearing, RGB split, scanlines, static blocks),
 * drawn over a pointer-reactive particle field. A Canvas 2D path covers devices without WebGL.
 */

export interface HeroFrame {
  time: number;
  intro: number; // 0 → 1 materialise
  leave: number; // 0 → 1 as the hero scrolls away
  burst: number;
  hover: number;
  mouse: [number, number]; // css px, relative to canvas
  rect: [number, number, number, number]; // logo box, css px
}

export interface HeroRenderer {
  resize(w: number, h: number): void;
  setLogo(src: HTMLCanvasElement): void;
  render(f: HeroFrame): void;
  destroy(): void;
}

const FONT_DISPLAY = '"Tektur Variable", "Tektur", sans-serif';
const FONT_MONO = '"JetBrains Mono Variable", monospace';

/** Paint the mark in a 1000×330 design space, scaled to `w` css px at `dpr`. */
export function paintLogo(w: number, dpr: number, count: number, range: string) {
  const s = (w * dpr) / 1000;
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(1000 * s));
  c.height = Math.max(2, Math.round(330 * s));
  const g = c.getContext('2d')!;
  g.scale(s, s);
  const fit = (text: string, x: number, y: number, width: number | null, font: string, fill: string | CanvasPattern) => {
    g.font = font;
    g.fillStyle = fill;
    const m = g.measureText(text).width;
    g.save();
    g.translate(x, y);
    if (width) g.scale(width / m, 1);
    g.fillText(text, 0, 0);
    g.restore();
  };

  fit('PICO', 20, 170, 720, `900 196px ${FONT_DISPLAY}`, '#ffffff');
  g.fillStyle = '#ff2e88';
  g.fillRect(790, 14, 18, 62);
  g.fillRect(768, 36, 62, 18);
  fit(`×${count}`, 846, 72, null, `800 60px ${FONT_DISPLAY}`, '#ffffff');
  g.fillStyle = '#0a24ff';
  g.fillRect(766, 96, 210, 76);
  g.font = `700 30px ${FONT_MONO}`;
  fit(range, 782, 146, g.measureText(range).width > 178 ? 178 : null, `700 30px ${FONT_MONO}`, '#ffffff');

  const tile = document.createElement('canvas');
  const ts = Math.max(3, Math.round(6 * s));
  tile.width = tile.height = ts;
  const tg = tile.getContext('2d')!;
  tg.fillStyle = '#fff';
  tg.fillRect(0, 0, ts, ts);
  tg.fillStyle = '#0a24ff';
  tg.beginPath();
  tg.arc(ts / 2, ts / 2, ts * 0.2, 0, Math.PI * 2);
  tg.fill();
  const pat = g.createPattern(tile, 'repeat')!;
  pat.setTransform(new DOMMatrix().scale(1 / s, 1 / s));
  fit('ENHANCE', 24, 300, 952, `900 128px ${FONT_DISPLAY}`, pat);
  return c;
}

const VERT_QUAD = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG_LOGO = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec4 uRect;
uniform vec2 uMouse;
uniform float uTime, uIntro, uLeave, uBurst, uHover, uDpr;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
vec4 tex(vec2 uv) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(uTex, uv);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float t = uTime;
  vec4 r = uRect * uDpr;

  // periodic glitch spikes, pointer band, burst, intro and exit all feed one intensity
  float cyc = fract(t / 2.7);
  float spike = smoothstep(0.0, 0.015, cyc) * (1.0 - smoothstep(0.05, 0.13, cyc));
  float spike2 = step(0.985, hash(vec2(floor(t * 7.0), 4.2)));
  vec2 m = uMouse * uDpr;
  float near = exp(-pow((frag.y - m.y) / (34.0 * uDpr), 2.0)) * uHover;
  float intro = 1.0 - uIntro;
  float g = clamp(spike * 0.9 + spike2 * 0.6 + uBurst + uLeave * 1.4 + intro * 1.6 + near * 0.8, 0.0, 2.6);

  // horizontal band tearing
  float bandH = uDpr * mix(5.0, 28.0, hash(vec2(floor(t * 9.0), 1.7)));
  float band = floor(frag.y / bandH);
  float gate = step(1.0 - clamp(g * 0.42 + 0.02, 0.0, 0.96), hash(vec2(band, floor(t * 13.0))));
  float shift = hash(vec2(band * 3.1, floor(t * 17.0))) - 0.5;
  float dx = shift * 2.0 * gate * (0.015 + 0.09 * g) * r.z;
  dx += near * sin(frag.y / uDpr * 0.21 + t * 34.0) * 5.0 * uDpr;

  // exit: lift, squash and smear
  vec2 p = frag + vec2(dx, 0.0);
  vec2 uv = (p - r.xy) / r.zw;
  uv.y = (uv.y - 0.5) * (1.0 + uLeave * 0.9) + 0.5 + uLeave * 0.25;

  // RGB split
  float ca = 0.0015 + 0.011 * g + near * 0.006;
  vec4 cr = tex(uv + vec2(ca, ca * 0.2));
  vec4 cg = tex(uv);
  vec4 cb = tex(uv - vec2(ca, -ca * 0.2));
  vec3 col = vec3(cr.r, cg.g, cb.b);
  float a = max(cg.a, max(cr.a, cb.a));

  // intro wipe with a hot scan edge
  float wipe = uIntro * 1.3 - 0.15 + (hash(vec2(band, 9.0)) - 0.5) * 0.12 * intro;
  float shown = step(uv.y, wipe);
  float edge = exp(-pow((uv.y - wipe) * 40.0, 2.0)) * intro * step(0.0, uv.x) * step(uv.x, 1.0);
  col *= shown;
  a *= shown;

  // static blocks
  vec2 blk = floor(frag / (vec2(26.0, 5.0) * uDpr));
  float bn = hash(blk + floor(t * 24.0));
  float inBox = step(-0.04, uv.x) * step(uv.x, 1.04) * step(-0.1, uv.y) * step(uv.y, 1.1);
  float stat = step(1.0 - 0.06 * g, bn) * inBox;
  vec3 sc = mix(vec3(0.04, 0.14, 1.0), vec3(1.0), hash(blk * 1.7 + t));
  col = mix(col, sc * 0.9, stat * 0.85);
  a = max(a, stat * 0.85);

  // scanlines + flicker
  float scan = 0.84 + 0.16 * sin(frag.y / uDpr * 3.14159);
  col *= scan * (0.94 + 0.06 * hash(vec2(floor(t * 30.0), 2.0)));
  col += vec3(0.13, 0.83, 1.0) * edge * 0.9;
  a = max(a, edge * 0.9);

  float fade = 1.0 - smoothstep(0.55, 1.0, uLeave);
  gl_FragColor = vec4(col, a) * fade;
}
`;

const VERT_PTS = `
attribute vec4 aSeed;
uniform vec2 uRes;
uniform vec4 uRect;
uniform vec2 uMouse;
uniform float uTime, uIntro, uLeave, uDpr;
varying vec3 vCol;
varying float vA;

void main() {
  float t = uTime;
  vec2 res = uRes / uDpr;
  vec2 pos = aSeed.xy * res;
  pos += vec2(sin(t * 0.21 + aSeed.z * 6.28 + aSeed.y * 5.0), cos(t * 0.17 + aSeed.w * 6.28 + aSeed.x * 4.0)) * 26.0;
  pos.y = mod(pos.y - t * (6.0 + aSeed.w * 18.0), res.y + 40.0) - 20.0;

  vec2 d = pos - uMouse;
  float rep = exp(-dot(d, d) / (2.0 * 120.0 * 120.0));
  pos += normalize(d + 0.001) * rep * 80.0;

  vec2 c = uRect.xy + uRect.zw * 0.5;
  pos = mix(c + (pos - c) * (2.6 + aSeed.z), pos, uIntro);
  pos.y -= uLeave * (160.0 + 700.0 * aSeed.z);
  pos.x += (aSeed.w - 0.5) * uLeave * 260.0;

  gl_Position = vec4(pos.x / res.x * 2.0 - 1.0, 1.0 - pos.y / res.y * 2.0, 0.0, 1.0);
  float tw = 0.5 + 0.5 * sin(t * (1.3 + aSeed.w * 3.0) + aSeed.z * 40.0);
  gl_PointSize = (1.2 + aSeed.w * 2.2 + rep * 2.5 + uLeave * 2.0) * uDpr;
  vA = (0.18 + 0.6 * tw + rep * 0.6) * uIntro * (1.0 - uLeave * 0.5);

  float k = floor(aSeed.z * 7.0);
  if (k < 1.0) vCol = vec3(1.0);
  else if (k < 2.0) vCol = vec3(0.04, 0.14, 1.0);
  else if (k < 3.0) vCol = vec3(0.13, 0.83, 1.0);
  else if (k < 4.0) vCol = vec3(1.0, 0.18, 0.53);
  else if (k < 5.0) vCol = vec3(0.23, 0.32, 1.0);
  else if (k < 6.0) vCol = vec3(0.55, 1.0, 0.25);
  else vCol = vec3(0.8, 0.85, 1.0);
}
`;

const FRAG_PTS = `
precision mediump float;
varying vec3 vCol;
varying float vA;
void main() { gl_FragColor = vec4(vCol * vA, vA); }
`;

const MAX_DPR = 1.5;

function createGL(canvas: HTMLCanvasElement): HeroRenderer | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = (vs: string, fs: string) => {
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
    return p;
  };
  let logoP: WebGLProgram, ptsP: WebGLProgram;
  try {
    logoP = program(VERT_QUAD, FRAG_LOGO);
    ptsP = program(VERT_PTS, FRAG_PTS);
  } catch {
    return null;
  }
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pts = gl.createBuffer();
  let count = 0;

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const uni = (p: WebGLProgram, names: string[]) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
  const UL = uni(logoP, ['uTex', 'uRes', 'uRect', 'uMouse', 'uTime', 'uIntro', 'uLeave', 'uBurst', 'uHover', 'uDpr']);
  const UP = uni(ptsP, ['uRes', 'uRect', 'uMouse', 'uTime', 'uIntro', 'uLeave', 'uDpr']);
  const aP = gl.getAttribLocation(logoP, 'p');
  const aSeed = gl.getAttribLocation(ptsP, 'aSeed');
  let dpr = 1;
  gl.enable(gl.BLEND);

  return {
    resize(w, h) {
      dpr = Math.min(devicePixelRatio || 1, MAX_DPR, Math.sqrt(2.4e6 / Math.max(1, w * h)));
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      count = Math.round(Math.min(2400, Math.max(500, (w * h) / 820)));
      const seeds = new Float32Array(count * 4);
      for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
      gl.bindBuffer(gl.ARRAY_BUFFER, pts);
      gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    },
    setLogo(src) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    },
    render(f) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(ptsP);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, pts);
      gl.enableVertexAttribArray(aSeed);
      gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 0, 0);
      gl.uniform2f(UP.uRes, canvas.width, canvas.height);
      gl.uniform4f(UP.uRect, ...f.rect);
      gl.uniform2f(UP.uMouse, ...f.mouse);
      gl.uniform1f(UP.uTime, f.time);
      gl.uniform1f(UP.uIntro, f.intro);
      gl.uniform1f(UP.uLeave, f.leave);
      gl.uniform1f(UP.uDpr, dpr);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.disableVertexAttribArray(aSeed);

      gl.useProgram(logoP);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(aP);
      gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(UL.uTex, 0);
      gl.uniform2f(UL.uRes, canvas.width, canvas.height);
      gl.uniform4f(UL.uRect, ...f.rect);
      gl.uniform2f(UL.uMouse, ...f.mouse);
      gl.uniform1f(UL.uTime, f.time);
      gl.uniform1f(UL.uIntro, f.intro);
      gl.uniform1f(UL.uLeave, f.leave);
      gl.uniform1f(UL.uBurst, f.burst);
      gl.uniform1f(UL.uHover, f.hover);
      gl.uniform1f(UL.uDpr, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(aP);
    },
    destroy() {
      gl.deleteProgram(logoP);
      gl.deleteProgram(ptsP);
      gl.deleteBuffer(quad);
      gl.deleteBuffer(pts);
      gl.deleteTexture(tex);
    },
  };
}

/** Canvas 2D fallback: sliced logo with offset bands and a light particle field. */
function create2D(canvas: HTMLCanvasElement): HeroRenderer | null {
  const g = canvas.getContext('2d');
  if (!g) return null;
  let logo: HTMLCanvasElement | null = null;
  let w = 1;
  let h = 1;
  let dots: Float32Array = new Float32Array(0);
  const rnd = (n: number) => {
    const x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };
  const COLORS = ['#ffffff', '#0a24ff', '#22d3ff', '#ff2e88', '#3a52ff'];
  return {
    resize(cw, ch) {
      const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
      w = cw;
      h = ch;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = new Float32Array(Math.round(Math.min(700, (cw * ch) / 2200)) * 3).map(() => Math.random());
    },
    setLogo(src) {
      logo = src;
    },
    render(f) {
      g.clearRect(0, 0, w, h);
      const [mx, my] = f.mouse;
      for (let i = 0; i < dots.length; i += 3) {
        let x = dots[i] * w + Math.sin(f.time * 0.2 + i) * 20;
        let y = ((dots[i + 1] * h - f.time * 10 * (0.4 + dots[i + 2])) % h + h) % h;
        const dx = x - mx;
        const dy = y - my;
        const rep = Math.exp(-(dx * dx + dy * dy) / 28800);
        x += Math.sign(dx) * rep * 60;
        y += Math.sign(dy) * rep * 60 - f.leave * 400 * dots[i + 2];
        g.globalAlpha = (0.25 + rep * 0.7) * f.intro;
        g.fillStyle = COLORS[Math.floor(dots[i + 2] * COLORS.length)];
        g.fillRect(x, y, 2, 2);
      }
      if (!logo) return;
      const [rx, ry, rw, rh] = f.rect;
      const glitch = Math.min(2, f.burst + f.leave * 1.4 + (1 - f.intro) * 1.5 + (Math.sin(f.time * 2.3) > 0.97 ? 0.8 : 0));
      const bands = 14;
      g.globalAlpha = f.intro * (1 - Math.max(0, f.leave - 0.5) * 2);
      for (let b = 0; b < bands; b++) {
        const sy = (logo.height / bands) * b;
        const sh = logo.height / bands;
        const r = rnd(b + Math.floor(f.time * 12));
        const off = r > 1 - glitch * 0.35 ? (rnd(b * 7 + Math.floor(f.time * 17)) - 0.5) * rw * 0.12 * glitch : 0;
        g.drawImage(logo, 0, sy, logo.width, sh, rx + off, ry - f.leave * rh * 0.3 + (rh / bands) * b, rw, rh / bands);
      }
      g.globalAlpha = 1;
    },
    destroy() {},
  };
}

export function createHeroRenderer(canvas: HTMLCanvasElement, allowGL = true) {
  return (allowGL && createGL(canvas)) || create2D(canvas);
}
