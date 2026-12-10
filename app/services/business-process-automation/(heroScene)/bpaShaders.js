// app/services/business-process-automation/(heroScene)/bpaShaders.js
// GLSL for the BPA hero. Every content shader outputs premultiplied colour
// and fades at the edges of the stage band (see BAND), so close-ups never
// run over the H1 or captions on stacked layouts.

// ── Band mask ───────────────────────────────────────────────────────────────
// uBand is x0, y0, x1, y1 in device px (gl_FragCoord space, origin bottom
// left). Edges fade over uFeather px instead of a hard scissor cut.
const BAND = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    float mx = smoothstep(uBand.x, uBand.x + uFeather, p.x) * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x));
    float my = smoothstep(uBand.y, uBand.y + uFeather, p.y) * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
    return mx * my;
  }
`;

// Plain vertex shader with a UV varying
export const basicVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Backdrop ────────────────────────────────────────────────────────────────
// Full-screen triangle pair: dark stage, a soft lift behind the stage, one
// cool glow off centre, and tiny dithering to stop banding
export const backdropVert = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
export const backdropFrag = /* glsl */ `
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  uniform vec3 uLift;   // centre x, y and radius (device px)
  uniform vec3 uGlowAt; // centre x, y and radius (device px)
  void main() {
    vec2 p = gl_FragCoord.xy;
    vec3 c = uBg;
    float lift = 1.0 - smoothstep(0.0, uLift.z, distance(p, uLift.xy));
    c = mix(c, uMid, lift * 0.8);
    float g = 1.0 - smoothstep(0.0, uGlowAt.z, distance(p, uGlowAt.xy));
    c += uGlow * g * g * 0.07;
    float n = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    c += (n - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

// ── Dot grid ────────────────────────────────────────────────────────────────
// This hero's grid variant: a world-space dot grid on a far plane, every
// fourth dot stronger, fading with distance. It moves only with the camera.
export const gridVert = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
export const gridFrag = /* glsl */ `
  uniform vec3 uDot;
  uniform vec2 uCentre;
  varying vec2 vWorld;
  void main() {
    float sp = 0.6;
    vec2 g = vWorld / sp;
    vec2 id = floor(g + 0.5);
    float d = length(g - id) * sp;
    float aa = fwidth(d) * 1.2;
    float major = step(mod(id.x, 4.0), 0.5) * step(mod(id.y, 4.0), 0.5);
    float r = mix(0.016, 0.03, major);
    float dotA = 1.0 - smoothstep(r - aa, r + aa, d);
    float fade = 1.0 - smoothstep(5.0, 17.0, distance(vWorld, uCentre));
    float a = dotA * mix(0.14, 0.3, major) * fade;
    gl_FragColor = vec4(uDot * a, a);
  }
`;

// ── Station card: the stitch-zip ─────────────────────────────────────────────
// Mixes the broken and fixed faces. The fixed face zips down from the top
// edge (where the thread enters) along a zigzag seam, like a stitch closing.
// The broken face drains to grey during the freeze.
export const cardFrag = /* glsl */ `
  uniform sampler2D tBroken;
  uniform sampler2D tFixed;
  uniform float uFix;
  uniform float uGrey;
  uniform float uAlpha;
  uniform float uFlash;
  uniform vec2 uMargin; // transparent edge as a fraction of the plane
  uniform vec3 uSeam;
  varying vec2 vUv;
  ${BAND}
  void main() {
    vec2 cuv = (vUv - uMargin) / (1.0 - 2.0 * uMargin);
    float down = 1.0 - cuv.y; // 0 at the card's top edge
    float tri = abs(fract(cuv.x * 14.0) - 0.5) * 2.0;
    float seam = uFix * 1.16 - 0.08 + (tri - 0.5) * 0.05;
    float m = 1.0 - smoothstep(seam - 0.004, seam + 0.004, down);
    vec4 b = texture2D(tBroken, vUv);
    vec4 f = texture2D(tFixed, vUv);
    float l = dot(b.rgb, vec3(0.299, 0.587, 0.114));
    b.rgb = mix(b.rgb, vec3(l), uGrey);
    vec4 c = mix(b, f, m);
    // Bright seam line on the zip edge while it moves
    float inCard = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);
    float moving = step(0.001, uFix) * step(uFix, 0.999);
    float line = (1.0 - smoothstep(0.0, 0.014, abs(down - seam))) * inCard * moving;
    c.rgb += uSeam * line * c.a;
    c.rgb += vec3(uFlash) * c.a;
    gl_FragColor = c * uAlpha * bandMask();
  }
`;

// ── Textured panel (tiles, chips, counter) ──────────────────────────────────
// uRect picks a sub-rectangle (u0, v0, u1, v1) so chips can share one atlas
export const panelFrag = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec4 uRect;
  uniform float uAlpha;
  uniform float uGlow;
  uniform float uGrey;
  uniform float uFlash;
  varying vec2 vUv;
  ${BAND}
  void main() {
    vec4 c = texture2D(tMap, mix(uRect.xy, uRect.zw, vUv));
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, vec3(l * 0.9), uGrey);
    c.rgb += (vec3(0.16) * uGlow + vec3(uFlash)) * c.a;
    gl_FragColor = c * uAlpha * bandMask();
  }
`;

// ── Thread: a running stitch that sews itself ───────────────────────────────
// A triangle strip along the thread's curve. aLen is arc length, aSide is
// -1..1 across the strip. Only the sewn part (aLen < uDrawLen) shows, as
// rounded dashes; the newest stretch is solid with a bright needle head.
export const threadVert = /* glsl */ `
  attribute float aLen;
  attribute float aSide;
  varying float vLen;
  varying float vSide;
  void main() {
    vLen = aLen;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const threadFrag = /* glsl */ `
  uniform float uDrawLen;
  uniform float uSewing;
  uniform float uMarch;
  uniform float uAlpha;
  uniform float uFlash;
  uniform vec3 uColor;
  uniform vec3 uHead;
  varying float vLen;
  varying float vSide;
  ${BAND}
  void main() {
    float d = vLen - uDrawLen;
    if (d > 0.0) discard;
    float f = fract(vLen * 3.4 - uMarch);
    float dash = smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(0.56, 0.63, f));
    float edge = 1.0 - smoothstep(0.55, 1.0, abs(vSide));
    float lead = (1.0 - smoothstep(0.1, 0.45, -d)) * uSewing;
    float a = max(dash, lead) * edge;
    vec3 col = mix(uColor, uHead, lead * 0.7);
    a *= uAlpha * bandMask();
    gl_FragColor = vec4((col + uFlash) * a, a);
  }
`;

// ── Needle glow: soft point of light at the thread's sewing head ────────────
export const glowFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying vec2 vUv;
  ${BAND}
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float a = exp(-r * r * 9.0) * 0.9 + exp(-r * r * 60.0) * 0.6;
    a *= uAlpha * bandMask();
    gl_FragColor = vec4(uColor * a, a);
  }
`;

// ── Envelope tokens (instanced) ─────────────────────────────────────────────
export const tokenVert = /* glsl */ `
  attribute float aAlpha;
  varying vec2 vUv;
  varying float vAlpha;
  void main() {
    vUv = uv;
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;
export const tokenFrag = /* glsl */ `
  uniform sampler2D tMap;
  varying vec2 vUv;
  varying float vAlpha;
  ${BAND}
  void main() {
    gl_FragColor = texture2D(tMap, vUv) * vAlpha * bandMask();
  }
`;
