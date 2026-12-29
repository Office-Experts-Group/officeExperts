// app/services/microsoft-office-365/(heroScene)/microsoft365Glyphs.js
// The nine solid 3D symbols set into the iceberg, one per tool. They are drawn
// from simple shapes (no Microsoft logos). Each builder returns an optional
// function that moves its parts: work runs 0 to 1 as the tool switches on, and
// turn is the loop position in radians, for small movements that never stop.

// Only the three.js classes used here
import { ExtrudeGeometry, Mesh, Shape, SphereGeometry } from "three";
// Blending helpers shared with the story
import { clamp01, lerp, smooth } from "./microsoft365Timeline";

const BEVEL = 0.014;

// Rounded rectangle centred on 0,0
const roundedShape = (w, h, r) => {
  const x = w / 2;
  const y = h / 2;
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};

// Four-pointed spark with curved sides
const sparkShape = (r) => {
  const c = r * 0.16;
  const s = new Shape();
  s.moveTo(0, r);
  s.quadraticCurveTo(c, c, r, 0);
  s.quadraticCurveTo(c, -c, 0, -r);
  s.quadraticCurveTo(-c, -c, -r, 0);
  s.quadraticCurveTo(-c, c, 0, r);
  return s;
};

const cloudShape = () => {
  const s = new Shape();
  s.moveTo(-0.22, -0.13);
  s.lineTo(0.22, -0.13);
  s.absarc(0.22, 0, 0.13, -Math.PI / 2, Math.PI * 0.42);
  s.absarc(0.03, 0.1, 0.19, Math.PI * 0.08, Math.PI * 0.86);
  s.absarc(-0.22, 0, 0.13, Math.PI * 0.55, Math.PI * 1.5);
  return s;
};

// material(kind) returns the shared material for "white", "glow" or "deep".
// track() remembers each geometry so the scene can free it.
export const createGlyphBuilder = (track) => {
  const extrude = (shape, depth) =>
    track(
      new ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: BEVEL,
        bevelSize: BEVEL,
        bevelSegments: 2,
        curveSegments: 10,
      }),
    );

  return (key, group, material) => {
    const add = (geometry, kind, x = 0, y = 0, z = 0) => {
      const mesh = new Mesh(geometry, material(kind));
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    };
    const slab = (kind, w, h, d, x, y, z, r = Math.min(w, h) * 0.2) =>
      add(extrude(roundedShape(w, h, r), d), kind, x, y, z);

    const builders = {
      // A page with lines of text
      word: () => {
        slab("white", 0.46, 0.6, 0.07, 0, 0, 0, 0.05);
        [0.17, 0.06, -0.05].forEach((y) => slab("deep", 0.3, 0.035, 0.02, 0, y, 0.09));
        slab("deep", 0.17, 0.035, 0.02, -0.065, -0.16, 0.09);
      },

      // A sheet of cells with a header row
      excel: () => {
        [0, 1, 2].forEach((row) =>
          [0, 1, 2].forEach((col) =>
            slab(row === 0 ? "deep" : "white", 0.16, 0.16, 0.08, (col - 1) * 0.205, (1 - row) * 0.205, 0, 0.03),
          ),
        );
      },

      // An envelope
      outlook: () => {
        slab("white", 0.66, 0.46, 0.07, 0, 0, 0, 0.05);
        [-1, 1].forEach((s) => {
          const fold = slab("deep", 0.37, 0.035, 0.02, s * 0.145, 0.075, 0.09);
          fold.rotation.z = s * 0.66;
        });
      },

      // One step branching to two, with a job travelling through
      automate: () => {
        slab("white", 0.23, 0.23, 0.08, -0.25, 0, 0, 0.06);
        slab("glow", 0.23, 0.23, 0.08, 0.25, 0.19, 0, 0.06);
        slab("glow", 0.23, 0.23, 0.08, 0.25, -0.19, 0, 0.06);
        slab("white", 0.16, 0.04, 0.03, -0.07, 0, 0.02);
        slab("white", 0.04, 0.42, 0.03, 0.02, 0, 0.02);
        [1, -1].forEach((s) => slab("white", 0.12, 0.04, 0.03, 0.08, s * 0.19, 0.02));
        const job = add(track(new SphereGeometry(0.055, 16, 12)), "white", 0, 0, 0.13);
        return (work, turn) => {
          const lap = (turn / (Math.PI * 2)) * 16;
          const k = lap % 1;
          const way = Math.floor(lap) % 2 ? -1 : 1;
          job.position.x = lerp(-0.25, 0.25, k);
          job.position.y = way * 0.19 * smooth(clamp01((k - 0.4) / 0.3));
          job.scale.setScalar(Math.max(Math.sin(Math.PI * k) * work, 0.001));
        };
      },

      // A phone with an app on it
      apps: () => {
        slab("white", 0.38, 0.66, 0.07, 0, 0, 0, 0.07);
        slab("deep", 0.3, 0.52, 0.012, 0, 0.01, 0.085, 0.03);
        const parts = [
          slab("white", 0.22, 0.07, 0.02, 0, 0.18, 0.11),
          slab("glow", 0.1, 0.1, 0.02, -0.06, 0.05, 0.11),
          slab("glow", 0.1, 0.1, 0.02, 0.06, 0.05, 0.11),
          slab("white", 0.22, 0.07, 0.02, 0, -0.16, 0.11),
        ];
        return (work) =>
          parts.forEach((part, i) => part.scale.setScalar(Math.max(smooth(clamp01(work * 2.2 - i * 0.35)), 0.001)));
      },

      // A folder with pages sliding up out of it
      sharepoint: () => {
        slab("deep", 0.24, 0.12, 0.04, -0.17, 0.17, -0.02, 0.04);
        slab("deep", 0.6, 0.38, 0.04, 0, -0.02, -0.02, 0.05);
        const pages = [
          slab("glow", 0.42, 0.36, 0.02, 0.05, 0, 0.045, 0.03),
          slab("white", 0.42, 0.36, 0.02, -0.03, 0, 0.09, 0.03),
        ];
        slab("glow", 0.6, 0.32, 0.04, 0, -0.12, 0.14, 0.05);
        return (work) => {
          pages[0].position.y = lerp(-0.08, 0.17, work);
          pages[1].position.y = lerp(-0.08, 0.1, work);
        };
      },

      // A column chart that grows
      powerbi: () => {
        const heights = [0.22, 0.38, 0.3, 0.56];
        const bars = heights.map((h, i) => {
          const bar = slab(i === 3 ? "white" : "glow", 0.12, h, 0.09, (i - 1.5) * 0.165, 0, 0, 0.03);
          bar.geometry.translate(0, h / 2, 0); // grow from the base
          bar.position.y = -0.27;
          return bar;
        });
        slab("white", 0.68, 0.03, 0.09, 0, -0.32, 0);
        return (work, turn) =>
          bars.forEach((bar, i) => {
            const breathe = 1 + 0.07 * Math.sin(turn * 6 + i * 1.7);
            bar.scale.y = lerp(0.45, 1, smooth(clamp01(work * 1.8 - i * 0.22))) * breathe;
          });
      },

      // A large spark and two small ones
      copilot: () => {
        const sparks = [
          [add(extrude(sparkShape(0.33), 0.07), "white", -0.05, -0.03, 0), 0],
          [add(extrude(sparkShape(0.14), 0.05), "glow", 0.25, 0.23, 0.02), 1.2],
          [add(extrude(sparkShape(0.09), 0.05), "glow", 0.27, -0.24, 0.02), 2.6],
        ];
        return (work, turn) =>
          sparks.forEach(([spark, offset]) => {
            spark.scale.setScalar(lerp(0.75, 1, work) * (1 + 0.08 * work * Math.sin(turn * 10 + offset)));
            spark.rotation.y = 0.35 * Math.sin(turn * 5 + offset);
          });
      },

      // A cloud over two servers
      azure: () => {
        const cloud = add(extrude(cloudShape(), 0.1), "white", 0, 0.08, 0);
        [-0.17, -0.29].forEach((y) => {
          slab("deep", 0.44, 0.075, 0.09, 0, y, 0, 0.025);
          slab("glow", 0.05, 0.025, 0.02, -0.15, y, 0.11);
          slab("glow", 0.16, 0.02, 0.02, 0.09, y, 0.11);
        });
        return (work, turn) => {
          cloud.position.y = 0.08 + 0.05 * work + 0.018 * Math.sin(turn * 7);
        };
      },
    };
    return builders[key]();
  };
};
