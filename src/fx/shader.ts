const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

/**
 * One field, two looks: an LED dot-matrix wall (always) and a holographic,
 * chromatic-aberrated liquid layer (uHolo) torn by scanline glitches that
 * react to scroll velocity, pointer and burst spikes.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uVel;
uniform float uHolo;
uniform float uHero;
uniform float uBurst;
uniform float uScroll;
uniform float uDpr;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}
// brand gradient loop: navy → electric blue → pink → cyan → white → navy
vec3 pal(float t) {
  t = fract(t) * 5.0;
  vec3 c0 = vec3(0.02, 0.03, 0.16);
  vec3 c1 = vec3(0.04, 0.14, 1.0);
  vec3 c2 = vec3(1.0, 0.18, 0.53);
  vec3 c3 = vec3(0.13, 0.83, 1.0);
  vec3 c4 = vec3(0.92, 0.94, 1.0);
  if (t < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, t));
  if (t < 2.0) return mix(c1, c2, smoothstep(1.0, 2.0, t));
  if (t < 3.0) return mix(c2, c3, smoothstep(2.0, 3.0, t));
  if (t < 4.0) return mix(c3, c4, smoothstep(3.0, 4.0, t));
  return mix(c4, c0, smoothstep(4.0, 5.0, t));
}
float holoF(vec2 uv, float t) {
  vec2 q = vec2(fbm(uv * 1.5 + t * 0.06), fbm(uv * 1.5 + vec2(5.2, 1.3) - t * 0.05));
  return fbm(uv * 2.1 + 2.6 * q + t * 0.04);
}
vec3 dotColor(float r) {
  float k = floor(r * 8.0);
  if (k < 1.0) return vec3(1.0);
  if (k < 2.0) return vec3(0.04, 0.14, 1.0);
  if (k < 3.0) return vec3(0.23, 0.32, 1.0);
  if (k < 4.0) return vec3(0.13, 0.83, 1.0);
  if (k < 5.0) return vec3(1.0, 0.18, 0.53);
  if (k < 6.0) return vec3(0.55, 1.0, 0.25);
  if (k < 7.0) return vec3(1.0, 0.84, 0.04);
  return vec3(0.65, 0.42, 1.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float t = uTime;
  float v = clamp(abs(uVel) / 40.0, 0.0, 1.0);
  vec3 bg = vec3(0.071, 0.082, 0.106);

  // scanline tear bands
  float bandH = uDpr * (10.0 + 30.0 * hash(vec2(floor(t * 6.0), 3.1)));
  float band = floor(frag.y / bandH);
  float tearAmt = uBurst + v * 0.8 + uHolo * 0.18;
  float gate = step(1.0 - tearAmt * 0.35, hash(vec2(band * 1.7, floor(t * 9.0))));
  float tear = (hash(vec2(band, floor(t * 14.0))) - 0.5) * gate * (0.04 + tearAmt * 0.09) * uRes.x;

  // LED dot matrix
  float gap = 14.0 * uDpr;
  vec2 g = vec2(frag.x + tear * 0.4, frag.y + uScroll * uDpr);
  vec2 cell = floor(g / gap);
  vec2 lc = fract(g / gap) - 0.5;
  float rnd = hash(cell);
  float cy = -cell.y;
  float n = sin(cell.x * 0.11 + t * 0.6) * cos(cy * 0.07 - t * 0.45)
          + sin((cell.x + cy) * 0.045 + t * 0.3) * 0.8
          + sin(cell.x * 0.023 - cy * 0.031 + t * 0.21) * 0.6;
  float topBand = clamp(1.0 - (uRes.y - frag.y) / (uRes.y * 0.55), 0.0, 1.0);
  float th = 1.2 - topBand * 1.0 - uHero * 0.45 - v * 0.6 - uBurst * 0.6;
  float lit = step(th, n) * step(0.3, rnd);
  float a = mix(0.06, 0.25 + topBand * 0.55 + uHero * 0.15, lit);
  float md = length(frag - uMouse) / uDpr;
  float halo = clamp(1.0 - md / 170.0, 0.0, 1.0);
  a = max(a, halo * 0.95 * step(0.22, rnd));
  float s = (a > 0.2 ? 2.4 : 1.6) * uDpr * 0.5;
  float mask = step(abs(lc.x) * gap, s) * step(abs(lc.y) * gap, s);
  vec3 dc = lit > 0.5 || halo > 0.0 ? dotColor(fract(rnd * 997.0)) : vec3(1.0);
  if (halo > 0.5 && rnd > 0.6) dc = vec3(1.0);
  vec3 col = bg + dc * a * mask;

  // holographic chromatic field
  float hk = clamp(uHolo + uHero * halo * 0.45 + uBurst * 0.25, 0.0, 1.0);
  if (hk > 0.01) {
    vec2 uv = (frag + vec2(tear, 0.0)) / uRes.y;
    float ca = (0.006 + v * 0.03 + uBurst * 0.05);
    float fr = holoF(uv + vec2(ca, 0.0), t);
    float fg = holoF(uv, t);
    float fb = holoF(uv - vec2(ca, 0.0), t);
    vec3 h = vec3(pal(fr * 1.5 + t * 0.05 + uv.y * 0.3).r, pal(fg * 1.5 + t * 0.05 + uv.y * 0.3).g, pal(fb * 1.5 + t * 0.05 + uv.y * 0.3).b);
    h = pow(h, vec3(1.25)) * 1.1;
    float led = step(0.28, fract(frag.x / (4.0 * uDpr))) * step(0.28, fract(frag.y / (4.0 * uDpr)));
    float scan = 0.82 + 0.18 * sin(frag.y / uDpr * 1.6 + t * 20.0);
    vec2 vq = frag / uRes - 0.5;
    float vig = clamp(1.15 - dot(vq, vq) * 1.6, 0.0, 1.0);
    vec3 hc = h * (0.35 + 0.65 * led) * scan * vig * 0.8;
    hc += dc * a * mask * 0.6;
    col = mix(col, hc + bg * 0.4, hk);
  }

  // burst flash lines + grain
  col += uBurst * step(0.93, hash(vec2(band, floor(t * 30.0)))) * vec3(0.25, 0.3, 1.0);
  col += (hash(frag + fract(t) * 100.0) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;

export interface Uniforms {
  time: number;
  mouse: [number, number];
  vel: number;
  holo: number;
  hero: number;
  burst: number;
  scroll: number;
}

export function createShader(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
    return sh;
  };
  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  } catch {
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = {
    res: u('uRes'),
    time: u('uTime'),
    mouse: u('uMouse'),
    vel: u('uVel'),
    holo: u('uHolo'),
    hero: u('uHero'),
    burst: u('uBurst'),
    scroll: u('uScroll'),
    dpr: u('uDpr'),
  };
  let dpr = 1;

  return {
    resize(w: number, h: number, maxPixels: number) {
      dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(maxPixels / Math.max(1, w * h)));
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    render(x: Uniforms) {
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.time, x.time);
      gl.uniform2f(U.mouse, x.mouse[0] * dpr, canvas.height - x.mouse[1] * dpr);
      gl.uniform1f(U.vel, x.vel);
      gl.uniform1f(U.holo, x.holo);
      gl.uniform1f(U.hero, x.hero);
      gl.uniform1f(U.burst, x.burst);
      gl.uniform1f(U.scroll, x.scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    },
  };
}
