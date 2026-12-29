// app/services/ai-email-triage/(heroScene)/emailTriageShaders.js
// GLSL for the two materials that canvas textures can't do: the glass prism
// and the beams of light.

export const prismVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`;

// Brighter where the glass turns away from the eye, plus one hard highlight
export const prismFrag = /* glsl */ `
  uniform vec3 uTint;
  uniform vec3 uLight;
  uniform float uFlare;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(vNormal);
    float facing = abs(dot(n, normalize(vView)));
    float rim = pow(1.0 - facing, 2.0);
    float spec = pow(max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0), 18.0);
    float alpha = 0.16 + 0.5 * rim + 0.6 * spec + 0.22 * uFlare;
    vec3 colour = mix(uTint, uLight, clamp(spec + 0.4 * rim + 0.3 * uFlare, 0.0, 1.0));
    gl_FragColor = vec4(colour, clamp(alpha, 0.0, 0.92));
  }
`;

export const beamVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// uDraw grows the beam from its start; pulses run along it in whole cycles,
// so the loop joins up
export const beamFrag = /* glsl */ `
  uniform vec3 uColour;
  uniform float uDraw;
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float drawn = 1.0 - smoothstep(uDraw - 0.04, uDraw + 0.001, vUv.x);
    float pulse = pow(0.5 + 0.5 * sin((vUv.x * 3.0 - uTime) * 6.2831), 6.0);
    float alpha = (pow(across, 2.0) * (0.45 + 0.4 * pulse) + pow(across, 10.0) * 0.4) * drawn;
    gl_FragColor = vec4(uColour, alpha * uStrength);
  }
`;
