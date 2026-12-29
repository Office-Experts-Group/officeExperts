// app/services/copilot/(heroScene)/copilotParticles.js
// The signature effect: thousands of points that swirl in a cloud and condense
// into an answer. Target positions and colours are sampled from the pixels of
// each answer drawing, so the particles settle exactly onto the crisp text.

import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { CARD, LOOP } from "./copilotTimeline";

export const COUNT = 4200;

// uGather 0 is the loose cloud, 1 is the finished shape. Each point leaves at
// its own moment (aSeed.x) and bows outwards on the way
const vertex = /* glsl */ `
  attribute vec3 aCloud;
  attribute vec3 aColour;
  attribute vec3 aSeed;
  uniform float uGather;
  uniform float uTurn;
  uniform float uPixel;
  varying vec3 vColour;
  varying float vAlpha;

  void main() {
    float p = smoothstep(0.0, 1.0, clamp(uGather * 1.6 - aSeed.x * 0.6, 0.0, 1.0));
    // Whole turns per loop, so the cloud joins up at the restart
    float angle = aCloud.x + uTurn * (3.0 + floor(aSeed.y * 3.0));
    vec3 cloud = vec3(cos(angle) * aCloud.y * 1.35, sin(angle) * aCloud.y * 0.8 + ${CARD.y.toFixed(2)}, aCloud.z);
    vec3 at = mix(cloud, position, p);
    at.z += sin(p * 3.14159) * (aSeed.z - 0.5) * 2.4;
    vec4 view = modelViewMatrix * vec4(at, 1.0);
    gl_Position = projectionMatrix * view;
    // Smaller once settled, so letter shapes stay crisp
    gl_PointSize = mix(0.055 + aSeed.y * 0.05, 0.036, p) * uPixel / -view.z;
    vColour = aColour;
    vAlpha = mix(0.35 + aSeed.z * 0.4, 1.0, p);
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColour;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColour, vAlpha * uOpacity * smoothstep(0.5, 0.25, d));
  }
`;

// Repeatable pseudo-random number from 0 to 1
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Picks COUNT coloured pixels, evenly spread, from an answer drawing
export const sample = (canvas) => {
  const { width, height } = canvas;
  const data = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  const solid = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 120) solid.push((y * width + x) * 4);
    }
  }
  const positions = new Float32Array(COUNT * 3);
  const colours = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT && solid.length; i++) {
    // Shuffled pick, so neighbouring points do not travel together
    const at = solid[Math.floor(hash(i + 7) * solid.length)];
    const x = (at / 4) % width;
    const y = Math.floor(at / 4 / width);
    positions.set([(x / width - 0.5) * CARD.w, CARD.y + (0.5 - y / height) * CARD.h, 0], i * 3);
    colours.set([data[at] / 255, data[at + 1] / 255, data[at + 2] / 255], i * 3);
  }
  return { positions, colours };
};

export const createParticles = () => {
  const cloud = new Float32Array(COUNT * 3); // angle, radius, depth
  const seeds = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    cloud.set([hash(i) * Math.PI * 2, 0.5 + Math.sqrt(hash(i + 1)) * 2.3, (hash(i + 2) - 0.5) * 1.6], i * 3);
    seeds.set([hash(i + 3), hash(i + 4), hash(i + 5)], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(COUNT * 3), 3));
  geometry.setAttribute("aColour", new BufferAttribute(new Float32Array(COUNT * 3), 3));
  geometry.setAttribute("aCloud", new BufferAttribute(cloud, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 3));

  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { uGather: { value: 0 }, uTurn: { value: 0 }, uPixel: { value: 1 }, uOpacity: { value: 1 } },
  });
  const points = new Points(geometry, material);
  points.renderOrder = 3;
  points.frustumCulled = false;

  return {
    points,
    // Swapped only while the points are in the cloud, so nothing jumps
    setShape({ positions, colours }) {
      geometry.attributes.position.array.set(positions);
      geometry.attributes.aColour.array.set(colours);
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aColour.needsUpdate = true;
    },
    update({ t, gather, content }, pixel) {
      material.uniforms.uGather.value = gather;
      material.uniforms.uTurn.value = (t / LOOP) * Math.PI * 2;
      material.uniforms.uPixel.value = pixel;
      material.uniforms.uOpacity.value = 1 - content;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
};
