// /utils/excelScene/excelShaders.js
// GLSL for the Excel hero: backdrop, spreadsheet-proportioned grid wall,
// workbook cards with the "cell flip" fix, tiles, red chips (instanced),
// rising data links, the ribbon panel and soft contact shadows.
// Every content shader fades at the stage band's edges (bandFade) so close-ups
// never run hard into the copy on stacked layouts.

// ── Shared chunks ──────────────────────────────────────────────────────────
// uBand = stage band in device px (x0, y0, x1, y1, gl_FragCoord space)
const BAND = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  float bandFade() {
    vec2 p = gl_FragCoord.xy;
    float fx = smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x));
    float fy = smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
    return fx * fy;
  }
`;

const HASH = /* glsl */ `
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`;

const SDF = /* glsl */ `
  float sdRoundRect(vec2 p, vec2 hs, float r) {
    vec2 q = abs(p) - hs + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
`;

// Plain plane vertex shader shared by cards, tiles, hub, panel and shadows
export const planeVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Backdrop: near-black with a soft lift and one cool glow off centre ─────
export const backdropVert = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const backdropFrag = /* glsl */ `
  uniform vec2 uRes;
  uniform vec2 uLiftPos;
  uniform vec2 uGlowPos;
  uniform vec3 uBg;
  uniform vec3 uLift;
  uniform vec3 uGlow;
  ${HASH}
  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 asp = vec2(uRes.x / uRes.y, 1.0);
    vec2 d = (uv - uLiftPos) * asp;
    vec2 g = (uv - uGlowPos) * asp;
    float lift = exp(-dot(d, d) * 2.2);
    float glow = exp(-dot(g, g) * 7.0);
    vec3 col = mix(uBg, uLift, lift * 0.85) + uGlow * glow * 0.1;
    // Dither only to stop the gradient banding
    col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── Grid wall: hairlines in spreadsheet proportions, every 4th stronger ────
export const gridVert = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const gridFrag = /* glsl */ `
  uniform vec2 uCell;
  uniform vec2 uCentre;
  varying vec2 vWorld;
  float hair(float c) {
    float f = abs(fract(c - 0.5) - 0.5) / max(fwidth(c), 1e-4);
    return 1.0 - min(f, 1.0);
  }
  void main() {
    vec2 g = vWorld / uCell;
    float minor = max(hair(g.x), hair(g.y));
    float major = max(hair(g.x * 0.25), hair(g.y * 0.25));
    vec2 d = vWorld - uCentre;
    float fade = exp(-dot(d, d) * 0.0035);
    float a = (minor * 0.05 + major * 0.075) * fade;
    gl_FragColor = vec4(vec3(1.0), a);
  }
`;

// ── Workbook card with the signature "cell flip" ───────────────────────────
// The card is cut into spreadsheet cells. Each cell turns like a split-flap
// display: it squashes shut showing the broken sheet, then opens on the fixed
// one. The wave runs diagonally from the top-left cell.
export const cardFrag = /* glsl */ `
  uniform sampler2D uBroken;
  uniform sampler2D uFixed;
  uniform vec2 uCells;
  uniform vec3 uGap;
  uniform float uFlip;
  uniform float uGrey;
  uniform float uAlpha;
  uniform float uFlash;
  varying vec2 vUv;
  ${BAND}
  vec3 drain(vec3 c, float k) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(c, vec3(l) * 0.92, k);
  }
  void main() {
    vec2 cell = floor(vUv * uCells);
    vec2 local = fract(vUv * uCells);
    float order = (cell.x + (uCells.y - 1.0 - cell.y)) / (uCells.x + uCells.y - 2.0);
    float ph = clamp((uFlip - order * 0.62) / 0.38, 0.0, 1.0);
    float squash = max(abs(cos(ph * 3.14159265)), 0.001);
    float v = (local.y - 0.5) / squash + 0.5;

    // Card shape comes from whichever state is opaque at this pixel
    float mask = max(texture2D(uBroken, vUv).a, texture2D(uFixed, vUv).a);
    vec4 col = vec4(uGap, mask);
    if (v >= 0.0 && v <= 1.0) {
      vec2 uv2 = (cell + vec2(local.x, v)) / uCells;
      if (ph < 0.5) {
        col = vec4(drain(texture2D(uBroken, uv2).rgb, uGrey), mask);
      } else {
        col = vec4(texture2D(uFixed, uv2).rgb, mask);
      }
      // Shade a cell while it turns
      col.rgb *= 0.5 + 0.5 * squash;
    }
    col.rgb += uFlash;
    gl_FragColor = vec4(col.rgb, col.a * uAlpha * bandFade());
  }
`;

// ── Textured surface: tiles and the Microsoft 365 chip ─────────────────────
export const texFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uAlpha;
  uniform float uFlash;
  varying vec2 vUv;
  ${BAND}
  void main() {
    vec4 c = texture2D(uMap, vUv);
    gl_FragColor = vec4(c.rgb + uFlash, c.a * uAlpha * bandFade());
  }
`;

// ── Ribbon panel: raised dark surface drawn with a rounded-rect SDF ────────
export const panelFrag = /* glsl */ `
  uniform vec2 uSize;
  uniform float uRadius;
  uniform vec3 uFill;
  uniform float uAlpha;
  uniform float uFlash;
  varying vec2 vUv;
  ${BAND}
  ${SDF}
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundRect(p, uSize * 0.5, uRadius);
    float px = fwidth(d);
    float inside = 1.0 - smoothstep(-px, px, d);
    float rim = 1.0 - smoothstep(0.0, px * 1.5, abs(d + px));
    float top = step(uSize.y * 0.5 - px * 2.5, p.y) * step(abs(p.x), uSize.x * 0.5 - uRadius);
    vec3 col = mix(uFill, vec3(1.0), rim * 0.12 + top * 0.16) + uFlash;
    gl_FragColor = vec4(col, inside * uAlpha * bandFade());
  }
`;

// ── Soft contact shadow under a card or tile ───────────────────────────────
export const shadowFrag = /* glsl */ `
  uniform vec2 uPlane;
  uniform vec2 uRect;
  uniform float uBlur;
  uniform float uAlpha;
  varying vec2 vUv;
  ${BAND}
  ${SDF}
  void main() {
    vec2 p = (vUv - 0.5) * uPlane;
    float d = sdRoundRect(p, uRect * 0.5, 0.18);
    float a = 1.0 - smoothstep(-uBlur * 0.4, uBlur, d);
    gl_FragColor = vec4(0.0, 0.0, 0.0, a * 0.5 * uAlpha * bandFade());
  }
`;

// ── Red chips: one instanced draw ──────────────────────────────────────────
// Snap in with one overshoot, tremble in steps until the freeze, CRT-off just
// before their workbook is fixed.
export const chipVert = /* glsl */ `
  attribute vec3 aOffset;
  attribute vec4 aData; // birth, death, atlas index, seed
  attribute vec2 aCardYaw; // card index, yaw
  uniform float uTime;
  uniform float uFreeze;
  uniform vec2 uSize;
  uniform vec2 uAtlas;
  uniform float uDim[4];
  varying vec2 vUv;
  varying float vAlpha;
  varying float vFlash;
  ${HASH}
  float ease(float p) {
    return p < 0.5 ? 4.0 * p * p * p : 1.0 - pow(-2.0 * p + 2.0, 3.0) / 2.0;
  }
  float snapIn(float p) {
    if (p <= 0.0) return 0.0;
    if (p >= 1.0) return 1.0;
    float c = 1.9;
    return 1.0 + (c + 1.0) * pow(p - 1.0, 3.0) + c * pow(p - 1.0, 2.0);
  }
  void main() {
    float t = uTime;
    float born = clamp((t - aData.x) / 0.28, 0.0, 1.0);
    float d = clamp((t - aData.y) / 0.3, 0.0, 1.0);
    vec2 sc = vec2(snapIn(born));
    float flash = 0.0;
    if (d > 0.0 && d < 0.55) {
      float q = ease(d / 0.55);
      sc.y *= mix(1.0, 0.025, q);
      flash = q * 0.7;
    } else if (d >= 0.55) {
      float q = ease((d - 0.55) / 0.45);
      sc *= vec2(mix(1.0, 0.0, q), 0.025);
      flash = 0.7 * (1.0 - q);
    }
    float step = floor(t * 14.0);
    vec2 tremble = t < uFreeze
      ? (vec2(hash12(vec2(step, aData.w * 91.0)), hash12(vec2(step * 1.3, aData.w * 57.0))) - 0.5) * 0.03
      : vec2(0.0);
    vec2 local = position.xy * uSize * sc + tremble;
    float cy = cos(aCardYaw.y);
    float sy = sin(aCardYaw.y);
    vec3 world = aOffset + vec3(local.x * cy, local.y, -local.x * sy);

    float col = mod(aData.z, uAtlas.x);
    float row = floor(aData.z / uAtlas.x);
    vUv = (vec2(col, uAtlas.y - 1.0 - row) + uv) / uAtlas;
    vAlpha = (born <= 0.0 || d >= 1.0) ? 0.0 : uDim[int(aCardYaw.x)];
    vFlash = flash;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

export const chipFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uGrey;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vFlash;
  ${BAND}
  void main() {
    vec4 c = texture2D(uMap, vUv);
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    vec3 rgb = mix(c.rgb, vec3(l) * 0.92, uGrey) + vFlash;
    gl_FragColor = vec4(rgb, c.a * vAlpha * bandFade());
  }
`;

// ── Data links rising to the Microsoft 365 chip ────────────────────────────
export const linkVert = /* glsl */ `
  attribute float aU;
  attribute float aSide;
  varying float vU;
  varying float vSide;
  void main() {
    vU = aU;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const linkFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uDraw;
  uniform float uAlpha;
  uniform float uPulse;
  uniform float uTime;
  uniform float uSeed;
  varying float vU;
  varying float vSide;
  ${BAND}
  void main() {
    float edge = 1.0 - smoothstep(0.35, 1.0, abs(vSide));
    float drawn = 1.0 - smoothstep(uDraw - 0.01, uDraw, vU);
    float pulses = 0.0;
    for (int i = 0; i < 3; i++) {
      float head = fract(uTime * 0.42 + float(i) / 3.0 + uSeed);
      float dist = head - vU;
      pulses += smoothstep(0.09, 0.0, dist) * step(0.0, dist);
    }
    pulses *= uPulse;
    vec3 col = mix(uColor, vec3(1.0), pulses * 0.55);
    float a = edge * drawn * (0.45 + pulses * 0.55) * uAlpha * bandFade();
    gl_FragColor = vec4(col, a);
  }
`;
