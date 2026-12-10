// app/services/microsoft-excel/excel-formulas-and-custom-formulas/(heroScene)/excelFormulasShaders.js

/*
  GLSL for the Excel Formulas hero. three.js converts these to GLSL ES 3.0
  for WebGL2 (texture2D and gl_FragColor are mapped for us).

  Textures are premultiplied, so every fragment shader outputs premultiplied
  colour and the materials blend with ONE, ONE_MINUS_SRC_ALPHA.
*/

/* ─── Shared pieces ──────────────────────────────────────────────────────── */
// Soft band mask: keeps the 3D inside the stage's band (device px, origin
// bottom-left) with a feathered edge instead of a hard scissor line.
const BAND = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    return smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x))
      * smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
  }
`;

// Colour drains to grey at the freeze
const GREY = /* glsl */ `
  vec3 toGrey(vec3 c, float k) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(c, vec3(l), k);
  }
`;

export const planeVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/* ─── Backdrop ───────────────────────────────────────────────────────────── */
// Full-screen quad: $dark-bg, a $dark-mid lift behind the stage, one cool
// glow off centre and a little dithering against banding.
export const backdropVert = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

export const backdropFrag = /* glsl */ `
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  uniform vec2 uStageC;
  uniform float uStageR;
  void main() {
    vec2 p = gl_FragCoord.xy;
    float d = length((p - uStageC) / uStageR);
    vec3 col = mix(uMid, uBg, smoothstep(0.0, 1.1, d));
    vec2 gp = uStageC + vec2(0.38, 0.32) * uStageR;
    float gd = length((p - gp) / (uStageR * 0.7));
    col += uGlow * 0.07 * (1.0 - smoothstep(0.0, 1.0, gd));
    float n = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* ─── Grid ───────────────────────────────────────────────────────────────── */
// Blueprint variant: a dot at every intersection plus faint lines every
// fourth cell. World space, so it only moves when the camera moves.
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
  uniform float uCell;
  uniform vec2 uFocus;
  varying vec3 vWorld;
  void main() {
    vec2 g = vWorld.xy / uCell;
    vec2 cell = (fract(g + 0.5) - 0.5) * uCell;
    float dist = length(cell);
    float aa = fwidth(dist) * 1.2;
    float dotMask = 1.0 - smoothstep(0.05, 0.05 + aa, dist);

    vec2 g4 = vWorld.xy / (uCell * 4.0);
    vec2 l4 = abs(fract(g4 - 0.5) - 0.5) / fwidth(g4);
    float line = 1.0 - min(min(l4.x, l4.y), 1.0);

    float fade = 1.0 - smoothstep(14.0, 34.0, length(vWorld.xy - uFocus));
    float a = (dotMask * 0.2 + line * 0.06) * fade;
    gl_FragColor = vec4(uLine * a, a);
  }
`;

/* ─── Flat card (sheet and tiles) ────────────────────────────────────────── */
export const flatFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uGrey;
  uniform float uGlow;
  uniform float uFlash;
  uniform vec3 uFlashCol;
  varying vec2 vUv;
  ${BAND}
  ${GREY}
  void main() {
    vec4 col = texture2D(uMap, vUv);
    col.rgb = toGrey(col.rgb, uGrey);
    col.rgb += col.a * (uGlow * 0.16 + uFlash * 0.3 * uFlashCol);
    gl_FragColor = col * (uOpacity * bandMask());
  }
`;

/* ─── Formula layer: the concertina fix ──────────────────────────────────── */
// Inside the body, the broken formula squeezes into its left margin like a
// concertina, then the fixed formula opens out of the same spot. The card
// background only changes vertically, so squeezing in x leaves it intact.
// The header crossfades.
export const cardFrag = /* glsl */ `
  uniform sampler2D uBroken;
  uniform sampler2D uFixed;
  uniform float uFix;
  uniform float uOpacity;
  uniform float uGrey;
  uniform float uFlash;
  uniform vec3 uFlashCol;
  uniform float uBodyTop;
  uniform vec2 uBodyX;
  varying vec2 vUv;
  ${BAND}
  ${GREY}
  vec2 squeeze(vec2 uv, float s) {
    float x = uBodyX.x + (uv.x - uBodyX.x) / max(s, 0.001);
    return vec2(min(x, uBodyX.y), uv.y);
  }
  void main() {
    vec2 uv = vUv;
    bool body = uv.y < uBodyTop && uv.x > uBodyX.x && uv.x < uBodyX.y;
    float sB = 1.0 - 0.94 * smoothstep(0.0, 0.5, uFix);
    float sF = 0.06 + 0.94 * smoothstep(0.5, 1.0, uFix);
    vec4 b = texture2D(uBroken, body ? squeeze(uv, sB) : uv);
    vec4 f = texture2D(uFixed, body ? squeeze(uv, sF) : uv);
    float w = body ? smoothstep(0.46, 0.54, uFix) : smoothstep(0.35, 0.65, uFix);
    vec4 col = mix(b, f, w);
    col.rgb = toGrey(col.rgb, uGrey);
    col.rgb += col.a * uFlash * 0.28 * uFlashCol;
    gl_FragColor = col * (uOpacity * bandMask());
  }
`;

/* ─── Chips: one instanced draw from the atlas ───────────────────────────── */
export const chipVert = /* glsl */ `
  attribute vec4 aRect;
  attribute float aAlpha;
  varying vec2 vUv;
  varying float vAlpha;
  void main() {
    vUv = mix(aRect.xy, aRect.zw, uv);
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

export const chipFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uGrey;
  varying vec2 vUv;
  varying float vAlpha;
  ${BAND}
  ${GREY}
  void main() {
    vec4 col = texture2D(uMap, vUv);
    col.rgb = toGrey(col.rgb, uGrey);
    gl_FragColor = col * (vAlpha * bandMask());
  }
`;
