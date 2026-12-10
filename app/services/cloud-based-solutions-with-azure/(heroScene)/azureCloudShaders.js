// app/services/cloud-based-solutions-with-azure/(heroScene)/azureCloudShaders.js
// GLSL for the Azure cloud hero. The signature effect lives here: a pulse of
// light that ripples across the dot map from the Azure region (map dots), and
// the same ring that wipes each card from its broken to its fixed screen.
// Every content shader fades out at the edges of the stage's band (uBand) so
// the 3D never runs over the copy on stacked layouts.

// Band mask shared by every content material. uBand = (x0, y0, x1, y1) in
// device px with the origin bottom-left, like gl_FragCoord.
const BAND = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    return smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * smoothstep(uBand.z, uBand.z - uFeather, p.x)
      * smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * smoothstep(uBand.w, uBand.w - uFeather, p.y);
  }
`;

// Tiny ordered noise to stop gradient banding
const DITHER = /* glsl */ `
  float dither(vec2 p) {
    return (fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  }
`;

// ── Backdrop: full-screen triangle, drawn first ─────────────────────────────
export const backdropVert = /* glsl */ `
  void main() {
    // position holds clip-space corners of one big triangle
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
export const backdropFrag = /* glsl */ `
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  uniform vec4 uStage; // stage centre x, y and size w, h in device px
  ${DITHER}
  void main() {
    vec2 p = gl_FragCoord.xy;
    vec2 q = (p - uStage.xy) / max(uStage.z, uStage.w);
    // Soft radial lift behind the stage
    float lift = smoothstep(0.85, 0.0, length(q * vec2(0.9, 1.2)));
    vec3 col = mix(uBg, uMid, lift * 0.75);
    // One cool glow, off centre (up and to the right of the stage)
    float glow = smoothstep(0.6, 0.0, length(q - vec2(0.22, 0.26)));
    col += uGlow * glow * 0.07;
    gl_FragColor = vec4(col + dither(p), 1.0);
  }
`;

// ── Ground grid: hairlines, every fourth line stronger, fading out ─────────
export const gridVert = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
export const gridFrag = /* glsl */ `
  uniform vec3 uLine;
  uniform vec3 uCentre;
  uniform float uSpacing;
  varying vec3 vWorld;
  float gridLine(vec2 p, float spacing) {
    vec2 g = p / spacing;
    vec2 d = abs(fract(g - 0.5) - 0.5) / fwidth(g);
    return 1.0 - min(min(d.x, d.y), 1.0);
  }
  void main() {
    vec2 p = vWorld.xz;
    float minor = gridLine(p, uSpacing);
    float major = gridLine(p, uSpacing * 4.0);
    float fade = smoothstep(16.0, 4.0, distance(p, uCentre.xz));
    float a = max(minor * 0.045, major * 0.09) * fade;
    gl_FragColor = vec4(uLine * a, a);
  }
`;

// ── Map dots: one instanced draw, the ripple lights them as it passes ──────
export const dotsVert = /* glsl */ `
  attribute vec2 aPos;   // dot centre on the ground (x, z)
  attribute float aDist; // distance from the Azure region
  attribute float aRand;
  uniform float uSize;
  varying vec2 vUv;
  varying float vDist;
  varying float vRand;
  void main() {
    vUv = uv;
    vDist = aDist;
    vRand = aRand;
    vec3 p = vec3(aPos.x + position.x * uSize, 0.0, aPos.y - position.y * uSize);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;
export const dotsFrag = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uLit;
  uniform float uRadius; // light front
  uniform float uLitA;   // fades the lit dots out at the fold
  uniform float uRing2;  // payoff ripple front
  uniform float uRing2A;
  uniform float uDim;
  ${BAND}
  varying vec2 vUv;
  varying float vDist;
  varying float vRand;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float disc = smoothstep(1.0, 0.7, r);
    // Behind the front: lit. On the front: a bright band.
    float lit = step(vDist, uRadius) * uLitA;
    float front = exp(-pow((vDist - uRadius) * 9.0, 2.0)) * step(0.02, uRadius) * uLitA;
    float ring2 = exp(-pow((vDist - uRing2) * 8.0, 2.0)) * uRing2A;
    vec3 col = mix(uBase, uLit, lit);
    float a = mix(0.2 + vRand * 0.08, 0.72, lit);
    col = mix(col, vec3(1.0), clamp(front + ring2, 0.0, 1.0) * 0.8);
    a = max(a, clamp(front + ring2, 0.0, 1.0));
    a *= disc * uDim * bandMask();
    gl_FragColor = vec4(col * a, a);
  }
`;

// ── City pins: a disc with a soft pulsing ring ──────────────────────────────
export const pinVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const pinFrag = /* glsl */ `
  uniform vec3 uBroken; // red, only while broken
  uniform vec3 uFixed;
  uniform float uFix;
  uniform float uGrey;
  uniform float uAlpha;
  uniform float uPulse;
  ${BAND}
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    vec3 col = mix(uBroken, uFixed, uFix);
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(l), uGrey);
    float core = smoothstep(0.32, 0.26, r);
    float ring = smoothstep(0.08, 0.0, abs(r - mix(0.3, 0.95, uPulse))) * (1.0 - uPulse) * 0.7;
    float a = max(core, ring) * uAlpha * bandMask();
    gl_FragColor = vec4(col * a, a);
  }
`;

// ── Links along the ground: dashed and broken red, or a drawn accent line ──
export const linkVert = /* glsl */ `
  attribute float aU; // 0 at Sydney, 1 at the city
  varying float vU;
  void main() {
    vU = aU;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const linkFrag = /* glsl */ `
  uniform vec3 uBroken;
  uniform vec3 uFixed;
  uniform float uBrokenA; // dashed red line strength
  uniform float uDraw;    // how far the fixed line has drawn
  uniform float uAlpha;
  uniform float uPulse;   // payoff pulse position (−1 = none)
  uniform float uGrey;
  uniform float uTime;
  uniform float uLen;
  ${BAND}
  varying float vU;
  void main() {
    // Broken: dashes with a gap in the middle, flickering in steps
    float dash = step(fract(vU * uLen * 2.2), 0.55);
    float gap = 1.0 - smoothstep(0.03, 0.0, abs(vU - 0.5) - 0.08);
    float flicker = 0.55 + 0.45 * step(0.35, fract(sin(floor(uTime * 9.0) * 91.7) * 437.5));
    float brokenA = dash * gap * flicker * uBrokenA * 0.85;
    vec3 red = mix(uBroken, vec3(dot(uBroken, vec3(0.299, 0.587, 0.114))), uGrey);
    // Fixed: solid line drawn from Sydney outwards, with a bright head
    float drawn = step(vU, uDraw);
    float head = exp(-pow((vU - uDraw) * 18.0, 2.0)) * step(uDraw, 0.999);
    float fixedA = (drawn * 0.75 + head) * step(0.001, uDraw);
    float pulse = uPulse < 0.0 ? 0.0 : exp(-pow((vU - uPulse) * 14.0, 2.0));
    vec3 col = mix(red, uFixed, step(brokenA, fixedA));
    col = mix(col, vec3(1.0), clamp(head + pulse, 0.0, 1.0) * 0.7);
    float a = clamp(max(brokenA, fixedA) + pulse, 0.0, 1.0) * uAlpha * bandMask();
    gl_FragColor = vec4(col * a, a);
  }
`;

// ── Leaders: thin lines from each pin up to its card (vertex colours) ──────
export const leaderVert = /* glsl */ `
  attribute vec4 aColor; // premultiplied colour and alpha
  varying vec4 vColor;
  void main() {
    vColor = aColor;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`;
export const leaderFrag = /* glsl */ `
  ${BAND}
  varying vec4 vColor;
  void main() {
    gl_FragColor = vColor * bandMask();
  }
`;

// ── Cards: the ripple ring wipes the broken screen into the fixed one ──────
export const cardVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const cardFrag = /* glsl */ `
  uniform sampler2D tBroken;
  uniform sampler2D tFixed;
  uniform sampler2D tLive;
  uniform vec3 uRing;    // colour of the wipe's leading edge
  uniform vec2 uAspect;  // card texture size, to keep the ring circular
  uniform vec2 uOrigin;  // where the ring enters (uv)
  uniform float uWipe;   // 0 = broken, 1 = fixed
  uniform float uLive;   // fixed → live payoff state
  uniform float uGrey;   // colour drained at the freeze (broken screen only)
  uniform float uAlpha;
  uniform float uFlash;
  ${BAND}
  varying vec2 vUv;
  void main() {
    vec4 broken = texture2D(tBroken, vUv);
    float l = dot(broken.rgb, vec3(0.299, 0.587, 0.114));
    broken.rgb = mix(broken.rgb, vec3(l), uGrey);
    vec4 fixedC = mix(texture2D(tFixed, vUv), texture2D(tLive, vUv), uLive);
    // Distance from where the ring enters, in card-space units
    float d = length((vUv - uOrigin) * uAspect);
    float maxD = length(uAspect) * 1.05;
    float front = uWipe * maxD;
    float m = smoothstep(front + 0.015, front - 0.015, d) * step(0.001, uWipe);
    vec4 col = mix(broken, fixedC, m);
    // Bright ring on the leading edge while the wipe is running
    float ring = exp(-pow((d - front) * 22.0, 2.0)) * step(0.001, uWipe) * step(uWipe, 0.999);
    col.rgb += uRing * ring * col.a * 0.9;
    col.rgb += vec3(uFlash * 0.35) * col.a;
    gl_FragColor = col * uAlpha * bandMask();
  }
`;

// ── Tiles ───────────────────────────────────────────────────────────────────
export const tileFrag = /* glsl */ `
  uniform sampler2D tMap;
  uniform float uAlpha;
  uniform float uFlash;
  ${BAND}
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(tMap, vUv);
    c.rgb += vec3(uFlash * 0.4) * c.a;
    gl_FragColor = c * uAlpha * bandMask();
  }
`;

// ── Chips: instanced from one atlas ─────────────────────────────────────────
export const chipVert = /* glsl */ `
  attribute vec4 aRect;  // u0, v0, u1, v1 in the atlas
  attribute float aAlpha;
  attribute float aGrey;
  attribute float aFlash;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vGrey;
  varying float vFlash;
  void main() {
    vUv = mix(aRect.xy, aRect.zw, uv);
    vAlpha = aAlpha;
    vGrey = aGrey;
    vFlash = aFlash;
    gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;
export const chipFrag = /* glsl */ `
  uniform sampler2D tAtlas;
  ${BAND}
  varying vec2 vUv;
  varying float vAlpha;
  varying float vGrey;
  varying float vFlash;
  void main() {
    vec4 c = texture2D(tAtlas, vUv);
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, vec3(l), vGrey * 0.85);
    c.rgb += vec3(vFlash * 0.5) * c.a;
    gl_FragColor = c * vAlpha * bandMask();
  }
`;
