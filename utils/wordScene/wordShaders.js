// utils/wordScene/wordShaders.js
// GLSL for the Word hero. Every fragment shader outputs premultiplied colour
// (materials use premultipliedAlpha: true) so layered textures keep clean edges.
// Colours arrive as display-space values (colour management is off in the scene),
// so they match the canvas-drawn textures exactly.

// Shared snippets
const HASH = /* glsl */ `
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`;
const EASE_BACK = /* glsl */ `
  float easeOutBack(float x) {
    float c1 = 1.4;
    float c3 = c1 + 1.0;
    return 1.0 + c3 * pow(x - 1.0, 3.0) + c1 * pow(x - 1.0, 2.0);
  }
`;
const DESATURATE = /* glsl */ `
  vec3 saturateTo(vec3 c, float s) {
    float g = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(vec3(g), c, s);
  }
`;

// Plain textured quad
export const LAYER_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Backdrop: near-black stage, soft radial lift, one cool glow off centre ──
// Drawn as one full-screen triangle in clip space.
export const BACKDROP_VERT = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
export const BACKDROP_FRAG = /* glsl */ `
  uniform vec2 uRes;      // canvas size, device px
  uniform vec4 uStage;    // stage box: x, y (bottom left), width, height, device px
  uniform vec3 uBg;
  uniform vec3 uAccent;
  uniform float uCalm;    // 0 while broken, 1 once fixed
  ${HASH}
  void main() {
    vec2 p = gl_FragCoord.xy;
    float span = max(uStage.z, uStage.w);
    vec2 centre = uStage.xy + uStage.zw * 0.5;
    vec3 col = uBg;
    col += vec3(0.032) * (1.0 - smoothstep(0.0, 0.95, length(p - centre) / span));
    vec2 glow = centre + vec2(uStage.z * 0.3, uStage.w * 0.3);
    col += uAccent * (0.06 + 0.035 * uCalm) * (1.0 - smoothstep(0.0, 0.8, length(p - glow) / span));
    float vig = length(p / uRes - 0.5);
    col *= 1.0 - 0.3 * smoothstep(0.45, 0.95, vig);
    col += (hash2(p) - 0.5) / 255.0; // dithering only, to stop banding
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── Hairline grid (every fourth line stronger) with the freeze light sweep ──
export const GRID_VERT = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xy;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
export const GRID_FRAG = /* glsl */ `
  uniform float uSweep;   // world x of the light band (far away when off)
  uniform float uFade;    // radius where the grid fades out
  uniform vec3 uAccent;
  varying vec2 vWorld;
  float gridLine(vec2 p, float size) {
    vec2 q = p / size;
    vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }
  void main() {
    float minor = gridLine(vWorld, 0.5);
    float major = gridLine(vWorld, 2.0);
    float fade = 1.0 - smoothstep(uFade * 0.35, uFade, length(vWorld));
    float sweep = exp(-pow((vWorld.x - uSweep) / 0.9, 2.0));
    float a = (minor * 0.05 + major * 0.08 + (minor + major) * 0.4 * sweep) * fade;
    vec3 col = mix(vec3(1.0), uAccent, sweep * 0.6);
    gl_FragColor = vec4(col * a, a);
  }
`;

// ── Raised surfaces: frames, tiles, master template chip, document chips ────
export const LAYER_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uSat;
  uniform float uFlash;
  varying vec2 vUv;
  ${DESATURATE}
  void main() {
    vec4 c = texture2D(uMap, vUv);
    c.rgb = saturateTo(c.rgb, uSat) + vec3(uFlash) * c.a;
    gl_FragColor = c * uOpacity;
  }
`;

// ── Page content with the "style snap" ──────────────────────────────────────
// The page is cut into text-row bands. While broken, the bands tremble in steps.
// When the fix runs (uP 0 → 1) each band, top to bottom, slides the broken row
// out, slides the fixed row in from the other side with one small overshoot and
// flashes as it locks to the margin. The file name row cross-fades instead.
export const CONTENT_FRAG = /* glsl */ `
  uniform sampler2D uBroken;
  uniform sampler2D uFixed;
  uniform float uP;        // fix progress 0 → 1
  uniform float uTime;     // story time (for the stepped tremble)
  uniform float uChaos;    // tremble amount
  uniform float uOpacity;
  uniform float uSat;
  uniform float uSeed;
  uniform float uHeader;   // uv.y above which is the file name row
  varying vec2 vUv;
  ${HASH}
  ${EASE_BACK}
  ${DESATURATE}
  void main() {
    const float BANDS = 26.0;
    float header = step(uHeader, vUv.y);
    float band = floor((1.0 - vUv.y) * BANDS);
    float dir = hash(band * 1.7 + uSeed * 13.0) < 0.5 ? -1.0 : 1.0;
    float delay = band / BANDS * 0.45 + hash(band * 3.1 + uSeed * 7.0) * 0.1;
    float q = clamp((uP - delay) / 0.4, 0.0, 1.0);
    q = mix(q, clamp((uP - 0.15) / 0.5, 0.0, 1.0), header);

    float body = 1.0 - header;
    float jitter = (hash(band + floor(uTime * 10.0) * 7.0) - 0.5) * 0.012 * uChaos * body;
    float slide = 0.2 * body;
    vec2 ub = vec2(vUv.x + jitter + dir * slide * q * q, vUv.y);
    vec2 uf = vec2(vUv.x - dir * slide * (1.0 - easeOutBack(q)), vUv.y);

    vec4 broken = texture2D(uBroken, ub);
    vec4 fixedRow = texture2D(uFixed, uf);
    vec4 c = mix(broken, fixedRow, smoothstep(0.25, 0.55, q));

    float flash = exp(-pow((q - 0.55) * 7.0, 2.0)) * body * step(0.001, uP) * step(uP, 0.999);
    c.rgb = saturateTo(c.rgb, uSat) + vec3(0.55 * flash) * c.a;
    gl_FragColor = c * uOpacity;
  }
`;

// ── Soft contact shadow under pages and tiles ───────────────────────────────
export const SHADOW_FRAG = /* glsl */ `
  uniform vec2 uPlane;    // quad size, world units
  uniform vec2 uHalf;     // half size of the casting box
  uniform float uRadius;
  uniform float uBlur;
  uniform float uOpacity;
  varying vec2 vUv;
  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * uPlane;
    float a = (1.0 - smoothstep(-uBlur, uBlur, sdRoundBox(p, uHalf, uRadius))) * 0.5 * uOpacity;
    gl_FragColor = vec4(0.0, 0.0, 0.0, a);
  }
`;

// ── Links from the master template, with data pulses ────────────────────────
export const LINK_FRAG = /* glsl */ `
  uniform float uDraw;    // 0 → 1 as the link draws out
  uniform float uPulse;   // pulses on once drawn
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uAccent;
  varying vec2 vUv;
  void main() {
    float across = 1.0 - abs(vUv.y * 2.0 - 1.0);
    float drawn = step(vUv.x, uDraw);
    float head = exp(-pow((vUv.x - uDraw) * 16.0, 2.0)) * step(0.001, uDraw) * step(uDraw, 0.999);
    float pulse = 0.0;
    for (int k = 0; k < 2; k++) {
      float x = fract(uTime * 0.7 + float(k) * 0.5);
      pulse += exp(-pow((vUv.x - x) * 12.0, 2.0));
    }
    pulse *= uPulse * drawn;
    float a = (0.4 * drawn + 1.2 * head + 0.9 * pulse) * smoothstep(0.0, 0.7, across) * uOpacity;
    vec3 col = mix(uAccent, vec3(1.0), clamp(head * 0.6 + pulse * 0.45, 0.0, 1.0));
    gl_FragColor = vec4(col * a, a);
  }
`;

// ── Error chips: one instanced draw ─────────────────────────────────────────
// Each chip snaps in at its birth time, trembles in steps until the freeze, and
// leaves by CRT-off when the tour starts.
export const CHIP_VERT = /* glsl */ `
  attribute vec3 aPos;
  attribute vec2 aSize;
  attribute vec4 aRect;
  attribute float aBirth;
  attribute float aSeed;
  uniform float uTime;
  uniform float uFreeze;
  uniform float uOut;
  varying vec2 vUv;
  varying float vFlash;
  ${HASH}
  ${EASE_BACK}
  void main() {
    float age = uTime - aBirth;
    float s = age < 0.0 ? 0.0 : easeOutBack(clamp(age / 0.28, 0.0, 1.0));
    float u = clamp((uTime - (uOut + aSeed * 0.18)) / 0.22, 0.0, 1.0);
    float sy = 1.0 - pow(clamp(u / 0.55, 0.0, 1.0), 3.0) * 0.985;
    float sx = 1.0 - pow(clamp((u - 0.45) / 0.55, 0.0, 1.0), 3.0);
    float tq = floor(min(uTime, uFreeze) * 12.0);
    vec2 jitter = (vec2(hash(tq + aSeed * 91.0), hash(tq * 1.7 + aSeed * 37.0)) - 0.5) * 0.035;
    vec3 p = aPos + vec3(position.xy * aSize * s * vec2(sx, sy) + jitter, 0.0);
    vUv = aRect.xy + uv * aRect.zw;
    vFlash = sin(3.14159 * u);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
export const CHIP_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uSat;
  varying vec2 vUv;
  varying float vFlash;
  ${DESATURATE}
  void main() {
    vec4 c = texture2D(uMap, vUv);
    c.rgb = saturateTo(c.rgb, uSat) + vec3(vFlash) * c.a;
    gl_FragColor = c;
  }
`;

// ── Point flash (end of the fold) ───────────────────────────────────────────
export const FLASH_FRAG = /* glsl */ `
  uniform float uIntensity;
  uniform vec3 uAccent;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = exp(-d * d * 7.0) * uIntensity;
    gl_FragColor = vec4(mix(uAccent, vec3(1.0), 0.6) * a, a);
  }
`;
