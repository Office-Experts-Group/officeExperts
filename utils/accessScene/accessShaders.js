// /utils/accessScene/accessShaders.js
// GLSL for the Access hero: backdrop, hairline grid, textured panels, soft
// contact shadows, the lift shaft, the glowing table slabs, the secure links
// and the fold-away flash.
//
// Colours are display-space (colour management is off), textures are
// premultiplied and every material blends with premultiplied alpha.
// BAND fades 3D content out at the edges of the stage's band (stacked
// layouts) using gl_FragCoord, so there is never a hard scissor line.

const BAND = /* glsl */ `
  uniform vec4 uBand;     // x0, y0, x1, y1 in device px (gl_FragCoord space)
  uniform float uFeather; // edge fade in device px
  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    return smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * smoothstep(uBand.z, uBand.z - uFeather, p.x)
      * smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * smoothstep(uBand.w, uBand.w - uFeather, p.y);
  }
`;

const SD_ROUND = /* glsl */ `
  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
`;

// ── Backdrop: near-black stage, soft radial lift, one cool glow ─────────────
export const backdropVert = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const backdropFrag = /* glsl */ `
  uniform vec3 uBg;
  uniform vec3 uLift;
  uniform vec3 uGlow;
  uniform vec2 uCentre;  // stage centre, device px
  uniform float uRadius; // stage radius, device px
  // Tiny dither so the gradients never band
  float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 p = gl_FragCoord.xy;
    float r = length((p - uCentre) / uRadius);
    vec3 c = mix(uBg, uLift, 0.55 * exp(-r * r * 0.9));
    vec2 g = (p - (uCentre + vec2(0.35, 0.55) * uRadius)) / (uRadius * 1.1);
    c += uGlow * 0.07 * exp(-dot(g, g) * 1.4);
    c += (noise(p) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

// ── Hairline grid: every fourth line stronger; moves only with the camera ──
export const gridVert = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const gridFrag = /* glsl */ `
  uniform float uOpacity;
  uniform vec2 uCentre;
  varying vec2 vWorld;
  float line(vec2 p, float spacing) {
    vec2 q = p / spacing;
    vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }
  void main() {
    float minor = line(vWorld, 0.5);
    float major = line(vWorld, 2.0);
    float fade = exp(-length(vWorld - uCentre) * 0.075);
    float a = (minor * 0.045 + major * 0.075) * fade * uOpacity;
    gl_FragColor = vec4(vec3(a), a);
  }
`;

// ── Textured panel: cards, tiles, chips, gate ───────────────────────────────
export const panelVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const panelFrag = /* glsl */ `
  uniform sampler2D map;
  uniform float uOpacity;
  uniform float uGrey;  // freeze: colour drains to grey
  uniform float uFlash; // brighten on landing, roll call and CRT-off
  varying vec2 vUv;
  ${BAND}
  void main() {
    vec4 c = texture2D(map, vUv);
    float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
    c.rgb = mix(c.rgb, vec3(l) * 0.92, uGrey);
    c.rgb += uFlash * c.a * 0.6;
    gl_FragColor = c * uOpacity * bandMask();
  }
`;

// ── Soft contact shadow under a panel ───────────────────────────────────────
export const shadowVert = /* glsl */ `
  varying vec2 vLocal;
  void main() {
    vLocal = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const shadowFrag = /* glsl */ `
  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uBlur;
  uniform float uOpacity;
  varying vec2 vLocal;
  ${BAND}
  ${SD_ROUND}
  void main() {
    float d = sdRound(vLocal, uSize * 0.5, uRadius);
    float a = 1.0 - smoothstep(-uBlur * 0.35, uBlur, d);
    gl_FragColor = vec4(0.0, 0.0, 0.0, a * 0.5 * uOpacity * bandMask());
  }
`;

// ── Lift shaft: a soft column of light with bands rising through it ────────
export const shaftVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const shaftFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOn;
  uniform float uTime;
  varying vec2 vUv;
  ${BAND}
  void main() {
    float x = (vUv.x - 0.5) * 2.0;
    float core = exp(-x * x * 9.0);
    float halo = exp(-x * x * 2.2) * 0.35;
    float ends = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    float bands = 0.65 + 0.35 * smoothstep(0.55, 1.0, fract(vUv.y * 5.0 - uTime * 1.6));
    float a = (core * bands + halo) * ends * uOn * 0.55 * bandMask();
    gl_FragColor = vec4(uColor * a, a);
  }
`;

// ── Slabs (instanced): glowing table rows riding the lift ───────────────────
export const slabVert = /* glsl */ `
  attribute vec2 aSize;
  attribute float aAlpha;
  varying vec2 vLocal;
  varying vec2 vSize;
  varying float vAlpha;
  const float PAD = 0.18;
  void main() {
    vSize = aSize;
    vAlpha = aAlpha;
    vec2 local = position.xy * (aSize + PAD * 2.0);
    vLocal = local;
    vec4 p = instanceMatrix * vec4(local, 0.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * p;
  }
`;

export const slabFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uFold;
  varying vec2 vLocal;
  varying vec2 vSize;
  varying float vAlpha;
  ${BAND}
  ${SD_ROUND}
  void main() {
    float r = min(vSize.y * 0.5, 0.08);
    float d = sdRound(vLocal, vSize * 0.5, r);
    float body = 1.0 - smoothstep(-0.006, 0.006, d);
    float glow = exp(-max(d, 0.0) * 22.0) * 0.55;
    float hi = smoothstep(0.0, -0.02, d) * smoothstep(-0.05, 0.0, vLocal.y - vSize.y * 0.18);
    vec3 c = uColor * (body * 0.85 + glow) + vec3(1.0) * hi * body * 0.25;
    float a = (body * 0.9 + glow) * vAlpha * uFold * bandMask();
    gl_FragColor = vec4(c * vAlpha * uFold * bandMask(), a);
  }
`;

// ── Secure link: a hairline that draws on, with pulses travelling up ───────
export const linkVert = shaftVert;

export const linkFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uDraw;
  uniform float uFlow;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  ${BAND}
  void main() {
    float x = (vUv.x - 0.5) * 2.0;
    float lineA = exp(-x * x * 160.0);
    float drawn = step(vUv.y, uDraw);
    float head = exp(-pow((vUv.y - uDraw) * 14.0, 2.0)) * (1.0 - uFlow) * step(0.001, uDraw);
    float pulse = exp(-pow((fract(uTime * 0.7 + uPhase) - vUv.y) * 9.0, 2.0)) * uFlow;
    float glow = exp(-x * x * 18.0) * (pulse + head) * 0.8;
    float a = (lineA * (0.55 * drawn + pulse + head) + glow) * uOpacity * bandMask();
    gl_FragColor = vec4(uColor * a, a);
  }
`;

// ── Flash: a bright point at the fold-away and the snap-in ──────────────────
export const flashFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOn;
  varying vec2 vUv;
  ${BAND}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = dot(p, p);
    float a = (exp(-d * 60.0) + exp(-d * 9.0) * 0.35) * uOn * bandMask();
    vec3 c = mix(uColor, vec3(1.0), exp(-d * 120.0));
    gl_FragColor = vec4(c * a, a);
  }
`;
