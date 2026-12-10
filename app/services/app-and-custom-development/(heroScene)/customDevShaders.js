// app/services/app-and-custom-development/(heroScene)/customDevShaders.js
// GLSL for the custom development hero. Every content shader shares the band
// mask, so the 3D fades softly at the edges of the stage band, and outputs
// premultiplied alpha to match the canvas textures.

// ── Shared band mask ────────────────────────────────────────────────────────
// uBand: x0, y0, x1, y1 in device px with a top-left origin. uFlash: the
// brief CRT flash, added to everything that is switched off at once.
const BAND = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  uniform vec2 uRes;
  uniform float uFlash;

  float bandMask() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float mx = smoothstep(uBand.x, uBand.x + uFeather, p.x)
      * (1.0 - smoothstep(uBand.z - uFeather, uBand.z, p.x));
    float my = smoothstep(uBand.y, uBand.y + uFeather, p.y)
      * (1.0 - smoothstep(uBand.w - uFeather, uBand.w, p.y));
    return mx * my;
  }
`;

// ── Vertex shaders ──────────────────────────────────────────────────────────
export const quadVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Full-screen quad straight to clip space (PlaneGeometry 1 × 1 doubled)
export const backdropVertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

export const gridVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

// ── Backdrop: dark stage, soft lift behind the stage, one cool glow ─────────
export const backdropFragment = /* glsl */ `
  uniform vec2 uRes;
  uniform vec3 uBg;
  uniform vec3 uLift;
  uniform vec3 uGlow;
  uniform vec2 uLiftPos;
  uniform vec2 uGlowPos;
  uniform float uLiftR;

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float lift = 1.0 - smoothstep(0.0, uLiftR, length(p - uLiftPos));
    vec3 col = mix(uBg, uLift, lift * 0.85);
    float glow = 1.0 - smoothstep(0.0, uLiftR * 0.8, length(p - uGlowPos));
    col += uGlow * glow * 0.07;
    // Tiny dithering stops the gradients banding
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── Dot grid in world space (this hero's grid variant) ──────────────────────
// Every fourth dot is larger. Dots stay about 1–2 screen px at any distance
// and fade out away from the portal.
export const gridFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform vec3 uDot;
  uniform float uSpacing;

  void main() {
    vec2 g = vWorld.xy / uSpacing;
    vec2 cell = floor(g + 0.5);
    vec2 d = g - cell;
    float px = max(fwidth(g.x), 1e-4);
    float major = step(mod(cell.x, 4.0), 0.5) * step(mod(cell.y, 4.0), 0.5);
    float r = mix(1.0, 1.7, major) * px;
    float dotA = 1.0 - smoothstep(r - px, r, length(d));
    float fade = 1.0 - smoothstep(3.5, 10.0, length(vWorld.xy));
    float a = dotA * mix(0.12, 0.26, major) * fade;
    gl_FragColor = vec4(uDot * a, a);
  }
`;

// ── Raised card (portal frame, phone body) ──────────────────────────────────
// Signed-distance rounded box, so it stays crisp at any size: gradient fill,
// 1 px light border, 1 px top highlight and a soft contact shadow.
export const cardFragment = /* glsl */ `
  ${BAND}
  varying vec2 vUv;
  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uPad;
  uniform float uAlpha;
  uniform float uBorderA;
  uniform float uHiA;
  uniform float uShadowA;
  uniform vec3 uTop;
  uniform vec3 uBottom;

  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 full = uSize + 2.0 * uPad;
    vec2 p = (vUv - 0.5) * full;
    float d = sdRound(p, uSize * 0.5, uRadius);
    float aa = max(fwidth(d), 1e-4);
    float inside = 1.0 - smoothstep(-aa, 0.0, d);

    float t = clamp(0.5 - p.y / uSize.y, 0.0, 1.0);
    vec3 col = mix(uTop, uBottom, t);

    // 1 px border just inside the edge
    float border = smoothstep(-2.0 * aa, -aa, d);
    col = mix(col, vec3(1.0), border * uBorderA);

    // 1 px highlight just under the top border
    float hi = 1.0 - smoothstep(0.0, aa, abs(p.y - (uSize.y * 0.5 - 2.5 * aa)));
    hi *= step(abs(p.x), uSize.x * 0.5 - uRadius);
    col = mix(col, vec3(1.0), hi * uHiA);

    // Soft contact shadow, offset downwards
    float ds = sdRound(p - vec2(0.0, -0.1), uSize * 0.5, uRadius);
    float sh = (1.0 - smoothstep(-0.1, uPad * 0.8, ds)) * uShadowA;

    vec4 c = vec4(col * inside, inside);
    c += vec4(0.0, 0.0, 0.0, sh) * (1.0 - inside);
    c.rgb += uFlash * 0.5 * inside;
    gl_FragColor = c * uAlpha * bandMask();
  }
`;

// ── Sprite (header, tiles, chips) ───────────────────────────────────────────
// uRect picks a sub-rectangle of the texture (chips share one atlas).
// uGrey drains colour at the freeze; uGlow brightens a tile as it docks.
export const spriteFragment = /* glsl */ `
  ${BAND}
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform vec4 uRect;
  uniform float uAlpha;
  uniform float uGlow;
  uniform float uGrey;

  void main() {
    vec4 c = texture2D(uMap, uRect.xy + vUv * uRect.zw);
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, vec3(l * 0.9), uGrey);
    c.rgb += (uGlow * 0.3 + uFlash * 0.5) * c.a;
    gl_FragColor = c * uAlpha * bandMask();
  }
`;

// ── Region: the signature "blueprint → build" effect ────────────────────────
// Four cells in one atlas: legacy, blueprint, fixed and an order map.
// uU strips the legacy surface back to its blueprint, block by block.
// uB then builds each block in order from the blueprint into the fixed UI,
// with a brief glow as each one fills.
export const regionFragment = /* glsl */ `
  ${BAND}
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform vec2 uCell;
  uniform vec2 uInner;
  uniform vec2 uGut;
  uniform float uU;
  uniform float uB;
  uniform float uAlpha;
  uniform vec3 uGlowCol;

  // UV of this fragment inside atlas cell (col, row); rows count from the top
  vec2 cellUv(vec2 cr) {
    return vec2(
      cr.x * uCell.x + uGut.x + vUv.x * uInner.x,
      1.0 - (cr.y * uCell.y + uGut.y + (1.0 - vUv.y) * uInner.y)
    );
  }

  void main() {
    vec4 legacy = texture2D(uMap, cellUv(vec2(0.0, 0.0)));
    vec4 blue = texture2D(uMap, cellUv(vec2(1.0, 0.0)));
    vec4 fixd = texture2D(uMap, cellUv(vec2(0.0, 1.0)));
    float ord = texture2D(uMap, cellUv(vec2(1.0, 1.0))).r;

    // Each block starts at its own point in the progress, so they go in order
    float ku = smoothstep(ord * 0.65, ord * 0.65 + 0.35, uU);
    float kb = smoothstep(ord * 0.65, ord * 0.65 + 0.35, uB);

    vec4 c = mix(legacy, blue, ku);
    c = mix(c, fixd, kb);

    float front = kb * (1.0 - kb) * 4.0;
    c.rgb += uGlowCol * front * 0.35 * c.a;
    c.rgb += uFlash * 0.5 * c.a;
    gl_FragColor = c * uAlpha * bandMask();
  }
`;
