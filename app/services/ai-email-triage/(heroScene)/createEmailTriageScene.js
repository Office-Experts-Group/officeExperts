// app/services/ai-email-triage/(heroScene)/createEmailTriageScene.js
// three.js scene, loop and controls for the AI email triage hero. Loaded lazily
// by EmailTriageHeroScene.jsx once the page is idle, and never on phones. Each
// frame is drawn from storyAt(time), so the only state kept here is the clock.

// Only the three.js classes this scene uses
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ColorManagement,
  CubicBezierCurve3,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LinearSRGBColorSpace,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  Shape,
  Vector3,
  WebGLRenderer,
} from "three";

// Story, timing, layout and camera: pure functions of time
import {
  BEATS, FLYERS, FOV, INBOX_SIGN, LANES, LOOP, PILE, PLATE, PLATES, PRISM, READ, TRAY,
  beatAt, cameraAt, clamp01, flyer, hash, lerp, smooth, storyAt,
} from "./emailTriageTimeline";
// Canvas 2D surfaces
import { SCALE, createPainter } from "./emailTriageTextures";
// GLSL for the prism and beams
import * as SH from "./emailTriageShaders";

const HEAP = 20; // envelopes in the pile when the inbox is full
const BEAM_WIDTH = 0.2;
const MOTES = 160; // specks of light drifting behind everything
const FILED = 3; // envelopes that can be seen stacked in each tray

// ── Helpers ─────────────────────────────────────────────────────────────────

// Reads the --et-* colours set in emailTriageHero.module.scss
const readPalette = (root) => {
  const style = getComputedStyle(root);
  const names = ["mid", "surface", "edge", "white", "soft", "muted", "ink", "line", "lineStrong", "accent", "error", "success"];
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--et-${name}`).trim()]));
};

// The site font with a fallback chain. Read from a paragraph, because
// global.css sets the font on text elements rather than on the section. Waits
// for it to load, 1.5 s at most.
const loadFont = async (root) => {
  const family = getComputedStyle(root.querySelector("p")).fontFamily;
  const wait = ["700", "400"].map((weight) => document.fonts.load(`${weight} 40px ${family}`));
  await Promise.race([Promise.all(wait).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  return `${family}, system-ui, "Segoe UI", Arial, sans-serif`;
};

const point = ([x, y], z = 0) => new Vector3(x, y, z);

// A flat ribbon along a curve. uv.x runs along it, uv.y across it
const ribbon = (curve, width, steps = 48) => {
  const positions = [];
  const uvs = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const p = curve.getPoint(u);
    const tangent = curve.getTangent(u);
    const side = new Vector3(-tangent.y, tangent.x, 0).normalize().multiplyScalar(width / 2);
    positions.push(p.x + side.x, p.y + side.y, p.z, p.x - side.x, p.y - side.y, p.z);
    uvs.push(u, 1, u, 0);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setIndex(index);
  return geometry;
};

// ── Scene ───────────────────────────────────────────────────────────────────
export async function createEmailTriageScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Token colours go to the screen untouched
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const pal = readPalette(root);
  let font = await loadFont(root);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 80);

  // Everything that needs freeing when the visitor leaves the page
  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  const plane = track(new PlaneGeometry(1, 1));

  // A textured plane. order sets what draws on top, so depth testing is off
  const card = (order, parent = scene) => {
    const material = track(new MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false }));
    const mesh = new Mesh(plane, material);
    mesh.renderOrder = order;
    parent.add(mesh);
    return mesh;
  };

  // Puts a canvas on a plane and sizes the plane to match
  const textures = new Set();
  const texture = (image) => {
    const map = new CanvasTexture(image);
    map.colorSpace = NoColorSpace;
    map.anisotropy = 4;
    textures.add(map);
    return map;
  };
  const show = (mesh, map) => {
    mesh.material.map = map;
    mesh.material.needsUpdate = true;
    mesh.scale.set(map.image.width / SCALE, map.image.height / SCALE, 1);
  };

  const laneColour = [pal.error, pal.soft, pal.success, pal.muted];

  // ── Prism ──
  const triangle = new Shape();
  triangle.moveTo(-1.15, -0.95);
  triangle.lineTo(1.15, -0.95);
  triangle.lineTo(0, 1.25);
  triangle.closePath();
  const solid = track(new ExtrudeGeometry(triangle, { depth: 0.9, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }));
  solid.translate(0, 0, -0.45);
  const prismMaterial = track(
    new ShaderMaterial({
      vertexShader: SH.prismVert,
      fragmentShader: SH.prismFrag,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        uTint: { value: new Color(pal.accent) },
        uLight: { value: new Color(pal.white) },
        uFlare: { value: 0 },
      },
    }),
  );
  const prism = new Group();
  prism.position.set(PRISM.x, PRISM.y, 0);
  scene.add(prism);
  const body = new Mesh(solid, prismMaterial);
  body.renderOrder = 6;
  prism.add(body);
  const edges = new LineSegments(
    track(new EdgesGeometry(solid, 30)),
    track(new LineBasicMaterial({ color: pal.soft, transparent: true, opacity: 0.7 })),
  );
  edges.renderOrder = 7;
  prism.add(edges);
  const halo = card(0);
  halo.position.set(PRISM.x, PRISM.y, -1);

  // ── Beams: one white in, four coloured out ──
  const beam = (curve, colour, width) => {
    const material = track(
      new ShaderMaterial({
        vertexShader: SH.beamVert,
        fragmentShader: SH.beamFrag,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: DoubleSide,
        uniforms: {
          uColour: { value: new Color(colour) },
          uDraw: { value: 0 },
          uTime: { value: 0 },
          uStrength: { value: 1 },
        },
      }),
    );
    const mesh = new Mesh(track(ribbon(curve, width)), material);
    mesh.renderOrder = 1;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return material.uniforms;
  };

  const inCurve = new CubicBezierCurve3(
    point([PILE.x + 0.6, PILE.y + 0.3]),
    point([PILE.x + 1.6, PILE.y + 0.9]),
    point([PRISM.entry[0] - 0.8, PRISM.entry[1]]),
    point(PRISM.entry),
  );
  const outCurves = LANES.map(
    (lane) =>
      new CubicBezierCurve3(
        point(PRISM.exit),
        point([PRISM.exit[0] + 0.9, PRISM.exit[1]]),
        point([TRAY.x - TRAY.w / 2 - 0.9, lane.y]),
        point([TRAY.x - TRAY.w / 2, lane.y]),
      ),
  );
  const inBeam = beam(inCurve, pal.white, BEAM_WIDTH * 1.4);
  const outBeams = outCurves.map((curve, i) => beam(curve, laneColour[i], BEAM_WIDTH));

  // ── Trays ──
  const trays = LANES.map((lane) => {
    const group = new Group();
    group.position.set(TRAY.x, lane.y, 0);
    scene.add(group);
    const plate = card(2, group);
    const action = card(3, group);
    action.position.set(-TRAY.w / 2 + 0.22 + 1.6, -0.34, 0);
    const count = card(3, group);
    count.position.set(TRAY.w / 2 - 0.52, 0.22, 0);
    // Sorted envelopes stacking up in the tray, and a flash as they land
    const filed = Array.from({ length: FILED }, (_, k) => {
      const mesh = card(3 + k * 0.1, group);
      mesh.position.set(TRAY.w / 2 - 0.97 - (FILED - 1 - k) * 0.06, 0.2 + k * 0.025, 0);
      mesh.rotation.z = (k - 1) * 0.09;
      return mesh;
    });
    const flash = card(2.5, group);
    return { group, plate, action, count, filed, flash, drawn: -1 };
  });

  // ── Heap of unread mail ──
  const heap = Array.from({ length: HEAP }, (_, i) => {
    const mesh = card(4);
    // Lower envelopes land first and spread widest
    const level = i / (HEAP - 1);
    const home = {
      x: PILE.x + (hash(i) - 0.5) * (2 - level * 1.1),
      y: PILE.y - 1 + level * 1.75 + (hash(i + 40) - 0.5) * 0.25,
      turn: (hash(i + 80) - 0.5) * 0.7,
    };
    return { mesh, home };
  });
  // The in-tray under the heap, and pools of light it and the prism stand in
  const basket = card(4.5);
  basket.position.set(PILE.x, PILE.y - 1.55, 0);
  const pools = [PILE.x, PRISM.x].map((x, i) => {
    const pool = card(0.5);
    pool.position.set(x, i ? -1.35 : PILE.y - 1.95, -0.5);
    return pool;
  });

  // Specks of light, to give the sway some depth
  const moteGeometry = track(new BufferGeometry());
  const spots = new Float32Array(MOTES * 3);
  for (let i = 0; i < MOTES; i++) {
    spots.set([(hash(i + 200) - 0.5) * 13, (hash(i + 500) - 0.5) * 8, -1 - hash(i + 900) * 5], i * 3);
  }
  moteGeometry.setAttribute("position", new BufferAttribute(spots, 3));
  const motes = new Points(
    moteGeometry,
    track(new PointsMaterial({ color: pal.soft, size: 0.045, transparent: true, opacity: 0.45, depthWrite: false })),
  );
  scene.add(motes);

  const sign = card(5);
  sign.position.set(INBOX_SIGN.x, INBOX_SIGN.y, 0);
  let signDrawn = -1;

  // ── Mail in flight ──
  const flyers = Array.from({ length: FLYERS }, () => card(8));

  // ── The email that gets read, with its highlights and tag ──
  const read = new Group();
  scene.add(read);
  const sheet = card(10, read);
  const highlights = [0, 1].map(() => {
    const mesh = card(11, read);
    mesh.material.color.set(pal.soft);
    return mesh;
  });
  const tag = card(12, read);
  let marks = [];

  // ── Approach plates under the prism ──
  const plates = PLATES.map((_, i) => {
    const mesh = card(5);
    mesh.position.set(PLATE.x, PLATE.ys[i], 0);
    return mesh;
  });

  // ── Textures, redrawn if the site font arrives late ──
  let envelopes = [];
  let counts = new Map();
  let signs = new Map();
  let painter;
  const draw = () => {
    textures.forEach((map) => map.dispose());
    textures.clear();
    counts = new Map();
    signs = new Map();
    painter = createPainter({ pal, font });

    envelopes = laneColour.map((colour) => texture(painter.envelope(colour)));
    const unread = texture(painter.envelope(pal.accent));
    heap.forEach(({ mesh }) => show(mesh, unread));
    flyers.forEach((mesh) => show(mesh, unread));
    trays.forEach((tray, i) => {
      show(tray.plate, texture(painter.tray(LANES[i], laneColour[i], TRAY.w, TRAY.h)));
      show(tray.action, texture(painter.action(LANES[i].action)));
      tray.drawn = -1;
      tray.filed.forEach((mesh) => {
        show(mesh, envelopes[i]);
        mesh.scale.multiplyScalar(0.25);
      });
    });
    signDrawn = -1;
    const email = painter.card(READ.w, READ.h);
    marks = email.marks;
    show(sheet, texture(email.canvas));
    show(tag, texture(painter.tag()));
    plates.forEach((mesh, i) => show(mesh, texture(painter.plate(PLATES[i], PLATE.w, PLATE.h))));
    show(basket, texture(painter.basket()));
    const light = texture(painter.glow());
    show(halo, light);
    pools.forEach((pool) => {
      show(pool, light);
      pool.scale.set(4.2, 0.7, 1);
      pool.material.opacity = 0.3;
    });
  };

  // Number textures are drawn once each and reused every loop
  const cached = (cache, value, paint) => {
    if (!cache.has(value)) cache.set(value, texture(paint(value)));
    return cache.get(value);
  };

  // ── Layout: CSS sizes the stage, the camera frames whatever it is given ──
  let aspect = 1;
  const measure = () => {
    const outer = root.getBoundingClientRect();
    const boxed = stage.getBoundingClientRect();
    const W = Math.max(1, outer.width);
    const H = Math.max(1, outer.height);
    const w = Math.max(1, boxed.width);
    const h = Math.max(1, boxed.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 1025 ? 1.5 : 2));
    renderer.setSize(W, H, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.setViewOffset(w, h, -(boxed.left - outer.left), -(boxed.top - outer.top), W, H);
  };

  // ── One frame ──
  const apply = (s) => {
    const turn = (s.t / LOOP) * Math.PI * 2;
    const view = cameraAt(s, aspect);
    camera.position.set(...view.pos);
    camera.lookAt(...view.target);

    // Everything else steps back while the email is being read
    const dim = 1 - 0.72 * s.reading;

    prism.rotation.y = 0.35 * Math.sin(turn * 2);
    prismMaterial.uniforms.uFlare.value = s.flare;
    halo.scale.setScalar(3.6 + 1.4 * s.flare);
    halo.material.opacity = (0.16 + 0.3 * s.flare) * dim;
    edges.material.opacity = 0.7 * dim;
    prism.visible = true;

    // Whole cycles per loop, so the pulses join up
    const pulse = (s.t / LOOP) * 24;
    inBeam.uDraw.value = s.inBeam;
    inBeam.uTime.value = pulse;
    inBeam.uStrength.value = s.inBeam;
    outBeams.forEach((uniforms, i) => {
      uniforms.uDraw.value = s.lanes[i].beam;
      uniforms.uTime.value = pulse;
      uniforms.uStrength.value = dim;
    });

    trays.forEach((tray, i) => {
      const state = s.lanes[i];
      tray.plate.material.opacity = lerp(0.62, 1, state.shown) * dim;
      tray.action.material.opacity = state.action * dim;
      tray.count.material.opacity = state.shown * dim;
      tray.group.position.x = TRAY.x + 0.12 * (state.action - 1) * (1 - s.done);
      tray.filed.forEach((mesh, k) => {
        mesh.visible = state.count > k && state.shown > 0;
        mesh.material.opacity = state.shown * dim;
      });
      // Lights up for a moment each time an envelope arrives
      const hit = Math.max(0, ...Array.from({ length: FLYERS }, (_, n) => {
        const { lane, p } = flyer(n, s.t);
        return lane === i && p > 0.9 && p < 1 ? Math.sin(((p - 0.9) / 0.1) * Math.PI) : 0;
      }));
      tray.flash.visible = hit > 0;
      tray.flash.scale.set(TRAY.w * 1.25, TRAY.h * 1.5, 1);
      tray.flash.material.opacity = 0.35 * hit;
      if (tray.flash.material.map !== halo.material.map) {
        tray.flash.material.map = halo.material.map;
        tray.flash.material.needsUpdate = true;
      }
      if (state.count !== tray.drawn) {
        tray.drawn = state.count;
        show(tray.count, cached(counts, state.count, painter.count));
      }
    });

    if (s.unread !== signDrawn) {
      signDrawn = s.unread;
      show(sign, cached(signs, s.unread, painter.sign));
    }
    sign.material.opacity = dim;
    basket.material.opacity = dim;
    motes.position.y = 0.18 * Math.sin(turn * 2);

    heap.forEach(({ mesh, home }, i) => {
      // How far this envelope has arrived, from 0 (not here) to 1 (settled)
      const here = smooth(clamp01(s.fill * HEAP - i));
      mesh.visible = here > 0.01;
      mesh.position.set(home.x, home.y + (1 - here) * 1.4 + 0.015 * Math.sin(turn * 8 + i), 0);
      mesh.rotation.z = home.turn * (2 - here);
      mesh.material.opacity = here;
      mesh.material.color.setScalar(dim);
    });

    flyers.forEach((mesh, i) => {
      const { lane, p } = flyer(i, s.t);
      mesh.visible = p > 0 && p < 1;
      if (!mesh.visible) return;
      const before = p < 0.5;
      const q = smooth(before ? p * 2 : (p - 0.5) * 2);
      const at = (before ? inCurve : outCurves[lane]).getPoint(q);
      mesh.position.copy(at);
      // Shrinks into the prism and grows back out wearing its category colour
      const size = before ? lerp(0.75, 0.18, q * q) : lerp(0.18, 0.55, Math.min(1, q * 2));
      const map = before ? heap[0].mesh.material.map : envelopes[lane];
      if (mesh.material.map !== map) mesh.material.map = map;
      mesh.scale.set(1.6 * size, 1.02 * size, 1);
      mesh.rotation.z = (before ? 1 - q : 0) * (hash(i) - 0.5) * 0.9;
      mesh.material.opacity = before ? 1 : 1 - smooth(clamp01((q - 0.82) / 0.18));
    });

    // The read email
    const { rise, send, highlight, alpha } = s.card;
    read.visible = alpha > 0;
    if (read.visible) {
      const from = [PILE.x, PILE.y + 0.4];
      const at = send > 0 ? [lerp(READ.x, PRISM.entry[0], send), lerp(READ.y, PRISM.entry[1], send)] : [lerp(from[0], READ.x, rise), lerp(from[1], READ.y, rise)];
      read.position.set(at[0], at[1], 0.6 * rise * (1 - send));
      read.scale.setScalar(lerp(0.3, 1, rise) * lerp(1, 0.08, send));
      sheet.material.opacity = 1;
      highlights.forEach((mesh, i) => {
        const mark = marks[i];
        const grown = clamp01(highlight * 2 - i) * mark.w;
        mesh.visible = grown > 0.01;
        // Card units run from the top left, the group from its centre
        mesh.position.set(mark.x - READ.w / 2 + grown / 2, READ.h / 2 - mark.y, 0);
        mesh.scale.set(grown, mark.h, 1);
        mesh.material.opacity = 0.38;
      });
      const stamp = s.card.tag;
      tag.visible = stamp > 0;
      tag.position.set(-READ.w / 2 + 1.55, -READ.h / 2 + 0.34, 0);
      const over = 1 + 0.35 * (1 - stamp);
      tag.scale.set(2.5 * over, 0.56 * over, 1);
      tag.material.opacity = stamp;
    }

    plates.forEach((mesh, i) => {
      const on = s.plates[i];
      mesh.visible = on > 0;
      mesh.material.opacity = on;
      mesh.position.y = PLATE.ys[i] - 0.25 * (1 - on);
    });
  };

  // ── Clock ──
  let time = reducedMotion ? BEATS[0].still : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let lastBeat = -1;

  const render = () => {
    apply(storyAt(time));
    renderer.render(scene, camera);
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat(beat);
    }
    const { start, end } = BEATS[beat];
    onProgress(beat, clamp01(((time % LOOP) - start) / (end - start)));
  };

  const frame = (now) => {
    raf = 0;
    // Capped, so coming back to the tab never skips part of the story
    time = (time + (last ? Math.min(0.05, (now - last) / 1000) : 0)) % LOOP;
    last = now;
    render();
    schedule();
  };
  const schedule = () => {
    if (!raf && playing && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  // Sleeps while off screen or in a hidden tab
  const inView = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  });
  inView.observe(root);
  const onVisibility = () => (document.hidden ? stop() : schedule());
  document.addEventListener("visibilitychange", onVisibility);

  const resizer = new ResizeObserver(() => {
    measure();
    render();
  });
  resizer.observe(root);
  resizer.observe(stage);

  const onFonts = async () => {
    font = await loadFont(root);
    draw();
    render();
  };
  document.fonts.addEventListener("loadingdone", onFonts);

  const seek = (t) => {
    time = t;
    last = 0;
    render();
  };

  draw();
  measure();
  render();
  schedule();

  return {
    play() {
      playing = true;
      schedule();
    },
    pause() {
      playing = false;
      stop();
    },
    isPlaying: () => playing,
    jumpTo: (beat) => seek(reducedMotion ? BEATS[beat].still : BEATS[beat].jump),
    seek,
    dispose() {
      playing = false;
      stop();
      inView.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts.removeEventListener("loadingdone", onFonts);
      textures.forEach((map) => map.dispose());
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
