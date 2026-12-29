// app/services/online-solutions/(heroScene)/onlineSolutionsShaders.js
// GLSL for the panels and the data pulses.

export const PANEL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Blueprint to build: the line drawing sweeps on from the top left, then the
// finished surface rises over it from the bottom with a bright leading edge.
// uSwap changes the finished surface from uFill to uNext (textures are
// premultiplied).
export const PANEL_FRAGMENT = /* glsl */ `
  uniform sampler2D uWire;
  uniform sampler2D uFill;
  uniform sampler2D uNext;
  uniform float uLines;
  uniform float uBuild;
  uniform float uSwap;
  uniform float uAlpha;
  uniform vec3 uEdge;
  varying vec2 vUv;

  void main() {
    float diagonal = (vUv.x + 1.0 - vUv.y) * 0.5;
    vec4 wire = texture2D(uWire, vUv) * step(diagonal, uLines * 1.02);

    // The next screen wipes across from the left
    float swapped = step(vUv.x, uSwap * 1.02);
    vec4 solid = mix(texture2D(uFill, vUv), texture2D(uNext, vUv), swapped);

    float front = uBuild * 1.08;
    float built = step(vUv.y, front) * step(0.001, uBuild);
    vec4 colour = mix(wire, solid, built);

    float edge = smoothstep(0.025, 0.0, abs(vUv.y - front)) * step(0.001, uBuild) * step(uBuild, 0.999);
    float seam = smoothstep(0.012, 0.0, abs(vUv.x - uSwap * 1.02)) * step(0.001, uSwap) * step(uSwap, 0.99) * built;
    colour += vec4(uEdge, 1.0) * max(edge, seam) * solid.a;

    gl_FragColor = colour * uAlpha;
  }
`;

export const PULSE_VERTEX = /* glsl */ `
  uniform float uSize;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

// A soft round dot (premultiplied)
export const PULSE_FRAGMENT = /* glsl */ `
  uniform vec3 uColour;
  uniform float uAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.2, d) * uAlpha;
    gl_FragColor = vec4(uColour * a, a);
  }
`;
