// app/services/microsoft-power-platform/ai-with-power-platform/(heroScene)/aiPowerPlatformShaders.js
// GLSL for the island scene. Solid objects use one soft "clay" shader so the
// whole island reads as one made thing; the dome, beams and agent glow are
// additive light. Colours always arrive as uniforms from globals.scss tokens.

// World-space normal, view vector and camera depth for lit solids
const LIT_VERTEX = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vWorld;
  varying float vDepth;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * w;
    vWorld = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - w.xyz);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// ── Backdrop: dark stage, radial lift behind the stage, one cool glow ──────
export const backdropShader = {
  vertex: /* glsl */ `
    void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
  `,
  fragment: /* glsl */ `
    uniform vec2 uLift;
    uniform float uLiftR;
    uniform vec2 uGlow;
    uniform float uGlowR;
    uniform vec3 uBg;
    uniform vec3 uMid;
    uniform vec3 uGlowCol;
    float rand(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 p = gl_FragCoord.xy;
      float lift = 1.0 - smoothstep(0.0, uLiftR, distance(p, uLift));
      vec3 c = mix(uBg, uMid, lift * 0.85);
      float glow = 1.0 - smoothstep(0.0, uGlowR, distance(p, uGlow));
      c += uGlowCol * 0.07 * glow * glow;
      c += (rand(p) - 0.5) / 255.0; // dithering against banding
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

// ── Clay: soft key light, a cool rim and depth fog towards the stage ──────
// uGlow lights an object up in the accent when the agent is using it
export const clayShader = {
  vertex: LIT_VERTEX,
  fragment: /* glsl */ `
    uniform vec3 uColour;
    uniform vec3 uGlowCol;
    uniform vec3 uRim;
    uniform vec3 uBg;
    uniform vec3 uLight;
    uniform float uGlow;
    uniform float uFogNear;
    uniform float uFogFar;
    varying vec3 vN;
    varying vec3 vV;
    varying vec3 vWorld;
    varying float vDepth;
    void main() {
      vec3 n = normalize(vN);
      float dif = max(dot(n, normalize(uLight)), 0.0);
      float rim = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0);
      vec3 c = uColour * (0.45 + 0.55 * dif) + uRim * rim * 0.22;
      c = mix(c, uGlowCol, uGlow * 0.7) + uGlowCol * uGlow * 0.18;
      c = mix(c, uBg, smoothstep(uFogNear, uFogFar, vDepth) * 0.5);
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

// ── Island top: dark surface, dot lattice and pools of light under the
// stations the agent is using ──────────────────────────────────────────────
export const floorShader = {
  vertex: LIT_VERTEX,
  fragment: /* glsl */ `
    uniform vec3 uSurface;
    uniform vec3 uMid;
    uniform vec3 uGlowCol;
    uniform vec3 uDot;
    uniform vec3 uBg;
    uniform float uRadius;
    uniform vec4 uPools[7];  // x, z, radius, strength
    uniform float uFogNear;
    uniform float uFogFar;
    varying vec3 vWorld;
    varying float vDepth;
    void main() {
      vec2 p = vWorld.xz;
      float r = length(p) / uRadius;
      vec3 c = mix(uMid, uSurface, smoothstep(0.0, 1.0, r));
      float px = length(fwidth(p));
      vec2 f = abs(fract(p / 0.32 - 0.5) - 0.5) * 0.32;
      float dotA = (1.0 - smoothstep(0.012, 0.012 + px, length(f))) * (1.0 - smoothstep(0.7, 1.0, r));
      c = mix(c, uDot, dotA * 0.18);
      float pool = 0.0;
      for (int i = 0; i < 7; i++) {
        float d = distance(p, uPools[i].xy) / uPools[i].z;
        pool += (1.0 - smoothstep(0.0, 1.0, d)) * uPools[i].w;
      }
      c += uGlowCol * pool * 0.32;
      c += uDot * smoothstep(0.965, 0.99, r) * 0.1; // faint lit edge
      c = mix(c, uBg, smoothstep(uFogNear, uFogFar, vDepth) * 0.5);
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

// ── Dome: the tenant boundary. Glass that only shows at its edges, with a
// ripple where something from outside passes through ─────────────────────
export const domeShader = {
  vertex: LIT_VERTEX,
  fragment: /* glsl */ `
    uniform vec3 uColour;
    uniform vec3 uEdge;
    uniform vec4 uRipple;   // hit point (xyz) and progress (w)
    varying vec3 vN;
    varying vec3 vV;
    varying vec3 vWorld;
    float bump01(float x) { return sin(3.14159265 * clamp(x, 0.0, 1.0)); }
    void main() {
      vec3 n = normalize(vN);
      float f = pow(1.0 - abs(dot(n, normalize(vV))), 2.6);
      float a = 0.012 + 0.22 * f;
      float k = uRipple.w;
      float ang = acos(clamp(dot(normalize(vWorld), normalize(uRipple.xyz)), -1.0, 1.0));
      float ring = (1.0 - smoothstep(0.0, 0.05, abs(ang - k * 0.9))) * (1.0 - k) * step(0.001, k);
      float spot = (1.0 - smoothstep(0.0, 0.18, ang)) * bump01(k);
      a += ring * 0.55 + spot * 0.35;
      vec3 c = mix(uColour, uEdge, f * 0.6 + ring);
      gl_FragColor = vec4(c * a, a);
    }
  `,
};

// ── Beam: draws on from the agent, then pulses carry data back to it ──────
export const beamShader = {
  vertex: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: /* glsl */ `
    uniform vec3 uColour;
    uniform vec3 uHot;
    uniform float uP;       // how far it has drawn (0..1)
    uniform float uA;       // overall alpha
    uniform float uFlow;    // data flowing back (0..1)
    uniform float uTime;
    uniform float uBlocked; // flash at the tip when permissions stop it
    varying vec2 vUv;
    void main() {
      float drawn = 1.0 - smoothstep(uP - 0.015, uP, vUv.x);
      float w = fract(vUv.x * 3.0 + uTime * 1.4);
      float pulse = smoothstep(0.82, 1.0, w) * uFlow;
      float tip = (1.0 - smoothstep(0.0, 0.06, abs(uP - vUv.x))) * step(0.001, uP);
      vec3 c = mix(uColour, uHot, pulse + tip * 0.6 + uBlocked * tip);
      float a = drawn * uA * (0.75 + pulse * 0.9 + tip * 0.8 + uBlocked * tip * 1.2);
      gl_FragColor = vec4(c * a, a);
    }
  `,
};

// ── The agent: a glowing orb, brighter when it thinks and answers ─────────
export const orbShader = {
  vertex: LIT_VERTEX,
  fragment: /* glsl */ `
    uniform vec3 uDeep;
    uniform vec3 uBright;
    uniform vec3 uHot;
    uniform float uGlow;
    uniform float uTime;
    varying vec3 vN;
    varying vec3 vV;
    varying vec3 vWorld;
    void main() {
      vec3 n = normalize(vN);
      float facing = max(dot(n, normalize(vV)), 0.0);
      float f = pow(1.0 - facing, 2.0);
      float bands = 0.5 + 0.5 * sin(vWorld.y * 18.0 - uTime * 3.0);
      vec3 c = mix(uDeep, uBright, f + 0.25 * bands * uGlow);
      c = mix(c, uHot, pow(facing, 6.0) * 0.35 * uGlow);
      gl_FragColor = vec4(c * (0.85 + 0.35 * uGlow), 1.0);
    }
  `,
};

// ── Plain additive colour (agent rings) ───────────────────────────────────
export const glowLineShader = {
  vertex: /* glsl */ `
    void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragment: /* glsl */ `
    uniform vec3 uColour;
    uniform float uA;
    void main() { gl_FragColor = vec4(uColour * uA, uA); }
  `,
};

// ── Soft shadow under the floating island ─────────────────────────────────
export const shadowShader = {
  vertex: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: /* glsl */ `
    uniform float uA;
    varying vec2 vUv;
    void main() {
      float d = length(vUv - 0.5) * 2.0;
      float a = (1.0 - smoothstep(0.2, 1.0, d)) * uA;
      gl_FragColor = vec4(0.0, 0.0, 0.0, a);
    }
  `,
};
