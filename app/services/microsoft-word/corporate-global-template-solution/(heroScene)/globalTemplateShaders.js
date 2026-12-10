// app/services/microsoft-word/corporate-global-template-solution/(heroScene)/globalTemplateShaders.js
// GLSL for the Corporate Global Template hero. Every content shader outputs
// premultiplied colour and shares two helpers: the band mask (keeps the 3D
// inside the stage's band on stacked layouts, with feathered edges) and the
// freeze grey-out. The signature effect lives in PAGE_FRAG: the page swaps
// from its broken texture to its fixed one under the tracing slip's leading
// edge, region by region.

// ── Shared chunks ───────────────────────────────────────────────────────────
const COMMON = /* glsl */ `
  uniform vec4 uBand;     // x0, y0, x1, y1 in device px (gl_FragCoord space)
  uniform float uFeather; // feather width in device px
  uniform float uGrey;    // 0..1 freeze grey-out

  float bandMask() {
    vec2 p = gl_FragCoord.xy;
    return smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x))
      * smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
  }

  // Works on premultiplied colour too, because luminance scales with it
  vec3 drain(vec3 c) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(c, vec3(l), uGrey * 0.9);
  }
`;

// Plain textured quad. uUvRect picks a sub-rectangle (chip atlas cells).
export const QUAD_VERT = /* glsl */ `
  uniform vec4 uUvRect; // u0, v0, du, dv
  varying vec2 vUv;
  void main() {
    vUv = uUvRect.xy + uv * uUvRect.zw;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Raw uv for shaders that need the quad's own 0..1 space
export const LOCAL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Cards: tiles, chips and sibling pages ───────────────────────────────────
export const CARD_FRAG = /* glsl */ `
  ${COMMON}
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uLift; // brief brighten as a tile lands
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    c.rgb = drain(c.rgb + c.a * uLift * 0.22);
    gl_FragColor = c * uOpacity * bandMask();
  }
`;

// ── Page: the signature tracing-slip reveal ─────────────────────────────────
// For each region r, the fixed texture shows where the slip has passed:
// u < edge (slip from the left) or u > 1 - edge (slip from the right).
// Broken regions tremble in steps by offsetting their lookup.
export const PAGE_FRAG = /* glsl */ `
  ${COMMON}
  uniform sampler2D uBroken;
  uniform sampler2D uFixed;
  uniform vec3 uTop;     // region tops, 0..1 from the top of the page
  uniform vec3 uEdge;    // reveal edge per region
  uniform vec3 uDir;     // +1 slip from the left, -1 from the right
  uniform vec3 uJitter;  // stepped tremble per region (uv units)
  uniform vec3 uDim;     // focus brightness per region
  uniform float uOpacity;
  varying vec2 vUv;

  // Which region a top-down v falls in, as one-hot weights
  vec3 regionWeights(float v) {
    float r1 = step(uTop.y, v);
    float r2 = step(uTop.z, v);
    return vec3(1.0 - r1, r1 - r2, r2);
  }

  void main() {
    float v = 1.0 - vUv.y;
    vec3 w = regionWeights(v);
    float edge = dot(w, uEdge);
    float dir = dot(w, uDir);
    float jit = dot(w, uJitter);

    // Distance along the slip's travel, then a narrow soft reveal edge
    float u = dir < 0.0 ? 1.0 - vUv.x : vUv.x;
    float fixedAmt = 1.0 - smoothstep(edge - 0.015, edge, u);
    fixedAmt *= step(0.001, edge);

    vec4 broken = texture2D(uBroken, vUv + vec2(jit, 0.0));
    vec4 fixedC = texture2D(uFixed, vUv);
    vec4 c = mix(broken, fixedC, fixedAmt);

    c.rgb *= dot(w, uDim);
    c.rgb = drain(c.rgb);
    gl_FragColor = c * uOpacity * bandMask();
  }
`;

// ── Tracing slips ───────────────────────────────────────────────────────────
// Translucent paper texture plus a registration flash that blooms from the
// two crosshairs (drawn at the slip's left and right middles) on alignment.
export const SLIP_FRAG = /* glsl */ `
  ${COMMON}
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uFlash;
  uniform vec2 uAspect; // slip width, height (world) so the glow stays round
  uniform vec3 uGlow;   // flash colour
  uniform float uCrossV; // v of the crosshairs (the paper's middle, below the tab)
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    vec2 p = vUv * uAspect;
    float dl = length(p - vec2(0.05, uCrossV) * uAspect);
    float dr = length(p - vec2(0.95, uCrossV) * uAspect);
    float g = (exp(-dl * dl * 40.0) + exp(-dr * dr * 40.0)) * uFlash;
    c.rgb += c.a * uFlash * 0.25;          // guide lines brighten
    c += vec4(uGlow * g, g) * 0.85;         // premultiplied bloom
    c.rgb = drain(c.rgb);
    gl_FragColor = c * uOpacity * bandMask();
  }
`;

// ── Soft contact shadow under paper ─────────────────────────────────────────
export const SHADOW_FRAG = /* glsl */ `
  ${COMMON}
  uniform vec2 uSize;   // quad size (world)
  uniform vec2 uInner;  // the surface it sits under (world)
  uniform float uSoft;  // falloff (world)
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    vec2 q = abs(p) - uInner * 0.5;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    float a = (1.0 - smoothstep(-uSoft * 0.3, uSoft, d)) * 0.55 * uOpacity;
    gl_FragColor = vec4(0.0, 0.0, 0.0, a * bandMask());
  }
`;

// ── CRT flash at the fold ───────────────────────────────────────────────────
export const FLASH_FRAG = /* glsl */ `
  ${COMMON}
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(2.0, 2.0);
    float a = exp(-dot(p, p) * 5.0) * uOpacity;
    gl_FragColor = vec4(uColor * a, a) * bandMask();
  }
`;

// ── Backdrop (full canvas, clip space) ──────────────────────────────────────
// $dark-bg with a soft lift behind the stage and one cool glow off centre.
// Tiny dithering stops banding. Not band-masked: it fills the full width.
export const BACKDROP_VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;
export const BACKDROP_FRAG = /* glsl */ `
  uniform vec2 uRes;      // canvas size, device px
  uniform vec4 uStage;    // stage x, y (bottom-up), w, h in device px
  uniform vec3 uBg;
  uniform vec3 uMid;
  uniform vec3 uGlow;
  float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 p = gl_FragCoord.xy;
    vec2 sc = uStage.xy + uStage.zw * 0.5;
    float r = length((p - sc) / max(uStage.z, uStage.w));
    vec3 c = mix(uBg, uMid, (1.0 - smoothstep(0.0, 0.85, r)) * 0.75);
    // Glow sits up and to the right of the stage centre
    vec2 gc = uStage.xy + uStage.zw * vec2(0.78, 0.8);
    float g = 1.0 - smoothstep(0.0, 0.6, length((p - gc) / max(uStage.z, uStage.w)));
    c += uGlow * g * g * 0.07;
    c += (rand(p) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

// ── Dot grid in world space ─────────────────────────────────────────────────
// A deliberate variant of the family grid: dots rather than lines, every
// fourth one stronger. It fades with distance and moves only with the camera.
export const GRID_VERT = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
export const GRID_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uCell;
  varying vec2 vWorld;
  float dots(vec2 p, float cell, float radius) {
    vec2 g = (fract(p / cell + 0.5) - 0.5) * cell;
    float d = length(g);
    float aa = fwidth(d) * 1.2;
    return 1.0 - smoothstep(radius - aa, radius + aa, d);
  }
  void main() {
    float fine = dots(vWorld, uCell, 0.018);
    float strong = dots(vWorld, uCell * 4.0, 0.03);
    float fade = exp(-length(vWorld - vec2(0.0, 0.4)) * 0.16);
    float a = max(fine * 0.16, strong * 0.34) * fade;
    gl_FragColor = vec4(uColor * a, a);
  }
`;
