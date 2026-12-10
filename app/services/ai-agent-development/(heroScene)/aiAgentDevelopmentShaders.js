// app/services/ai-agent-development/(heroScene)/aiAgentDevelopmentShaders.js
// GLSL for the AI agent development hero.
//
// - backdrop: the dark keynote stage (radial lift, one cool glow, dithering)
// - grid: hairline world-space grid with wide cells, fading with distance
// - card: every textured surface (pages, cards, chips, tiles, summary, stamp)
// - thread: the signature "thread stitch". Slanted stitches sew themselves
//   from a finding to its source, with a needle glint at the head; the thread
//   then pulls taut with one small overshoot.
//
// Content shaders share a band mask (gl_FragCoord against the stage band, with
// a soft feather) so close-ups never run over the copy on stacked layouts.

// Shared by every content fragment shader
const BAND = /* glsl */ `
  uniform vec4 uBand;     // x0, y0, x1, y1 in device px (GL origin bottom-left)
  uniform float uFeather; // edge feather in device px
  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    return smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x))
      * smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
  }
`;

// Colour drain at the freeze: mix towards luminance by uSat
const DESATURATE = /* glsl */ `
  uniform float uSat;
  vec3 desaturate(vec3 c) {
    return mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, uSat);
  }
`;

// ── Backdrop (full-screen, ignores the camera) ───────────────────────────────
export const backdropVertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const backdropFragment = /* glsl */ `
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  uniform vec3 uStage; // stage centre (device px) and radius
  uniform vec2 uGlowPos;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 p = gl_FragCoord.xy;
    // Soft lift behind the stage
    float d = length(p - uStage.xy) / uStage.z;
    vec3 col = mix(uMid, uBg, smoothstep(0.0, 1.25, d));
    // One cool glow, off centre (about 7%)
    float g = exp(-pow(length(p - uGlowPos) / (uStage.z * 0.7), 2.0));
    col = mix(col, uGlow, g * 0.07);
    // Tiny dither to stop banding
    col += (hash12(p) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── Grid ─────────────────────────────────────────────────────────────────────
export const gridVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const gridFragment = /* glsl */ `
  uniform vec3 uLine;
  uniform vec3 uCam;
  varying vec3 vWorld;

  // Antialiased grid lines; returns 0..1 coverage
  float gridLine(vec2 c, float spacing) {
    vec2 g = c / spacing;
    vec2 a = abs(fract(g - 0.5) - 0.5) / fwidth(g);
    return 1.0 - min(min(a.x, a.y), 1.0);
  }

  void main() {
    float fine = gridLine(vWorld.xy, 0.8);
    float strong = gridLine(vWorld.xy, 3.2); // every fourth line
    float fade = 1.0 - smoothstep(16.0, 40.0, distance(vWorld, uCam));
    float a = max(fine * 0.045, strong * 0.1) * fade;
    gl_FragColor = vec4(uLine * a, a);
  }
`;

// ── Card ─────────────────────────────────────────────────────────────────────
export const cardVertex = /* glsl */ `
  uniform vec4 uUvRect; // atlas offset (xy) and scale (zw)
  varying vec2 vUv;
  void main() {
    vUv = uUvRect.xy + uv * uUvRect.zw;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cardFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uFlash;  // CRT-off flash
  uniform float uBright; // brief brighten as a tile lands
  varying vec2 vUv;
  ${BAND}
  ${DESATURATE}

  void main() {
    vec4 c = texture2D(uMap, vUv); // premultiplied alpha
    c.rgb = desaturate(c.rgb);
    c.rgb = mix(c.rgb, vec3(c.a), clamp(uFlash + uBright * 0.3, 0.0, 1.0));
    gl_FragColor = c * uOpacity * bandMask();
  }
`;

// ── Thread (signature effect) ────────────────────────────────────────────────
export const threadVertex = /* glsl */ `
  attribute vec3 slack; // offset when the thread hangs loose
  attribute float u;    // 0..1 along the thread
  attribute float v;    // -1..1 across the thread
  uniform float uTaut;  // 0 loose → 1 taut (overshoots once)
  varying float vU;
  varying float vV;
  void main() {
    vU = u;
    vV = v;
    vec3 p = position + slack * (1.0 - uTaut);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const threadFragment = /* glsl */ `
  uniform float uProg;    // how much has been sewn, 0..1
  uniform float uLen;     // world length, so stitches keep a constant size
  uniform float uOpacity;
  uniform vec3 uCore;
  uniform vec3 uEdge;
  varying float vU;
  varying float vV;
  ${BAND}
  ${DESATURATE}

  void main() {
    // Slanted stitches: the dash phase shifts across the width
    float phase = vU * uLen / 0.085 + vV * 0.22;
    float stitch = step(fract(phase), 0.58);
    float sewn = step(vU, uProg);
    // Needle glint travelling at the head while sewing
    float head = (1.0 - smoothstep(0.0, 0.035, abs(vU - uProg))) * step(uProg, 0.995) * step(0.001, uProg);
    float across = 1.0 - smoothstep(0.6, 1.0, abs(vV));
    vec3 col = mix(uEdge, uCore, 1.0 - smoothstep(0.15, 0.8, abs(vV)));
    col = desaturate(col) + head * 0.7;
    float a = across * max(stitch * sewn, head) * uOpacity * bandMask();
    gl_FragColor = vec4(col * a, a);
  }
`;
