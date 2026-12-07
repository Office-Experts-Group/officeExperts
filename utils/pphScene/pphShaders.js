// /utils/pphScene/pphShaders.js
// GLSL for the Power Platform hero (createPphScene). Written for three.js
// ShaderMaterial, which adds the version header, precision and the built-in
// matrices and attributes (position, uv, projectionMatrix, modelViewMatrix).
// Colour management is off in the engine, so these write display colours as is.

// Soft edge where the 3D meets the stage band (device px, from gl_FragCoord)
const CLIP = /* glsl */ `
uniform vec4 uClip;     // x0, y0, x1, y1
uniform float uFeather;
float clipFade() {
  vec2 p = gl_FragCoord.xy;
  return smoothstep(uClip.x, uClip.x + uFeather, p.x)
    * smoothstep(uClip.z, uClip.z - uFeather, p.x)
    * smoothstep(uClip.y, uClip.y + uFeather, p.y)
    * smoothstep(uClip.w, uClip.w - uFeather, p.y);
}
`;

// Full-screen quad: geometry is a 2 × 2 plane already in clip space
const SCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Dark stage: soft radial lift behind the stage, one cool glow off centre and
// dithering so the gradients never band
export const backdrop = {
  vertexShader: SCREEN_VERT,
  fragmentShader: /* glsl */ `
uniform vec3 uBg;
uniform vec3 uAccent;
uniform vec2 uRes;    // canvas size, CSS px
uniform vec4 uStage;  // stage x, y, w, h in CSS px from the top left
varying vec2 vUv;

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  float span = max(uStage.z, uStage.w);
  vec2 centre = uStage.xy + uStage.zw * 0.5;
  float r = length(px - centre) / span;
  vec3 col = uBg + vec3(0.03, 0.04, 0.05) * smoothstep(0.95, 0.0, r);
  vec2 glowAt = centre + vec2(uStage.z * 0.3, -uStage.w * 0.32);
  col += uAccent * 0.075 * smoothstep(0.8, 0.0, length(px - glowAt) / span);
  float n = fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`,
};

// World-space hairline grid behind everything (moves only with the camera).
// Thin lines every 0.5 units, every fourth one stronger, plus a light band
// that sweeps across during the freeze and the fold-away.
export const grid = {
  vertexShader: /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,
  fragmentShader: /* glsl */ `
uniform vec3 uLine;
uniform vec3 uAccent;
uniform vec3 uFocus;   // camera target, for the distance fade
uniform float uSweep;  // world x of the light band
uniform float uSweepOn;
varying vec3 vW;

float lines(vec2 p, float spacing) {
  vec2 g = abs(fract(p / spacing - 0.5) - 0.5) * spacing;
  vec2 fw = fwidth(p);
  vec2 l = 1.0 - smoothstep(vec2(0.0), fw * 1.2, g);
  return max(l.x, l.y);
}

void main() {
  float thin = lines(vW.xy, 0.5);
  float strong = lines(vW.xy, 2.0);
  float fade = smoothstep(16.0, 2.0, length(vW.xy - uFocus.xy));
  float d = vW.x - uSweep;
  float band = exp(-d * d * 0.35) * uSweepOn;
  float a = (thin * 0.045 + strong * 0.06 + band * (thin + strong) * 0.35) * fade;
  vec3 col = mix(uLine, uAccent, band);
  gl_FragColor = vec4(col, a + band * 0.02 * fade);
}
`,
};

// The data river: a ribbon with uv.x along its length (0–1) and uv.y across.
// A faint track, the lit stretch, a glowing head and travelling pulses.
export const river = {
  vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,
  fragmentShader: /* glsl */ `${CLIP}
uniform vec3 uAccent;
uniform vec3 uWhite;
uniform float uTrack;  // whole river visibility
uniform float uLit;    // lit up to this fraction of the length
uniform float uHead;   // head position (fraction), when uHeadOn > 0
uniform float uHeadOn;
uniform float uFlow;   // finale pulses
uniform float uTime;
uniform float uLen;    // world length, so pulses keep their spacing
varying vec2 vUv;

void main() {
  float across = abs(vUv.y - 0.5) * 2.0;
  float core = smoothstep(0.3, 0.0, across);
  float glow = smoothstep(1.0, 0.0, across);
  float lit = step(vUv.x, uLit);
  vec3 col = mix(uWhite, uAccent, lit);
  float a = core * mix(0.09, 0.8, lit) + glow * glow * 0.2 * lit;
  float dh = (vUv.x - uHead) * uLen;
  float head = exp(-dh * dh * 5.0) * uHeadOn;
  a += head * (core + glow * 0.7);
  col = mix(col, uWhite, head * 0.55);
  float ph = fract(vUv.x * uLen * 0.3 - uTime * 0.9);
  float pulse = smoothstep(0.0, 0.05, ph) * smoothstep(0.2, 0.05, ph);
  a += pulse * uFlow * lit * (core + glow * 0.35);
  gl_FragColor = vec4(col, a * uTrack * clipFade());
}
`,
};

// Every card and tile: a canvas texture with colour drain (freeze), a diagonal
// light sweep, a white flash (CRT-off) and opacity
export const card = {
  vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,
  fragmentShader: /* glsl */ `${CLIP}
uniform sampler2D map;
uniform float uOpacity;
uniform float uGrey;
uniform float uSweep;
uniform float uFlash;
varying vec2 vUv;

void main() {
  vec4 c = texture2D(map, vUv);
  float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  c.rgb = mix(c.rgb, vec3(l * 0.85), uGrey);
  float d = vUv.x + (1.0 - vUv.y) * 0.35 - uSweep;
  c.rgb += exp(-d * d * 90.0) * 0.32;
  c.rgb = mix(c.rgb, vec3(1.0), uFlash);
  gl_FragColor = vec4(c.rgb, c.a * uOpacity * clipFade());
}
`,
};

// Red chips that pile up: one instanced draw. Each chip snaps in at its own
// time, trembles in steps while things are broken and CRT-offs at its own time.
export const chips = {
  vertexShader: /* glsl */ `
attribute vec3 aPos;
attribute float aBorn;
attribute float aDie;
attribute float aCell;
attribute float aRot;
uniform float uTime;
uniform vec2 uSize;  // chip size, world units
uniform vec2 uGridCells; // atlas columns, rows
varying vec2 vUv;
varying float vFlash;

float backEase(float p) {
  float q = p - 1.0;
  return 1.0 + 2.70158 * q * q * q + 1.70158 * q * q;
}
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  float p = clamp((uTime - aBorn) / 0.24, 0.0, 1.0);
  float s = p <= 0.0 ? 0.0 : mix(0.86, 1.0, backEase(p));
  float q = clamp((uTime - aDie) / 0.28, 0.0, 1.0);
  float sy = mix(1.0, 0.03, smoothstep(0.0, 0.5, q));
  float sx = q < 0.5 ? mix(1.0, 1.08, q * 2.0) : mix(1.08, 0.0, smoothstep(0.5, 1.0, q));
  vFlash = sin(q * 3.14159) * 0.8;

  vec3 v = position;
  v.x *= uSize.x * s * sx;
  v.y *= uSize.y * s * sy;
  float c = cos(aRot), sn = sin(aRot);
  v.xy = mat2(c, sn, -sn, c) * v.xy;
  // Stepped tremble, 12 steps a second, until the freeze
  float step12 = floor(uTime * 12.0);
  float shake = uTime < 2.4 ? 0.03 : 0.0;
  v.x += (hash(step12 + aCell * 7.0 + aBorn) - 0.5) * shake;
  v.y += (hash(step12 * 1.7 + aBorn * 3.0) - 0.5) * shake;
  v += aPos;

  float col = mod(aCell, uGridCells.x);
  float row = floor(aCell / uGridCells.x);
  // Canvas rows run top to bottom, texture v runs bottom to top
  vUv = vec2((uv.x + col) / uGridCells.x, (uv.y + (uGridCells.y - 1.0 - row)) / uGridCells.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(v, 1.0);
}
`,
  fragmentShader: /* glsl */ `${CLIP}
uniform sampler2D map;
uniform float uGrey;
varying vec2 vUv;
varying float vFlash;

void main() {
  vec4 c = texture2D(map, vUv);
  float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  c.rgb = mix(c.rgb, vec3(l * 0.85), uGrey);
  c.rgb = mix(c.rgb, vec3(1.0), vFlash);
  gl_FragColor = vec4(c.rgb, c.a * clipFade());
}
`,
};
