// app/services/microsoft-word/document-rebranding-services/(heroScene)/documentRebrandingShaders.js
// GLSL for the Document Rebranding hero.
// Signature effect: the tracing-sheet registration. The sheet shows the on-brand
// page as translucent ink (paper becomes see-through) with corner registration
// marks. When its marks line up with the grey marks on the page, the page locks
// and its colour returns.
// Every content material outputs premultiplied alpha and is faded at the edges of
// the stage band (bandMask), so close-ups never run over the copy on stacked layouts.

// Soft band mask in device px, shared by every content material
const BAND = /* glsl */ `
  uniform vec4 uBand;   // x0, y0, x1, y1 in gl_FragCoord space
  uniform float uFeather;
  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    float mx = smoothstep(uBand.x, uBand.x + uFeather, p.x) * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x));
    float my = smoothstep(uBand.y, uBand.y + uFeather, p.y) * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
    return mx * my;
  }
`;

// Print registration marks (ring plus crosshair) in each corner of a page.
// Measured in world units so the marks look the same on the page and the sheet.
const MARKS = /* glsl */ `
  uniform vec2 uSize;   // page size in world units
  float markAt(vec2 p, vec2 c) {
    vec2 d = p - c;
    float r = length(d);
    float w = 0.0075;
    float aa = fwidth(r) + 1e-4;
    float ring = 1.0 - smoothstep(w, w + aa, abs(r - 0.045));
    vec2 ad = abs(d);
    float ax = fwidth(d.x) + 1e-4;
    float arm = 0.085;
    float crossX = (1.0 - smoothstep(w, w + ax, ad.x)) * step(ad.y, arm);
    float crossY = (1.0 - smoothstep(w, w + ax, ad.y)) * step(ad.x, arm);
    return max(ring, max(crossX, crossY));
  }
  float marks(vec2 uv) {
    vec2 p = uv * uSize;
    float i = 0.13;
    float m = markAt(p, vec2(i, i));
    m = max(m, markAt(p, vec2(uSize.x - i, i)));
    m = max(m, markAt(p, vec2(i, uSize.y - i)));
    m = max(m, markAt(p, vec2(uSize.x - i, uSize.y - i)));
    return m;
  }
`;

// Standard textured-plane vertex shader
export const PLANE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Backdrop: dark stage, soft lift behind the stage, one cool glow, dithering
export const BACKDROP_VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const BACKDROP_FRAG = /* glsl */ `
  uniform vec4 uStage;  // stage centre and half-size in device px
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  void main() {
    vec2 d = (gl_FragCoord.xy - uStage.xy) / uStage.zw;
    float lift = 1.0 - smoothstep(0.0, 1.35, length(d));
    vec3 col = mix(uBg, uMid, lift * 0.8);
    // Glow sits low and to the left of the stage centre
    vec2 g = (gl_FragCoord.xy - (uStage.xy + uStage.zw * vec2(-0.35, -0.3))) / (uStage.zw * 0.85);
    col = mix(col, uGlow, exp(-dot(g, g) * 1.4) * 0.07);
    // Tiny dither to stop banding
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── Grid variant for this hero: a dot grid with a small registration cross on
// every fourth dot (a print-shop nod). It fades with distance and only moves
// when the camera moves.
export const GRID_VERT = /* glsl */ `
  varying vec2 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const GRID_FRAG = /* glsl */ `
  varying vec2 vW;
  uniform vec3 uCol;
  void main() {
    float s = 0.5;
    vec2 f = abs(fract(vW / s) - 0.5) * s;
    float r = length(f);
    float aa = fwidth(r) + 1e-4;
    float dotA = 1.0 - smoothstep(0.011, 0.011 + aa, r);
    vec2 f4 = abs(fract(vW / (s * 4.0)) - 0.5) * s * 4.0;
    float ax = fwidth(f4.x) + 1e-4;
    float crossA = max(
      (1.0 - smoothstep(0.004, 0.004 + ax, f4.x)) * step(f4.y, 0.09),
      (1.0 - smoothstep(0.004, 0.004 + ax, f4.y)) * step(f4.x, 0.09)
    );
    float a = max(dotA * 0.11, crossA * 0.2);
    a *= 1.0 - smoothstep(4.0, 15.0, length(vW));
    gl_FragColor = vec4(uCol * a, a);
  }
`;

// ── Document: mixes the off-brand and on-brand textures by lock progress.
// Unfixed pages drain to grey at the freeze; colour only returns with the lock.
export const DOC_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uBroken;
  uniform sampler2D uFixed;
  uniform float uLock;
  uniform float uGrey;
  uniform float uMarks;
  uniform float uFlash;
  uniform float uOpacity;
  uniform vec3 uMarkCol;
  uniform vec3 uFlashCol;
  ${BAND}
  ${MARKS}
  void main() {
    vec4 b = texture2D(uBroken, vUv);
    vec4 f = texture2D(uFixed, vUv);
    float l = dot(b.rgb, vec3(0.299, 0.587, 0.114));
    b.rgb = mix(b.rgb, vec3(l), uGrey * 0.92);
    vec4 c = mix(b, f, uLock);
    float m = marks(vUv) * uMarks * c.a;
    c.rgb = mix(c.rgb, uMarkCol * c.a, m);
    c.rgb += uFlashCol * uFlash * c.a;
    gl_FragColor = c * (uOpacity * bandMask());
  }
`;

// ── Tracing sheet: on-brand ink over a faint translucent sheet, with corner
// marks that turn from the cool highlight to the brand accent as they register
export const OVERLAY_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform float uAlpha;
  uniform float uReg;
  uniform vec3 uWash;
  uniform vec3 uMarkCol;
  uniform vec3 uMarkLock;
  ${BAND}
  ${MARKS}
  void main() {
    vec4 f = texture2D(uTex, vUv);
    vec3 rgb = f.rgb / max(f.a, 1e-4);
    // Paper becomes transparent; anything darker than paper reads as ink
    float ink = smoothstep(0.06, 0.55, (1.0 - min(rgb.r, min(rgb.g, rgb.b))) * f.a);
    vec3 col = mix(uWash, rgb, ink);
    float a = max(0.12, ink * 0.7);
    float m = marks(vUv);
    col = mix(col, mix(uMarkCol, uMarkLock, smoothstep(0.85, 1.0, uReg)), m);
    a = max(a, m);
    a *= uAlpha * bandMask();
    gl_FragColor = vec4(col * a, a);
  }
`;

// ── Tiles and shadows: a texture with opacity, landing brightness and flash
export const SPRITE_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uBright;
  uniform float uFlash;
  uniform vec3 uFlashCol;
  ${BAND}
  void main() {
    vec4 c = texture2D(uTex, vUv);
    c.rgb += uFlashCol * (uBright * 0.22 + uFlash) * c.a;
    gl_FragColor = c * (uOpacity * bandMask());
  }
`;

// ── Problem chips: one instanced draw from the atlas
export const CHIP_VERT = /* glsl */ `
  attribute vec3 iOffset;
  attribute vec2 iSize;
  attribute vec4 iUv;
  attribute vec4 iState;  // scale x, scale y, alpha, flash
  varying vec2 vUv;
  varying vec2 vState;
  void main() {
    vec2 p = position.xy * iSize * iState.xy;
    vUv = iUv.xy + uv * iUv.zw;
    vState = iState.zw;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + iOffset.xy, iOffset.z, 1.0);
  }
`;

export const CHIP_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vState;
  uniform sampler2D uAtlas;
  uniform float uGrey;
  uniform vec3 uFlashCol;
  ${BAND}
  void main() {
    vec4 c = texture2D(uAtlas, vUv);
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, vec3(l), uGrey * 0.92);
    c.rgb += uFlashCol * vState.y * c.a;
    gl_FragColor = c * (vState.x * bandMask());
  }
`;
