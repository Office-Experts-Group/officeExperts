// app/services/(heroScene)/servicesShaders.js
// GLSL for the services hub hero. Every content shader shares the band mask
// (keeps the 3D inside the stage's band with soft edges) and the freeze
// greyscale. Colours arrive as uniforms read from the hero's CSS tokens.

// Band mask and greyscale, prepended to every content fragment shader.
// uBand is (left, bottom, right, top) in device px, origin bottom-left.
const COMMON = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  uniform float uGrey;

  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    float x = smoothstep(uBand.x, uBand.x + uFeather, p.x)
            * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x));
    float y = smoothstep(uBand.y, uBand.y + uFeather, p.y)
            * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
    return x * y;
  }

  vec3 drain(vec3 c) {
    return mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), uGrey);
  }
`;

// ── Backdrop: full-screen quad behind everything ────────────────────────────
export const backdropVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

// Dark stage, a soft lift behind the stage and one cool glow off centre.
// Tiny dithering stops banding; nothing else.
export const backdropFrag = /* glsl */ `
  uniform vec2 uRes;
  uniform vec2 uLift;   // stage centre, device px
  uniform vec2 uGlow;   // glow centre, device px
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlowCol;
  varying vec2 vUv;

  float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec2 p = gl_FragCoord.xy;
    float scale = min(uRes.x, uRes.y);
    float lift = 1.0 - smoothstep(0.0, 0.85 * scale, distance(p, uLift));
    float glow = 1.0 - smoothstep(0.0, 0.6 * scale, distance(p, uGlow));
    vec3 c = mix(uBg, uMid, lift * 0.75);
    c = mix(c, uGlowCol, glow * glow * 0.07);
    c += (rand(p) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

// ── Blueprint grid: a large plane far behind the stack ──────────────────────
// Fine lines every unit, stronger lines every fifth, small crosses where the
// strong lines meet (a drafting-sheet variant of the house grid).
export const gridVert = /* glsl */ `
  varying vec2 vWorld;
  varying float vDist;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    vec4 v = viewMatrix * w;
    vDist = -v.z;
    gl_Position = projectionMatrix * v;
  }
`;

export const gridFrag = /* glsl */ `
  uniform vec3 uLine;
  uniform float uNear;
  uniform float uFar;
  varying vec2 vWorld;
  varying float vDist;

  float lines(vec2 p, float width) {
    vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
    return 1.0 - min(min(g.x, g.y) / width, 1.0);
  }

  void main() {
    float minor = lines(vWorld, 1.0);
    float major = lines(vWorld / 5.0, 1.2);
    vec2 m = abs(fract(vWorld / 5.0 - 0.5) - 0.5) * 5.0;
    float crossMark = step(max(m.x, m.y), 0.35) * lines(vWorld * 4.0, 1.4);
    float a = minor * 0.035 + major * 0.09 + crossMark * 0.16;
    a *= 1.0 - smoothstep(uNear, uFar, vDist);
    gl_FragColor = vec4(uLine * a, a);
  }
`;

// ── Shared vertex shader for flat quads (frames, cards, the counter) ────────
export const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Layer frame: a deep blueprint panel drawn as a signed distance field ────
// Resolution independent, so it can morph from a layer into a payoff strip.
export const frameFrag = /* glsl */ `
  ${COMMON}
  uniform vec2 uSize;     // world units
  uniform float uRadius;
  uniform float uAlpha;
  uniform vec3 uTop;      // gradient top
  uniform vec3 uBottom;   // gradient bottom
  uniform vec3 uHair;     // drafting lines
  varying vec2 vUv;

  float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdBox(p, uSize * 0.5, uRadius);
    float aa = fwidth(d);
    float inside = 1.0 - smoothstep(-aa, aa, d);
    // 1 px light border and a brighter top highlight
    float edge = 1.0 - smoothstep(0.0, aa * 1.5, abs(d + aa));
    float top = edge * smoothstep(0.0, uSize.y * 0.5, p.y);
    // Faint drafting grid inside the panel, every quarter unit
    vec2 g = abs(fract(p * 4.0 - 0.5) - 0.5) / fwidth(p * 4.0);
    float grid = 1.0 - min(min(g.x, g.y), 1.0);

    vec3 c = mix(uBottom, uTop, vUv.y);
    c = mix(c, uHair, grid * 0.05);
    c = mix(c, vec3(1.0), edge * 0.12 + top * 0.12);
    float a = inside * uAlpha * bandMask();
    gl_FragColor = vec4(drain(c) * a, a);
  }
`;

// ── Textured quad (cards and the counter), premultiplied alpha ──────────────
export const textureFrag = /* glsl */ `
  ${COMMON}
  uniform sampler2D uMap;
  uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    vec4 t = texture2D(uMap, vUv);
    float a = uAlpha * bandMask();
    gl_FragColor = vec4(drain(t.rgb) * a, t.a * a);
  }
`;

// ── Instanced sprites from the atlas: sockets, tiles, tokens, chips ─────────
export const spriteVert = /* glsl */ `
  attribute vec3 iPos;
  attribute vec2 iSize;
  attribute vec4 iUv;
  attribute float iAlpha;
  attribute float iFlash;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vFlash;
  void main() {
    vUv = mix(iUv.xy, iUv.zw, uv);
    vAlpha = iAlpha;
    vFlash = iFlash;
    vec3 p = iPos + vec3(position.xy * iSize, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const spriteFrag = /* glsl */ `
  ${COMMON}
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vFlash;
  void main() {
    vec4 t = texture2D(uMap, vUv);
    // Landing flash brightens towards white, inside the sprite only
    vec3 c = mix(t.rgb, vec3(t.a), vFlash * 0.4);
    float a = vAlpha * bandMask();
    gl_FragColor = vec4(drain(c) * a, t.a * a);
  }
`;
