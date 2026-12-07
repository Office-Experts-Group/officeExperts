// utils/wordScene/createWordScene.js
// Builds the three.js scene for the Microsoft Word hero and runs the loop.
// Covers layout and camera fitting, the camera orbit, drawing each frame,
// pausing, jumping to a step, and stopping while the hero is off screen or the
// tab is hidden. Every element is a pure function of story time t, so pausing,
// jumping, looping and reduced-motion stills need no extra state.
// Loaded lazily by WordHeroScene.jsx after the page is idle.

// three.js: the only added package
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  ColorManagement,
  Color,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
// Story data, timing and easing helpers
import {
  BEATS,
  CAMERA,
  CARDS,
  CHAOS,
  DOCS,
  DOC_TIMING,
  FIX,
  HOLD,
  LOOP,
  PLATFORMS,
  REAL_LOOP,
  SIZES,
  STOPS,
  T,
  bump,
  clamp01,
  crtOff,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  realFromStory,
  smoothstep,
  storyFromReal,
} from "./wordTimeline";
// Canvas-drawn surfaces
import {
  HEADER_CUT,
  drawCentre,
  drawChaosAtlas,
  drawDoc,
  drawFrame,
  drawPage,
  drawTile,
  makePalette,
  setFontStack,
  toTexture,
} from "./wordTextures";
// GLSL
import {
  BACKDROP_FRAG,
  BACKDROP_VERT,
  CHIP_FRAG,
  CHIP_VERT,
  CONTENT_FRAG,
  FLASH_FRAG,
  GRID_FRAG,
  GRID_VERT,
  LAYER_FRAG,
  LAYER_VERT,
  LINK_FRAG,
  SHADOW_FRAG,
} from "./wordShaders";

const FOV = 26; // long-lens feel
const DEG = Math.PI / 180;
const FALLBACK_FONTS =
  '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// ── Fonts: load the site font before drawing any canvas text ────────────────
const loadFonts = async (family) => {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load(`700 20px ${family}`),
      document.fonts.load(`600 20px ${family}`),
      document.fonts.load(`400 20px ${family}`),
    ]);
    await document.fonts.ready;
  } catch {
    // the fallback chain still keeps the text sans-serif
  }
};

// ── Layout ──────────────────────────────────────────────────────────────────
// k = 0 for a landscape stage (tile rail beside each page), 1 for portrait
// (tile row above or below each page). Pages sit in the four quarters around
// the small master template in the centre.
const computeLayout = (k) => {
  const { page, tile, tileGap, railGap } = SIZES;
  const row = k >= 0.5;
  const ts = row ? tile.row : tile.side;
  const colGap = lerp(SIZES.colGap.side, SIZES.colGap.row, k);
  const rowGap = lerp(SIZES.rowGap.side, SIZES.rowGap.row, k);

  const cards = CARDS.map(({ col, row: r }) => {
    const x = col * (colGap / 2 + page.w / 2);
    const y = r * (rowGap / 2 + page.h / 2);
    // Tiles always dock on the outer side, away from the centre
    const rail = [0, 1, 2].map((s) =>
      row
        ? {
            x: x + (s - 1) * (ts + tileGap),
            y: r * (rowGap / 2 + page.h + railGap + ts / 2),
          }
        : {
            x: col * (colGap / 2 + page.w + railGap + ts / 2),
            y: y + (1 - s) * (ts + tileGap),
          },
    );
    // Close-up box: page plus its tiles
    const xs = [
      x - page.w / 2,
      x + page.w / 2,
      ...rail.flatMap((p) => [p.x - ts / 2, p.x + ts / 2]),
    ];
    const ys = [
      y - page.h / 2,
      y + page.h / 2,
      ...rail.flatMap((p) => [p.y - ts / 2, p.y + ts / 2]),
    ];
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return {
      x,
      y,
      rail,
      fit: {
        x: (minX + maxX) / 2,
        y: (minY + maxY) / 2,
        w: maxX - minX,
        h: maxY - minY,
      },
      // Links end on the page's inner edge; new documents land on the page
      linkEnd: { x: col * (colGap / 2) + col * 0.02, y },
      land: { x, y: y - page.h * 0.26 },
    };
  });

  const halfW = Math.max(...cards.map((c) => Math.abs(c.fit.x) + c.fit.w / 2));
  const halfH = Math.max(...cards.map((c) => Math.abs(c.fit.y) + c.fit.h / 2));
  return { k, ts, cards, wide: { w: halfW * 2, h: halfH * 2 } };
};

// Link strip: a curved ribbon from the centre to a page's inner edge
const linkGeometry = (from, to, bend, width, segments = 40) => {
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const ctrl = { x: mid.x - (dy / len) * bend, y: mid.y + (dx / len) * bend };
  const pos = new Float32Array((segments + 1) * 2 * 3);
  const uv = new Float32Array((segments + 1) * 2 * 2);
  const index = [];
  for (let i = 0; i <= segments; i++) {
    const s = i / segments;
    const a = (1 - s) * (1 - s);
    const b = 2 * (1 - s) * s;
    const c = s * s;
    const px = a * from.x + b * ctrl.x + c * to.x;
    const py = a * from.y + b * ctrl.y + c * to.y;
    // tangent for the ribbon's width
    const tx = 2 * (1 - s) * (ctrl.x - from.x) + 2 * s * (to.x - ctrl.x);
    const ty = 2 * (1 - s) * (ctrl.y - from.y) + 2 * s * (to.y - ctrl.y);
    const tl = Math.hypot(tx, ty) || 1;
    const nx = (-ty / tl) * (width / 2);
    const ny = (tx / tl) * (width / 2);
    pos.set([px + nx, py + ny, 0, px - nx, py - ny, 0], i * 6);
    uv.set([s, 1, s, 0], i * 4);
    if (i < segments) {
      const v = i * 2;
      index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return { geometry, ctrl };
};

// Point on a quadratic curve
const quad = (a, b, c, s) => ({
  x: (1 - s) * (1 - s) * a.x + 2 * (1 - s) * s * b.x + s * s * c.x,
  y: (1 - s) * (1 - s) * a.y + 2 * (1 - s) * s * b.y + s * s * c.y,
});

export async function createWordScene({
  canvas,
  stage,
  root,
  reducedMotion = false,
  onBeat,
  onProgress,
}) {
  // ── Colours (tokens from globals.scss, passed as CSS custom properties) ───
  const css = getComputedStyle(root);
  const read = (name, fallback) =>
    css.getPropertyValue(name).trim() || fallback;
  const P = makePalette({
    bg: read("--hs-bg", "#111820"),
    surface: read("--hs-surface", "#18232e"),
    mid: read("--hs-mid", "#1a2a3a"),
    accent: read("--hs-accent", "#6fc3e8"),
    error: read("--hs-error", "#c53030"),
  });

  // ── Site font, with a sans-serif chain so canvas text never turns serif ───
  const family = css.fontFamily || "sans-serif";
  setFontStack(`${family}, ${FALLBACK_FONTS}`);
  await loadFonts(family);

  // ── Renderer: display-space colour so shaders match the canvas art ────────
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(new Color(P.bg), 1);
  const compact = window.matchMedia("(max-width: 766px)").matches;
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, compact ? 1.75 : 2),
  );
  const texScale = compact ? 1.75 : 2.5;
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  const backScene = new Scene(); // backdrop and grid: always full width
  const mainScene = new Scene(); // everything else: clipped to the stage band when stacked
  const content = new Group(); // folds into a point at the end of the loop
  mainScene.add(content);

  const textures = [];
  const tex = (c) => {
    const t = toTexture(c, aniso);
    textures.push(t);
    return t;
  };
  const accent = new Color(P.accent);
  const shared = { uSat: { value: 1 }, uTime: { value: 0 } };
  const quadGeo = new PlaneGeometry(1, 1);

  const layer = (map, order) => {
    const mesh = new Mesh(
      quadGeo,
      new ShaderMaterial({
        uniforms: {
          uMap: { value: map },
          uOpacity: { value: 1 },
          uFlash: { value: 0 },
          uSat: shared.uSat,
        },
        vertexShader: LAYER_VERT,
        fragmentShader: LAYER_FRAG,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    mesh.renderOrder = order;
    return mesh;
  };

  const shadow = (w, h, radius, blur, order) => {
    const plane = [w + blur * 4, h + blur * 4];
    const mesh = new Mesh(
      quadGeo,
      new ShaderMaterial({
        uniforms: {
          uPlane: { value: plane },
          uHalf: { value: [w / 2, h / 2] },
          uRadius: { value: radius },
          uBlur: { value: blur },
          uOpacity: { value: 1 },
        },
        vertexShader: LAYER_VERT,
        fragmentShader: SHADOW_FRAG,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    mesh.scale.set(plane[0], plane[1], 1);
    mesh.renderOrder = order;
    return mesh;
  };

  // ── Backdrop (full-screen triangle) ───────────────────────────────────────
  const backdropGeo = new BufferGeometry();
  backdropGeo.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const backdrop = new Mesh(
    backdropGeo,
    new ShaderMaterial({
      uniforms: {
        uRes: { value: [1, 1] },
        uStage: { value: [0, 0, 1, 1] },
        uBg: { value: new Color(P.bg) },
        uAccent: { value: accent },
        uCalm: { value: 0 },
      },
      vertexShader: BACKDROP_VERT,
      fragmentShader: BACKDROP_FRAG,
      depthTest: false,
      depthWrite: false,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -2;
  backScene.add(backdrop);

  // ── Grid: moves only when the camera moves ────────────────────────────────
  const grid = new Mesh(
    new PlaneGeometry(90, 90),
    new ShaderMaterial({
      uniforms: {
        uSweep: { value: -1000 },
        uFade: { value: 16 },
        uAccent: { value: accent },
      },
      vertexShader: GRID_VERT,
      fragmentShader: GRID_FRAG,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  grid.position.z = -1.6;
  grid.renderOrder = -1;
  backScene.add(grid);

  // ── Pages: shadow, frame, content (broken → fixed) ────────────────────────
  const { page } = SIZES;
  const frameTex = tex(drawFrame(texScale, P));
  const pages = CARDS.map((card, i) => {
    const group = new Group();
    const shade = shadow(page.w, page.h, 0.18, 0.28, 1);
    shade.position.set(0, -0.14, -0.06);
    const frame = layer(frameTex, 3);
    frame.scale.set(page.w, page.h, 1);
    const contentMesh = new Mesh(
      quadGeo,
      new ShaderMaterial({
        uniforms: {
          uBroken: { value: tex(drawPage(card.id, "broken", texScale, P)) },
          uFixed: { value: tex(drawPage(card.id, "fixed", texScale, P)) },
          uP: { value: 0 },
          uTime: shared.uTime,
          uChaos: { value: 0 },
          uOpacity: { value: 1 },
          uSat: shared.uSat,
          uSeed: { value: i + 1 },
          uHeader: { value: HEADER_CUT },
        },
        vertexShader: LAYER_VERT,
        fragmentShader: CONTENT_FRAG,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    contentMesh.scale.set(page.w, page.h, 1);
    contentMesh.position.z = 0.001;
    contentMesh.renderOrder = 4;
    group.add(shade, frame, contentMesh);
    content.add(group);
    return { group, shade, frame, content: contentMesh };
  });

  // ── Service tiles ─────────────────────────────────────────────────────────
  const tiles = PLATFORMS.map((tile) => {
    const mesh = layer(tex(drawTile(tile, texScale, P)), 5);
    mesh.visible = false;
    content.add(mesh);
    return mesh;
  });

  // ── Master template chip (small centre) ───────────────────────────────────
  const centre = layer(tex(drawCentre(texScale, P)), 8);
  centre.position.z = 0.25;
  const centreShadow = shadow(SIZES.centre.w, SIZES.centre.h, 0.14, 0.18, 7);
  centreShadow.position.set(0, -0.08, 0.2);
  content.add(centreShadow, centre);

  // ── Links (geometry rebuilt on resize, because the layout moves) ──────────
  const links = CARDS.map(() => {
    const mesh = new Mesh(
      new BufferGeometry(),
      new ShaderMaterial({
        uniforms: {
          uDraw: { value: 0 },
          uPulse: { value: 0 },
          uTime: shared.uTime,
          uOpacity: { value: 1 },
          uAccent: { value: accent },
        },
        vertexShader: LAYER_VERT,
        fragmentShader: LINK_FRAG,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    mesh.position.z = -0.02;
    mesh.renderOrder = 2;
    mesh.frustumCulled = false;
    content.add(mesh);
    return { mesh, ctrl: { x: 0, y: 0 } };
  });

  // ── New documents ─────────────────────────────────────────────────────────
  const docs = DOCS.map((doc) => {
    // drawn under the master template so each one slides out from beneath it
    const mesh = layer(tex(drawDoc(doc, texScale, P)), 6);
    mesh.visible = false;
    mesh.position.z = 0.45;
    content.add(mesh);
    return mesh;
  });

  // ── Error chips: one instanced draw ───────────────────────────────────────
  const atlas = drawChaosAtlas(texScale, P);
  const chipGeo = new InstancedBufferGeometry();
  chipGeo.index = quadGeo.index;
  chipGeo.setAttribute("position", quadGeo.getAttribute("position"));
  chipGeo.setAttribute("uv", quadGeo.getAttribute("uv"));
  chipGeo.instanceCount = CHAOS.length;
  const chipPos = new InstancedBufferAttribute(
    new Float32Array(CHAOS.length * 3),
    3,
  );
  chipGeo.setAttribute("aPos", chipPos);
  chipGeo.setAttribute(
    "aSize",
    new InstancedBufferAttribute(
      new Float32Array(CHAOS.flatMap((c) => atlas.items[c.label].size)),
      2,
    ),
  );
  chipGeo.setAttribute(
    "aRect",
    new InstancedBufferAttribute(
      new Float32Array(CHAOS.flatMap((c) => atlas.items[c.label].rect)),
      4,
    ),
  );
  chipGeo.setAttribute(
    "aBirth",
    new InstancedBufferAttribute(
      new Float32Array(CHAOS.map((c) => c.birth)),
      1,
    ),
  );
  chipGeo.setAttribute(
    "aSeed",
    new InstancedBufferAttribute(new Float32Array(CHAOS.map((c) => c.seed)), 1),
  );
  const chips = new Mesh(
    chipGeo,
    new ShaderMaterial({
      uniforms: {
        uMap: { value: tex(atlas.canvas) },
        uTime: shared.uTime,
        uFreeze: { value: T.freeze },
        uOut: { value: T.tour },
        uSat: shared.uSat,
      },
      vertexShader: CHIP_VERT,
      fragmentShader: CHIP_FRAG,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  chips.frustumCulled = false;
  chips.renderOrder = 9;
  content.add(chips);

  // ── Point flash at the end of the fold (outside the folding group) ────────
  const flash = new Mesh(
    quadGeo,
    new ShaderMaterial({
      uniforms: { uIntensity: { value: 0 }, uAccent: { value: accent } },
      vertexShader: LAYER_VERT,
      fragmentShader: FLASH_FRAG,
      transparent: true,
      blending: AdditiveBlending,
      depthTest: false,
      depthWrite: false,
    }),
  );
  flash.renderOrder = 10;
  flash.position.z = 0.6;
  mainScene.add(flash);

  // ── Measuring: CSS owns the layout, the camera fits the .stage box ────────
  let L = computeLayout(0);
  const view = { cw: 1, ch: 1, sx: 0, sy: 0, sw: 1, sh: 1, stacked: false };

  const resize = () => {
    const c = canvas.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    view.cw = Math.max(1, Math.round(c.width));
    view.ch = Math.max(1, Math.round(c.height));
    view.sx = s.left - c.left;
    view.sy = s.top - c.top;
    view.sw = Math.max(1, s.width);
    view.sh = Math.max(1, s.height);
    view.stacked = window.matchMedia("(max-width: 1024px)").matches;
    renderer.setSize(view.cw, view.ch, false);

    // The camera's own frame is the stage; the canvas is a larger window around
    // it, so glows and the grid still run edge to edge
    camera.aspect = view.sw / view.sh;
    camera.setViewOffset(
      view.sw,
      view.sh,
      -view.sx,
      -view.sy,
      view.cw,
      view.ch,
    );
    camera.updateProjectionMatrix();

    const pr = renderer.getPixelRatio();
    backdrop.material.uniforms.uRes.value = [view.cw * pr, view.ch * pr];
    backdrop.material.uniforms.uStage.value = [
      view.sx * pr,
      (view.ch - view.sy - view.sh) * pr,
      view.sw * pr,
      view.sh * pr,
    ];

    // Responsive blend: 0 landscape stage, 1 portrait stage
    L = computeLayout(clamp01((1.05 - camera.aspect) / 0.3));
    pages.forEach((p, i) =>
      p.group.position.set(L.cards[i].x, L.cards[i].y, 0),
    );
    links.forEach((link, i) => {
      const to = L.cards[i].linkEnd;
      const from = {
        x: Math.sign(to.x) * SIZES.centre.w * 0.3,
        y: Math.sign(to.y) * SIZES.centre.h * 0.3,
      };
      const built = linkGeometry(
        from,
        to,
        0.35 * -Math.sign(to.x * to.y),
        0.045,
      );
      link.mesh.geometry.dispose();
      link.mesh.geometry = built.geometry;
      link.ctrl = built.ctrl;
    });
    // Error chips scatter over their pages
    CHAOS.forEach((c, i) => {
      const card = L.cards[c.card];
      chipPos.setXYZ(
        i,
        card.x + (c.u - 0.5) * page.w * 1.1,
        card.y + (c.v - 0.5) * page.h,
        0.3 + c.seed * 0.1,
      );
    });
    chipPos.needsUpdate = true;
  };

  // ── Camera: fit a box to the stage, then orbit by yaw/pitch/roll ──────────
  const tanHalf = Math.tan((FOV * DEG) / 2);
  const shotFrame = (shot) => {
    if (shot === "wide")
      return { x: 0, y: 0, w: L.wide.w, h: L.wide.h, m: 1.03 };
    if (shot === "centre") return { x: 0, y: 0, w: 6.2, h: 4.4, m: 1 };
    return { ...L.cards[shot].fit, m: 1.12 };
  };
  const fitDistance = (f) =>
    (Math.max(f.h, f.w / camera.aspect) * f.m) / (2 * tanHalf);
  const target = new Vector3();

  const placeCamera = (t) => {
    let i = 0;
    while (i < CAMERA.length - 2 && t >= CAMERA[i + 1].t) i++;
    const a = CAMERA[i];
    const b = CAMERA[i + 1];
    const s = easeInOutCubic(clamp01((t - a.t) / (b.t - a.t)));
    const fa = shotFrame(a.shot);
    const fb = shotFrame(b.shot);
    const da = fitDistance(fa) * (a.zoom ?? 1);
    const db = fitDistance(fb) * (b.zoom ?? 1);
    let d = da * Math.pow(db / da, s);
    // Moving between two pages pulls back slightly, which reads as travelling
    if (
      typeof a.shot === "number" &&
      typeof b.shot === "number" &&
      a.shot !== b.shot
    ) {
      d *= 1 + 0.22 * Math.sin(Math.PI * s);
    }
    const yaw = lerp(a.yaw ?? 0, b.yaw ?? 0, s) * DEG;
    const pitch = lerp(a.pitch ?? 0, b.pitch ?? 0, s) * DEG;
    const roll = lerp(a.roll ?? 0, b.roll ?? 0, s) * DEG;
    target.set(lerp(fa.x, fb.x, s), lerp(fa.y, fb.y, s), 0);
    camera.position.set(
      target.x + d * Math.sin(yaw) * Math.cos(pitch),
      target.y + d * Math.sin(pitch),
      d * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(target);
  };

  // ── Story state at time t ─────────────────────────────────────────────────
  // How much page i is in focus: visited page 1, others fade back to 0.3
  const pageDim = (i, t) => {
    const tour =
      smoothstep(T.tour, T.tour + 0.2, t) *
      (1 - smoothstep(STOPS[3] + HOLD, STOPS[3] + HOLD + 0.25, t));
    const A = STOPS[i];
    const focus =
      smoothstep(A - 0.45, A - 0.15, t) *
      (1 - smoothstep(A + HOLD, A + HOLD + 0.2, t));
    // Pages also step back while the camera is on the master template
    const centreShot =
      smoothstep(T.docs - 0.3, T.docs, t) * (1 - smoothstep(9.75, 10.15, t));
    return lerp(1, 0.3 + 0.7 * focus, tour) * lerp(1, 0.3, centreShot);
  };
  const fixProgress = (i, t) =>
    clamp01((t - (STOPS[i] + FIX.delay)) / FIX.length);
  const centrePos = { x: 0, y: 0 };

  const update = (t) => {
    shared.uTime.value = t;
    // Colour drains at the freeze and comes back as the fix arrives
    shared.uSat.value = clamp01(
      1 -
        smoothstep(T.freeze, T.freeze + 0.2, t) +
        smoothstep(T.tour - 0.05, T.tour + 0.2, t),
    );
    const chaos =
      smoothstep(T.chaos, T.chaos + 0.5, t) * (t < T.freeze ? 1 : 0);
    backdrop.material.uniforms.uCalm.value = smoothstep(
      STOPS[0],
      STOPS[3] + 0.6,
      t,
    );
    const sweep = clamp01((t - T.freeze) / 0.45);
    grid.material.uniforms.uSweep.value =
      t >= T.freeze && t <= T.freeze + 0.45
        ? lerp(-L.wide.w / 2 - 3, L.wide.w / 2 + 3, sweep)
        : -1000;

    // Pages
    pages.forEach((p, i) => {
      const appear = easeOutBack(clamp01((t - 0.04 - i * 0.08) / 0.34));
      p.group.visible = appear > 0.001;
      p.group.scale.setScalar(Math.max(appear, 0.001));
      const dim = pageDim(i, t);
      p.frame.material.uniforms.uOpacity.value = dim;
      p.shade.material.uniforms.uOpacity.value = dim;
      const cu = p.content.material.uniforms;
      cu.uOpacity.value = dim;
      cu.uP.value = fixProgress(i, t);
      cu.uChaos.value = chaos;
      // White flash when a new document lands on the page
      const landed = DOCS[i].launch + DOC_TIMING.flight;
      p.frame.material.uniforms.uFlash.value = 0.12 * bump(t, landed, 0.08);
    });

    // Tiles: fly out of the master template, dock on the page's rail
    PLATFORMS.forEach((tile, j) => {
      const mesh = tiles[j];
      const launch = STOPS[tile.card] - 0.42 + tile.slot * 0.07;
      const u = clamp01((t - launch) / 0.38);
      mesh.visible = t >= launch;
      if (!mesh.visible) return;
      const dock = L.cards[tile.card].rail[tile.slot];
      const e = easeInOutCubic(u);
      const highlight = bump(t, T.highlight + j * 0.055, 0.07);
      const land = bump(u, 1, 0.08) * (t < launch + 0.6 ? 1 : 0);
      mesh.position.set(
        lerp(centrePos.x, dock.x, e),
        lerp(centrePos.y, dock.y, e),
        0.12 + Math.sin(Math.PI * u) * 1.1,
      );
      mesh.scale.setScalar(
        L.ts * lerp(0.35, 1, easeOutBack(u)) * (1 + 0.07 * highlight),
      );
      mesh.rotation.z = (1 - easeOutCubic(u)) * 0.5 * (tile.slot - 1 || 0.6);
      mesh.material.uniforms.uOpacity.value =
        smoothstep(0, 0.15, u) * pageDim(tile.card, t);
      mesh.material.uniforms.uFlash.value = 0.3 * highlight + 0.25 * land;
    });

    // Master template: snaps in as the fix arrives; dips on each send
    const press = DOCS.reduce((sum, doc) => sum + bump(t, doc.launch, 0.06), 0);
    const cs = easeOutBack(clamp01((t - T.master) / 0.35)) * (1 - 0.1 * press);
    centre.visible = centreShadow.visible = t >= T.master;
    centre.scale.set(SIZES.centre.w * cs, SIZES.centre.h * cs, 1);
    centreShadow.scale.set(
      centreShadow.material.uniforms.uPlane.value[0] * cs,
      centreShadow.material.uniforms.uPlane.value[1] * cs,
      1,
    );
    const centreDim = lerp(
      1,
      0.55,
      smoothstep(T.tour, T.tour + 0.3, t) *
        (1 - smoothstep(T.links - 0.2, T.links, t)),
    );
    centre.material.uniforms.uOpacity.value = centreDim;
    centreShadow.material.uniforms.uOpacity.value = centreDim;
    centre.material.uniforms.uFlash.value = 0.12 * press;

    // Links
    const pulse = smoothstep(T.linksDone, T.linksDone + 0.2, t);
    links.forEach((link, i) => {
      const draw = clamp01((t - (T.links + i * 0.09)) / 0.4);
      link.mesh.visible = draw > 0;
      link.mesh.material.uniforms.uDraw.value = draw;
      link.mesh.material.uniforms.uPulse.value = pulse;
    });

    // New documents: out of the master template, along the link, onto the page
    DOCS.forEach((doc, i) => {
      const mesh = docs[i];
      const { flight, hold, out } = DOC_TIMING;
      const u = clamp01((t - doc.launch) / flight);
      const exit = clamp01((t - (doc.launch + flight + hold)) / out);
      mesh.visible = t >= doc.launch && exit < 1;
      if (!mesh.visible) return;
      const card = L.cards[doc.card];
      const p = quad(centrePos, card.linkEnd, card.land, easeInOutCubic(u));
      const snap = easeOutBack(clamp01((t - doc.launch) / 0.2));
      const off = crtOff(exit);
      mesh.position.set(p.x, p.y, 0.45);
      mesh.scale.set(
        SIZES.doc.w * snap * off.sx,
        SIZES.doc.h * snap * off.sy,
        1,
      );
      mesh.material.uniforms.uFlash.value = off.flash * 0.8;
    });

    // Error chips are only around until they switch off
    chips.visible = t < T.tour + 0.5;

    // Fold: the whole composition squashes to a line, then a point
    const fold = crtOff(clamp01((t - T.fold) / (LOOP - T.fold - 0.05)));
    content.visible = fold.sx > 0.002;
    content.scale.set(Math.max(fold.sx, 0.002), Math.max(fold.sy, 0.002), 1);
    const fu = clamp01((t - T.fold) / (LOOP - T.fold));
    const flashAmount = Math.sin(Math.PI * clamp01((fu - 0.55) / 0.45));
    flash.visible = flashAmount > 0.001;
    flash.material.uniforms.uIntensity.value = flashAmount;
    flash.scale.setScalar(0.6 + 2.4 * flashAmount);
  };

  // ── Drawing one frame ─────────────────────────────────────────────────────
  let beat = -1;
  const beatAt = (t) => {
    let b = 0;
    while (b < BEATS.length - 1 && t >= BEATS[b + 1].start) b++;
    return b;
  };

  const render = (t) => {
    update(t);
    placeCamera(t);
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.render(backScene, camera);
    // On tablet and phone, close-ups never run over the copy above the stage
    if (view.stacked) {
      renderer.setScissorTest(true);
      renderer.setScissor(0, view.ch - view.sy - view.sh, view.cw, view.sh);
    }
    renderer.render(mainScene, camera);

    const b = beatAt(t);
    if (b !== beat) {
      beat = b;
      onBeat?.(b);
    }
    const end = b < BEATS.length - 1 ? BEATS[b + 1].start : LOOP;
    onProgress?.(b, clamp01((t - BEATS[b].start) / (end - BEATS[b].start)));
  };

  // ── Clock: real time → story time, only while visible and playing ─────────
  let real = 0;
  let last = 0;
  let raf = 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let disposed = false;
  const now = () => storyFromReal(real);

  const frame = (time) => {
    raf = 0;
    real = (real + Math.min(0.1, (time - last) / 1000)) % REAL_LOOP;
    last = time;
    render(now());
    schedule();
  };
  const schedule = () => {
    if (disposed || raf || !playing || !onScreen || document.hidden) return;
    if (!last) last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  });
  observer.observe(root);
  const onVisibility = () => (document.hidden ? stop() : schedule());
  document.addEventListener("visibilitychange", onVisibility);
  const resizer = new ResizeObserver(() => {
    resize();
    render(now());
  });
  resizer.observe(root);
  resizer.observe(stage);

  resize();
  if (reducedMotion) real = realFromStory(BEATS[0].still);
  render(now());
  schedule();

  const seek = (t) => {
    real = realFromStory(t);
    render(t);
  };

  const api = {
    play() {
      if (reducedMotion) return;
      playing = true;
      schedule();
    },
    pause() {
      playing = false;
      stop();
    },
    // Reduced motion shows one still per step instead of jumping into the loop
    jumpToBeat(i) {
      seek(reducedMotion ? BEATS[i].still : BEATS[i].start + 0.001);
    },
    seek,
    dispose() {
      disposed = true;
      stop();
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      [backScene, mainScene].forEach((scene) =>
        scene.traverse((obj) => {
          if (obj.geometry && obj.geometry !== quadGeo) obj.geometry.dispose();
          obj.material?.dispose();
        }),
      );
      quadGeo.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };

  // Dev only: window.__wordHero.seek(6.4) jumps to any story time (0–12)
  if (process.env.NODE_ENV === "development") window.__wordHero = api;
  return api;
}
