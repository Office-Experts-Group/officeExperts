// utils/heroScene/heroShaders.js
// GLSL for the hero. Written for three.js ShaderMaterial (WebGL2), so
// texture2D / gl_FragColor are mapped for us. Colours are handled in display
// (sRGB) space throughout, like the canvas textures they mix with.

// Shared vertex shader for flat quads: passes the uv through
export const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Backdrop: near-black stage, radial lift, one cool glow off centre,
// a red wash while things are broken and an accent glow once they are fixed.
export const backdropVert = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const backdropFrag = /* glsl */ `
  uniform vec2 uRes;
  uniform vec2 uFocus;
  uniform vec3 uBg0;
  uniform vec3 uBg1;
  uniform vec3 uCool;
  uniform vec3 uRed;
  uniform vec3 uAccent;
  uniform float uProblem;
  uniform float uCalm;
  uniform float uSeed;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec2 p = gl_FragCoord.xy;
    float big = max(uRes.x, uRes.y);
    float small = min(uRes.x, uRes.y);
    float lift = 1.0 - smoothstep(0.0, 0.9, length(p - vec2(uFocus.x, uRes.y * 0.8)) / big);
    vec3 col = mix(uBg0, uBg1, lift);
    float cool = exp(-2.4 * pow(length(p - uRes * vec2(0.84, 0.94)) / (small * 0.95), 2.0));
    col += uCool * cool * 0.085;
    float focus = exp(-1.7 * pow(length(p - uFocus) / (small * 0.62), 2.0));
    col += uRed * focus * 0.12 * uProblem;
    col += uAccent * focus * 0.095 * uCalm;
    // Dither under 1/255 so the gradients never band (not visible grain)
    col += (hash(p + uSeed) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── Hairline grid on a plane behind the stage (48 px feel: thin lines, every
// 4th stronger). A light band can sweep across and light the lines it passes.
export const gridVert = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const gridFrag = /* glsl */ `
  uniform float uModule;
  uniform float uSweepX;
  uniform float uSweepOn;
  uniform float uAlpha;
  uniform vec2 uCentre;
  uniform vec2 uReach;
  uniform vec3 uAccent;
  varying vec2 vPos;

  float lines(vec2 g) {
    vec2 w = fwidth(g);
    vec2 l = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-4));
    return 1.0 - min(min(l.x, l.y), 1.0);
  }

  void main() {
    vec2 g = vPos / uModule;
    float minor = lines(g);
    float major = lines(g / 4.0);
    float a = max(minor * 0.04, major * 0.075);
    float band = exp(-pow((vPos.x - uSweepX) / 1.1, 2.0)) * uSweepOn;
    float fade = 1.0 - smoothstep(0.55, 1.0, length((vPos - uCentre) / uReach));
    vec3 col = mix(vec3(1.0), uAccent, band * 0.75);
    gl_FragColor = vec4(col, a * (1.0 + band * 5.0) * fade * uAlpha);
  }
`;

// ── A problem card. Two textures: broken and fixed. A soft diagonal light
// front crosses the card and only the pixels it has passed turn "fixed".
// The broken layer can glitch (shifted slices, RGB split) and the whole card
// can drain to grey while time is frozen.
export const cardFrag = /* glsl */ `
  uniform sampler2D uBad;
  uniform sampler2D uGood;
  uniform float uReveal;
  uniform float uGlitch;
  uniform float uFreeze;
  uniform float uFlash;
  uniform float uAlpha;
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float h1(float n) { return fract(sin(n * 91.7) * 43758.5453); }

  void main() {
    float band = floor(vUv.y * 22.0);
    float tick = floor(uTime * 20.0);
    float n = h1(band * 7.1 + tick * 3.3);
    float shift = (n - 0.5) * 0.09 * uGlitch * step(0.72, n);
    vec2 gu = vec2(vUv.x + shift, vUv.y);
    float split = 0.008 * uGlitch;
    vec4 bad = texture2D(uBad, gu);
    bad.r = texture2D(uBad, gu + vec2(split, 0.0)).r;
    bad.b = texture2D(uBad, gu - vec2(split, 0.0)).b;
    bad.rgb *= 1.0 - 0.4 * uGlitch * step(0.9, h1(band + tick * 1.7));

    vec4 good = texture2D(uGood, vUv);
    float d = vUv.x * 0.78 + (1.0 - vUv.y) * 0.22;
    float front = mix(-0.12, 1.12, uReveal);
    float lit = smoothstep(front + 0.05, front - 0.05, d);
    vec4 col = mix(bad, good, lit);

    // Glint on the front: accent tinted, white part kept under 20 %
    float glint = exp(-pow((d - front) / 0.045, 2.0)) * step(0.001, uReveal) * step(uReveal, 0.999);
    col.rgb += (uAccent * 0.4 + 0.14) * glint * col.a;

    float grey = dot(col.rgb, vec3(0.299, 0.587, 0.114));
    col.rgb = mix(col.rgb, vec3(grey) * 0.8, uFreeze);
    col.rgb += uFlash * 0.7 * col.a;
    gl_FragColor = vec4(col.rgb, col.a * uAlpha);
  }
`;

// ── Any flat UI texture (tiles, toasts, badges, labels, chip, envelopes)
export const uiFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uAlpha;
  uniform float uFlash;
  uniform float uFreeze;
  varying vec2 vUv;

  void main() {
    vec4 c = texture2D(uMap, vUv);
    float grey = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, vec3(grey) * 0.8, uFreeze);
    c.rgb += uFlash * 0.7 * c.a;
    gl_FragColor = vec4(c.rgb, c.a * uAlpha);
  }
`;

// ── Soft rounded box: glows (additive) and contact shadows (SHADOW defined)
export const softFrag = /* glsl */ `
  uniform vec2 uHalf;
  uniform vec2 uPlane;
  uniform float uRadius;
  uniform float uBlur;
  uniform float uAlpha;
  uniform vec3 uColor;
  varying vec2 vUv;

  float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uPlane;
    float d = sdBox(p, uHalf, uRadius);
    float edge = smoothstep(0.5, 0.4, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
    #ifdef SHADOW
      float a = (1.0 - smoothstep(-uBlur, uBlur, d)) * edge * uAlpha;
      gl_FragColor = vec4(uColor, a);
    #else
      float a = exp(-max(d, 0.0) / uBlur) * edge * uAlpha;
      gl_FragColor = vec4(uColor * a, 1.0);
    #endif
  }
`;

// ── The connected platform: a procedural orb with a swirling core, a dashed
// ring, counter-rotating arcs, tick marks and a pulse ring when it connects.
export const hubFrag = /* glsl */ `
  uniform float uTime;
  uniform float uAlpha;
  uniform float uPulse;
  uniform float uFlash;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    vec3 col = vec3(0.0);

    float swirl = fbm(vec2(cos(a) * 1.4 + r * 3.0 + uTime * 0.25, sin(a) * 1.4 + r * 4.0 - uTime * 0.7));
    float core = smoothstep(0.46, 0.0, r);
    col += uAccent * core * (0.3 + 1.0 * swirl);
    col += vec3(1.0) * smoothstep(0.17, 0.0, r) * 0.55;
    col += uAccent * exp(-pow((r - 0.47) / 0.012, 2.0)) * 0.9;

    float dash = step(0.45, fract(a / 6.28318 * 48.0 + uTime * 0.12));
    col += mix(vec3(0.8), uAccent, 0.5) * exp(-pow((r - 0.6) / 0.01, 2.0)) * dash * 0.55;

    float arcs = smoothstep(0.55, 0.65, sin(a * 3.0 - uTime * 0.7) * 0.5 + 0.5);
    col += uAccent * exp(-pow((r - 0.74) / 0.009, 2.0)) * arcs * 0.85;

    float ticks = step(0.9, fract(a / 6.28318 * 72.0)) * step(0.855, r) * step(r, 0.905);
    col += vec3(1.0) * ticks * 0.22;
    col += vec3(1.0) * exp(-pow((r - 0.965) / 0.005, 2.0)) * 0.16;

    float pr = mix(0.3, 1.0, uPulse);
    col += uAccent * exp(-pow((r - pr) / 0.03, 2.0)) * (1.0 - uPulse) * step(0.001, uPulse) * 1.5;

    col *= (1.0 + uFlash) * smoothstep(1.0, 0.975, r);
    gl_FragColor = vec4(col * uAlpha, 1.0);
  }
`;

// ── Ribbons: links from the hub to each card (draw-on, flowing dashes and a
// bright "routed" blob), and flight trails behind the tiles
export const ribbonVert = /* glsl */ `
  attribute float aU;
  attribute float aV;
  varying float vU;
  varying float vV;
  void main() {
    vU = aU;
    vV = aV;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const linkFrag = /* glsl */ `
  uniform float uDraw;
  uniform float uTime;
  uniform float uFlow;
  uniform float uRoute;
  uniform float uAlpha;
  uniform vec3 uAccent;
  varying float vU;
  varying float vV;

  void main() {
    float across = pow(1.0 - abs(vV), 1.6);
    float drawn = step(vU, uDraw);
    float head = exp(-pow((vU - uDraw) / 0.035, 2.0)) * step(uDraw, 0.999) * step(0.001, uDraw);
    float k = fract(vU * 3.0 - uTime * 0.8);
    float flow = smoothstep(0.0, 0.05, k) * smoothstep(0.2, 0.05, k);
    float route = exp(-pow((vU - uRoute) / 0.05, 2.0)) * step(0.0, uRoute);
    float a = across * (drawn * (0.2 + 0.65 * flow * uFlow) + head * 1.2 + route * 2.0);
    vec3 col = mix(uAccent, vec3(1.0), clamp(route + head, 0.0, 1.0) * 0.45);
    gl_FragColor = vec4(col * a * uAlpha, 1.0);
  }
`;

export const trailFrag = /* glsl */ `
  uniform float uAlpha;
  uniform vec3 uAccent;
  varying float vU;
  varying float vV;

  void main() {
    float a = pow(1.0 - vU, 1.7) * (1.0 - abs(vV)) * uAlpha;
    vec3 col = mix(vec3(1.0), uAccent, smoothstep(0.0, 0.35, vU));
    gl_FragColor = vec4(col * a, 1.0);
  }
`;

// ── Chaos chips: one instanced draw for all of them. Each pops in (drop and
// overshoot) at its own time, trembles while things are broken, and switches
// off like an old CRT when the light sweep passes it.
export const chaosVert = /* glsl */ `
  attribute vec3 aOffset;
  attribute vec4 aData; // cell, spawn time, exit time, rotation
  attribute float aSeed;
  uniform float uClock;
  uniform float uTime;
  uniform float uShake;
  uniform vec2 uGrid;
  varying vec2 vUv;
  varying float vFlash;
  varying float vSeen;

  void main() {
    float age = uClock - aData.y;
    float k = clamp(age / 0.24, 0.0, 1.0);
    float pop = age < 0.0 ? 0.0 : 1.0 + 2.3 * pow(k - 1.0, 3.0) + 1.3 * pow(k - 1.0, 2.0);
    float drop = (1.0 - clamp(age / 0.2, 0.0, 1.0)) * 0.22;

    float e = uTime - aData.z;
    float sy = 1.0 - 0.95 * smoothstep(0.0, 0.08, e);
    float sx = 1.0 - smoothstep(0.08, 0.15, e);
    vFlash = smoothstep(0.0, 0.05, e) * (1.0 - smoothstep(0.08, 0.15, e));

    vec3 p = position;
    p.x *= pop * sx;
    p.y *= pop * sy;
    float c = cos(aData.w);
    float s = sin(aData.w);
    p.xy = mat2(c, s, -s, c) * p.xy;

    float step24 = floor(uClock * 24.0);
    vec2 jitter = vec2(fract(sin(step24 * 12.9 + aSeed * 78.2) * 43758.5),
                       fract(sin(step24 * 39.3 + aSeed * 11.1) * 24634.6)) - 0.5;
    p.xy += jitter * 0.028 * uShake;
    p += aOffset;
    p.y += drop;

    float cell = aData.x;
    vec2 tile = vec2(mod(cell, uGrid.x), uGrid.y - 1.0 - floor(cell / uGrid.x));
    vUv = (uv + tile) / uGrid;
    vSeen = step(0.0, age) * (1.0 - step(0.15, e));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const chaosFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFreeze;
  uniform float uAlpha;
  varying vec2 vUv;
  varying float vFlash;
  varying float vSeen;

  void main() {
    vec4 c = texture2D(uMap, vUv);
    float grey = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, vec3(grey) * 0.8, uFreeze);
    c.rgb += vFlash * 0.8 * c.a;
    gl_FragColor = vec4(c.rgb, c.a * vSeen * uAlpha);
  }
`;

// ── Dust motes fixed in space: only the camera moves them (parallax)
export const motesVert = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uScale;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale / -mv.z;
    vA = 0.55 + 0.45 * sin(uTime * (0.4 + aSeed * 0.6) + aSeed * 40.0);
  }
`;

export const motesFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vA * uAlpha;
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`;
