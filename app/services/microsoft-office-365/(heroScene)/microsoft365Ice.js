// app/services/microsoft-office-365/(heroScene)/microsoft365Ice.js
// Builds the iceberg, the loose ice around it and the fracture lines that carry
// the light. Everything is generated from a few numbers, so there is no model
// file to download.

// Only the three.js classes used here
import { BufferAttribute, BufferGeometry, Raycaster, Vector3 } from "three";
// Wraps the tightest faceted skin around a set of points (ships with three.js)
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
// Joins the shards into one mesh, so the berg is a single draw call
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Tool positions, and when the light reaches each depth
import { ITEMS, hash, lerp, reachedAt } from "./microsoft365Timeline";

// Each shard is a stack of rings [height, half width, half depth, x, z]
const SHARDS = [
  // Main body, most of it under water
  [[0.28, 2.0, 1.25], [-0.5, 2.55, 1.6], [-1.7, 2.72, 1.75], [-3.0, 2.4, 1.6], [-4.3, 1.8, 1.25], [-5.2, 0.95, 0.7], [-5.75, 0.12, 0.1, 0.25]],
  // Peaks above the water: centre, left, right
  [[-0.6, 1.7, 1.45], [0.35, 1.25, 1.2], [1.5, 0.72, 0.62, 0.02], [2.4, 0.1, 0.1, 0.18, -0.15]],
  [[-0.5, 1.15, 1.3, -1.05, 0.1], [0.5, 0.8, 0.95, -1.05, 0.1], [1.42, 0.16, 0.16, -1.2]],
  [[-0.5, 1.15, 1.3, 1.1, 0.1], [0.5, 0.78, 0.95, 1.08, 0.1], [1.2, 0.2, 0.2, 1.28]],
  // Shoulders that break up the outline below
  [[-0.35, 0.5, 0.5, -2.35, -0.3], [-1.5, 0.85, 0.8, -2.25, -0.2], [-2.9, 0.2, 0.2, -2.3, -0.2]],
  [[-0.9, 0.35, 0.4, 2.5, -0.3], [-2.2, 0.85, 0.8, 2.15, -0.2], [-3.7, 0.2, 0.2, 2.0, -0.2]],
];

// Points around each ring, nudged off the circle so no two facets match
const shardPoints = (rings, seed, sides = 9) =>
  rings.flatMap(([y, rx, rz, cx = 0, cz = 0], r) =>
    Array.from({ length: sides }, (_, i) => {
      const n = seed * 97 + r * 31 + i * 7;
      const angle = ((i + hash(n) * 0.75 + (r % 2) * 0.5) / sides) * Math.PI * 2;
      const push = 0.86 + hash(n + 1) * 0.2;
      return new Vector3(
        cx + Math.cos(angle) * rx * push,
        y + (hash(n + 2) - 0.5) * 0.28,
        cz + Math.sin(angle) * rz * push,
      );
    }),
  );

// Gives every triangle its own corner markers, for the facet edges in the shader
const addCorners = (geometry) => {
  const count = geometry.getAttribute("position").count;
  const corners = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) corners[i * 3 + (i % 3)] = 1;
  geometry.setAttribute("aBary", new BufferAttribute(corners, 3));
  return geometry;
};

export const buildBerg = () => {
  const parts = SHARDS.map((rings, i) => new ConvexGeometry(shardPoints(rings, i + 1)));
  const berg = addCorners(mergeGeometries(parts));
  parts.forEach((part) => part.dispose());
  return berg;
};

// Loose ice on the surface: [x, z, size, bobs per loop]
export const FLOES = [
  [-3.4, 0.4, 0.2, 9],
  [3.5, 0.5, 0.26, 8],
  [4.6, -2.0, 0.55, 6],
  [5.6, -4.5, 0.5, 5],
  [6.6, -0.6, 0.24, 9],
];
export const buildFloe = (i) =>
  addCorners(
    new ConvexGeometry(
      shardPoints([[0.32, 0.45, 0.4], [-0.1, 1, 0.8], [-0.75, 0.6, 0.5], [-1.1, 0.15, 0.15]], 40 + i, 6),
    ),
  );

// Returns a function giving the front face of the ice at any (x, y)
export const frontFinder = (mesh) => {
  const ray = new Raycaster();
  const from = new Vector3();
  const towards = new Vector3(0, 0, -1);
  return (x, y) => {
    ray.set(from.set(x, y, 20), towards);
    return ray.intersectObject(mesh)[0]?.point.z ?? 0;
  };
};

// ── Fractures ───────────────────────────────────────────────────────────────

// A jagged line from a to b as [x, y] points
const jagged = (a, b, steps, wobble, seed) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps;
    const off = i === 0 || i === steps ? 0 : (hash(seed + i * 3.1) - 0.5) * wobble;
    return [a[0] + dx * k - (dy / len) * off, a[1] + dy * k + (dx / len) * off];
  });
};

// The trunk follows the sinking light. At each row a branch runs out to each
// tool, and short twigs fork off so it reads as cracked ice, not wiring.
const fracturePaths = () => {
  const deep = ITEMS.filter((item) => item.on !== null);
  const rows = [...new Set(deep.map((item) => item.y))].map((y) => y + 0.1);
  const paths = [];
  [0.35, ...rows].slice(0, -1).forEach((y, i) => {
    paths.push({
      points: jagged([0, y], [0, rows[i]], 7, 0.3, 10 + i * 20),
      birth: (p) => reachedAt(p[1]),
      width: 0.075,
    });
  });
  deep.forEach((item, i) => {
    const y = item.y + 0.1;
    const side = Math.sign(item.x);
    const start = item.on - 0.55;
    const end = item.x - side * 0.42;
    const points = jagged([0, y], [end, y], 5, 0.24, 100 + i * 17);
    const birth = (p) => start + Math.abs(p[0] / end) * 0.6;
    paths.push({ points, birth, width: 0.06 });
    // Twigs grow once the branch has passed
    [1, 2, 3].forEach((at) => {
      const root = points[at];
      const up = (at + i) % 2 ? 1 : -1;
      const tip = [root[0] + side * (0.12 + 0.12 * hash(i * 5 + at)), root[1] + up * (0.2 + 0.24 * hash(i * 9 + at))];
      const t0 = birth(root);
      paths.push({
        points: jagged(root, tip, 3, 0.1, 300 + i * 11 + at),
        birth: (p) => t0 + Math.abs(p[1] - root[1]) * 1.4,
        width: 0.035,
      });
    });
  });
  return paths;
};

// Turns the paths into flat strips lying just off the face of the ice
export const buildFractures = (frontAt) => {
  const position = [];
  const birth = [];
  const side = [];
  const run = [];
  const index = [];
  // Extra points along each line, so the strips follow the facets
  const subdivide = (points, n = 4) =>
    points.flatMap((p, i) =>
      i === points.length - 1
        ? [p]
        : Array.from({ length: n }, (_, k) => [
            lerp(p[0], points[i + 1][0], k / n),
            lerp(p[1], points[i + 1][1], k / n),
          ]),
    );

  fracturePaths().forEach((path) => {
    const points = subdivide(path.points);
    points.forEach((p, i) => {
      const before = points[Math.max(i - 1, 0)];
      const after = points[Math.min(i + 1, points.length - 1)];
      const dx = after[0] - before[0];
      const dy = after[1] - before[1];
      const len = Math.hypot(dx, dy) || 1;
      const base = position.length / 3;
      [-1, 1].forEach((s) => {
        const x = p[0] - (dy / len) * s * path.width;
        const y = p[1] + (dx / len) * s * path.width;
        position.push(x, y, frontAt(p[0], p[1]) + 0.04);
        birth.push(path.birth(p));
        side.push(s);
        run.push(Math.abs(p[0]) - p[1]);
      });
      if (i < points.length - 1) index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    });
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("aBirth", new BufferAttribute(new Float32Array(birth), 1));
  geometry.setAttribute("aSide", new BufferAttribute(new Float32Array(side), 1));
  geometry.setAttribute("aRun", new BufferAttribute(new Float32Array(run), 1));
  geometry.setIndex(index);
  return geometry;
};
