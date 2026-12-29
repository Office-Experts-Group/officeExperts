// app/services/microsoft-office-365/(heroScene)/microsoft365Shaders.js
// GLSL for the Microsoft 365 iceberg hero. Every moving wave completes whole
// cycles in one loop (uPhase runs 0 to 2 pi), so the water never jumps when the
// story restarts. Colours all arrive as uniforms from the globals.scss tokens.

// ── Shared pieces ───────────────────────────────────────────────────────────

// Soft-edged area the 3D may draw in (device pixels, origin bottom left)
const band = /* glsl */ `
  uniform vec4 uBand;
  uniform float uFeather;
  float bandMask() {
    vec2 a = smoothstep(uBand.xy, uBand.xy + uFeather, gl_FragCoord.xy);
    vec2 b = 1.0 - smoothstep(uBand.zw - uFeather, uBand.zw, gl_FragCoord.xy);
    return a.x * a.y * b.x * b.y;
  }
`;

// Height of the waterline, shared by the backdrop and the ice
const wave = /* glsl */ `
  uniform float uPhase;
  float waveAt(float x) {
    return 0.035 * sin(x * 1.7 + uPhase * 7.0)
         + 0.022 * sin(x * 3.9 - uPhase * 11.0)
         + 0.010 * sin(x * 8.3 + uPhase * 17.0);
  }
`;

const noise = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x),
          mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
          mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`;

// ── Backdrop: sky, waterline, the surface seen from below and light shafts ──
export const backdropVert = /* glsl */ `
  varying vec2 vNdc;
  void main() {
    vNdc = position.xy;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

export const backdropFrag = /* glsl */ `
  precision highp float;
  varying vec2 vNdc;
  uniform mat4 uUnproject;
  uniform vec3 uEye;
  uniform vec3 uBg, uMid, uAccent, uAccentDark, uGlow, uWhite;
  uniform float uBackdropBand;
  ${band}
  ${wave}

  void main() {
    // Where this pixel's ray crosses the plane the berg stands in
    vec4 far = uUnproject * vec4(vNdc, 1.0, 1.0);
    vec3 dir = normalize(far.xyz / far.w - uEye);
    vec3 p = uEye + dir * (-uEye.z / dir.z);
    float line = waveAt(p.x);
    float d = p.y - line;

    // Air: dark, with cool light low on the horizon behind the tip
    float horizon = exp(-max(d, 0.0) * 0.62);
    float centre = exp(-p.x * p.x * 0.035);
    vec3 sky = mix(uBg, uMid, 0.35 + 0.65 * horizon);
    sky += uGlow * 0.2 * horizon * centre;

    // Water: accent near the surface, falling away to the dark stage
    float depth = max(-d, 0.0);
    vec3 sea = mix(uAccentDark, uBg, smoothstep(0.0, 6.4, depth));
    sea = mix(sea, uAccent, 0.45 * exp(-depth * 0.9));

    // Shafts of daylight leaning down from the surface
    float s = p.x + p.y * 0.42;
    float shafts = 0.5 + 0.5 * sin(s * 1.9 + sin(uPhase * 2.0) * 0.7);
    shafts *= 0.55 + 0.45 * sin(s * 4.7 - sin(uPhase * 3.0) * 0.9);
    shafts *= 0.6 + 0.4 * sin(s * 0.8 + 1.4);
    sea += uGlow * 0.24 * max(shafts, 0.0) * exp(-depth * 0.42);

    // Underside of the surface, seen when looking up from below it
    if (dir.y > 0.0 && uEye.y < 0.0) {
      vec3 h = uEye + dir * (-uEye.y / dir.y);
      float back = -h.z;
      if (back > 0.0) {
        float r = sin(h.x * 2.1 + h.z * 1.3 + uPhase * 9.0)
                + sin(h.x * 3.7 - h.z * 2.2 - uPhase * 13.0)
                + sin(h.x * 0.9 + h.z * 3.1 + uPhase * 6.0);
        float glint = smoothstep(1.0, 2.6, r);
        sea += (uAccent * 0.3 + uGlow * 0.55 * glint) * exp(-back * 0.16);
      }
    }

    float w = fwidth(d) + 0.0001;
    vec3 col = mix(sea, sky, smoothstep(-w, w, d));
    // Bright meniscus along the waterline
    col += uGlow * 0.55 * exp(-abs(d) / (w * 1.4));
    col += uGlow * 0.12 * exp(-abs(d) * 9.0);

    // Stacked layouts keep the picture inside the stage
    col = mix(uBg, col, mix(1.0, bandMask(), uBackdropBand));
    // A little grain stops the dark gradients banding
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(col + (grain - 0.5) / 200.0, 1.0);
  }
`;

// ── Ice ─────────────────────────────────────────────────────────────────────
// aBary marks the three corners of every triangle, so the shader can find the
// edges of each facet
export const iceVert = /* glsl */ `
  attribute vec3 aBary;
  varying vec3 vBary;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vBary = aBary;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const iceFrag = (count) => /* glsl */ `
  precision highp float;
  varying vec3 vBary;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  uniform vec3 uBg, uAccent, uAccentDark, uGlow, uWhite;
  uniform vec4 uItems[${count}]; // position of each tool, and how lit it is
  uniform vec4 uLight;           // the sinking light, and its brightness
  ${band}
  ${wave}
  ${noise}

  void main() {
    vec3 view = normalize(cameraPosition - vWorld);
    // Rough up the flat facets so they read as ice, not plastic
    vec3 bumps = vec3(
      noise3(vWorld * vec3(5.0, 2.2, 5.0)),
      noise3(vWorld * vec3(5.0, 2.2, 5.0) + 31.0),
      noise3(vWorld * vec3(5.0, 2.2, 5.0) + 67.0)) - 0.5;
    vec3 n = normalize(vNormalW + bumps * 0.42);

    float key = max(dot(n, normalize(vec3(-0.55, 0.75, 0.55))), 0.0);
    float fill = max(dot(n, normalize(vec3(0.8, 0.1, 0.5))), 0.0);
    float rim = pow(1.0 - max(dot(n, view), 0.0), 2.6);
    float strata = noise3(vec3(vWorld.x * 0.7, vWorld.y * 6.0, vWorld.z * 0.7));
    float grain = noise3(vWorld * 13.0);

    // Daylight side: snow on the slopes that face up, blue in the shade
    vec3 shade = mix(uAccent, uGlow, 0.45);
    vec3 air = mix(shade * 0.55, uWhite, 0.12 + 0.75 * key);
    air = mix(air, uWhite, smoothstep(0.35, 0.8, n.y) * 0.45);
    air *= 0.86 + 0.14 * strata + 0.08 * grain;
    air += uGlow * rim * 0.25;

    // Under the water: colour drains with depth
    float depth = max(-vWorld.y, 0.0);
    float fade = exp(-depth * 0.3);
    vec3 sea = mix(uBg * 0.9, uAccentDark, 0.35 + 0.65 * fade);
    sea *= 0.55 + 0.55 * key + 0.3 * fill;
    sea += uAccent * (0.4 * key + 0.16 * strata) * fade;
    sea += uGlow * rim * (0.12 + 0.35 * fade);
    // Ripples of light playing over the ice just below the surface
    float c = sin(vWorld.x * 5.0 + vWorld.y * 3.0 + uPhase * 9.0)
            + sin(vWorld.x * -3.4 + vWorld.y * 6.1 + vWorld.z * 4.0 - uPhase * 12.0);
    sea += uGlow * 0.3 * smoothstep(1.1, 2.0, c) * exp(-depth * 1.1);

    // Light from each tool soaks into the ice around it
    float soak = 0.0;
    float reach = 0.0;
    for (int i = 3; i < ${count}; i++) {
      vec3 v = vWorld - uItems[i].xyz;
      float d2 = dot(v, v);
      soak += uItems[i].w * exp(-d2 * 1.5);
      reach += uItems[i].w * exp(-d2 * 0.42);
    }
    vec3 lv = vWorld - uLight.xyz;
    float lamp = uLight.w * exp(-dot(lv, lv) * 1.6);
    // Mixed, not added, so the ice keeps its colour instead of blowing out
    sea = mix(sea, uAccent * (0.8 + 0.5 * key), 0.8 * min(reach, 1.0));
    sea = mix(sea, uGlow, 0.42 * min(soak, 1.0) + 0.5 * lamp);

    // Facet edges catch the light
    vec3 fw = fwidth(vBary);
    vec3 e = smoothstep(vec3(0.0), fw * 1.3, vBary);
    float edge = 1.0 - min(min(e.x, e.y), e.z);
    sea += uGlow * edge * (0.08 * fade + 0.3 * min(reach, 1.0) + 0.5 * lamp);
    air += uWhite * edge * 0.1;

    float d = vWorld.y - waveAt(vWorld.x);
    float w = fwidth(d) + 0.0001;
    vec3 col = mix(sea, air, smoothstep(-w, w, d));
    // Wet line where the water meets the ice
    col = mix(col, uWhite, 0.75 * exp(-abs(d) / (w * 1.6)));
    col += uGlow * 0.3 * exp(-abs(d) * 14.0);

    float a = bandMask();
    gl_FragColor = vec4(min(col, 1.0) * a, a);
  }
`;

// ── Glyph solids ────────────────────────────────────────────────────────────
export const solidVert = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const solidFrag = /* glsl */ `
  precision highp float;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  uniform vec3 uColour, uFrozen, uGlow;
  uniform float uLit;
  ${band}
  void main() {
    vec3 n = normalize(vNormalW);
    vec3 view = normalize(cameraPosition - vWorld);
    float key = max(dot(n, normalize(vec3(-0.45, 0.7, 0.75))), 0.0);
    float rim = pow(1.0 - max(dot(n, view), 0.0), 2.0);
    // Before its light arrives the glyph is a dim shape frozen in the ice
    vec3 frozen = uFrozen * (0.6 + 0.9 * key) + uGlow * rim * 0.14;
    vec3 lit = uColour * (0.62 + 0.5 * key) + uGlow * rim * 0.3;
    float a = bandMask();
    gl_FragColor = vec4(min(mix(frozen, lit, uLit), 1.0) * a, a);
  }
`;

// ── Labels ──────────────────────────────────────────────────────────────────
export const labelVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const labelFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tMap;
  uniform float uAlpha;
  ${band}
  void main() {
    gl_FragColor = texture2D(tMap, vUv) * uAlpha * bandMask();
  }
`;

// ── Fracture lines ──────────────────────────────────────────────────────────
// aBirth is the moment the light reaches that point, so the lines draw
// themselves. aSide runs -1 to 1 across the strip, aRun along it.
export const crackVert = /* glsl */ `
  attribute float aBirth;
  attribute float aSide;
  attribute float aRun;
  varying float vBirth;
  varying float vSide;
  varying float vRun;
  varying float vY;
  void main() {
    vBirth = aBirth;
    vSide = aSide;
    vRun = aRun;
    vY = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const crackFrag = /* glsl */ `
  precision highp float;
  varying float vBirth;
  varying float vSide;
  varying float vRun;
  varying float vY;
  uniform float uTime, uEbb, uFlow, uPhase;
  uniform vec3 uGlow, uWhite;
  ${band}
  void main() {
    float on = smoothstep(vBirth, vBirth + 0.25, uTime);
    float fresh = on * exp(-max(uTime - vBirth, 0.0) * 1.1);
    // Same sum as ebbAt() in the timeline: deepest lights go out first
    float e = clamp(uEbb * 1.5 - (vY + 5.0) / 5.0 * 0.5, 0.0, 1.0);
    on *= 1.0 - e * e * (3.0 - 2.0 * e);
    float x = abs(vSide);
    float core = smoothstep(0.24, 0.08, x);
    float halo = exp(-x * x * 7.0) * (1.0 - x);
    float pulse = pow(0.5 + 0.5 * sin(vRun * 5.0 - uPhase * 24.0), 10.0) * uFlow;
    float a = on * (core * 0.8 + halo * (0.3 + 0.7 * fresh + 0.9 * pulse)) * bandMask();
    vec3 col = mix(uGlow, uWhite, core * (0.45 + 0.55 * max(fresh, pulse)));
    gl_FragColor = vec4(col * a, a * 0.6);
  }
`;

// ── The sinking light ───────────────────────────────────────────────────────
export const lampFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uGlow, uWhite;
  uniform float uAlpha;
  ${band}
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float core = smoothstep(0.13, 0.05, r);
    float halo = pow(max(1.0 - r, 0.0), 3.0) * 0.7;
    float a = (core + halo) * uAlpha * bandMask();
    gl_FragColor = vec4(mix(uGlow, uWhite, core) * a, core * a);
  }
`;

// ── Drifting motes and bubbles ──────────────────────────────────────────────
// Each one rises a whole number of times per loop, so there is no jump
export const moteVert = /* glsl */ `
  attribute vec3 aSeed; // laps per loop, size, twinkle offset
  uniform float uPhase, uLap, uScale;
  varying float vA;
  void main() {
    const float FLOOR = -7.5;
    float k = fract((position.y - FLOOR) / -FLOOR + uLap * aSeed.x);
    vec3 p = vec3(position.x + 0.12 * sin(uPhase * 5.0 + aSeed.z), FLOOR - k * FLOOR, position.z);
    vA = smoothstep(0.0, 0.12, k) * smoothstep(1.0, 0.94, k)
       * (0.35 + 0.65 * (0.5 + 0.5 * sin(uPhase * 6.0 + aSeed.z)));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(aSeed.y * uScale / -mv.z, 1.5);
    gl_Position = projectionMatrix * mv;
  }
`;

export const moteFrag = /* glsl */ `
  precision highp float;
  varying float vA;
  uniform vec3 uGlow;
  ${band}
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.2, r) * vA * 0.5 * bandMask();
    gl_FragColor = vec4(uGlow * a, a * 0.3);
  }
`;
