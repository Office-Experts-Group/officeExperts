// app/services/cloud-based-solutions-with-azure/(heroScene)/createAzureCloudScene.js
// three.js scene, loop and controls for the Azure cloud hero. Loaded lazily by
// AzureCloudHeroScene.jsx after the page is idle, so three.js never delays the
// H1. Every frame is drawn from storyAt(time), so the scene keeps no animation
// state of its own beyond the clock.

// Only the three.js classes this scene uses
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  InstancedMesh,
  PlaneGeometry,
  BufferGeometry,
  BufferAttribute,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  ShaderMaterial,
  CanvasTexture,
  Vector3,
  Vector4,
  Matrix4,
  Quaternion,
  Euler,
  ColorManagement,
  LinearSRGBColorSpace,
  NoColorSpace,
  NormalBlending,
  LinearMipmapLinearFilter,
  LinearFilter,
  DynamicDrawUsage,
} from "three";

// Story, layout and camera: pure functions of time
import {
  LOOP,
  FOV,
  DP,
  TILE,
  CARD_PAD,
  CARDS,
  TILES,
  CHIPS,
  CITIES,
  MAP_SHAPES,
  MAP_DOT_SPACING,
  BEATS,
  beatAt,
  layout,
  storyAt,
  clamp01,
  hash,
} from "./azureCloudTimeline";
// Canvas 2D drawing of cards, tiles and chips
import { createPainter } from "./azureCloudTextures";
// GLSL for every material
import * as SH from "./azureCloudShaders";

const COMPACT_BELOW = 767; // smaller textures and pixel ratio on phones
const STACKED_BELOW = 1025; // matches the SCSS belowDesktop breakpoint
const FEATHER = 44; // px, soft edge of the stage band

// ── Helpers ─────────────────────────────────────────────────────────────────

// Any CSS colour → [r, g, b, a] (0–255, alpha 0–1), normalised by a canvas
const colourParser = () => {
  const ctx = document.createElement("canvas").getContext("2d");
  return (value) => {
    ctx.fillStyle = "#000";
    ctx.fillStyle = value || "#000";
    const v = ctx.fillStyle;
    if (v.startsWith("#")) {
      const n = parseInt(v.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
    }
    const m = v.match(/[\d.]+/g).map(Number);
    return [m[0], m[1], m[2], m[3] ?? 1];
  };
};

// Palette from the hero's --ac-* custom properties (set from globals.scss tokens)
const readPalette = (root) => {
  const cs = getComputedStyle(root);
  const parse = colourParser();
  const get = (name) => parse(cs.getPropertyValue(name).trim());
  return {
    bg: get("--ac-bg"),
    surface: get("--ac-surface"),
    mid: get("--ac-mid"),
    accent: get("--ac-accent"),
    accentDark: get("--ac-accent-dark"),
    glow: get("--ac-glow"),
    error: get("--ac-error"),
    white: get("--ac-white"),
  };
};
const vec = (c) => new Vector3(c[0] / 255, c[1] / 255, c[2] / 255);

// Site font for canvas text, with a sans-serif fallback chain. Waits for the
// font to load, but never more than 1.5 s.
const loadFonts = async (root) => {
  const family = getComputedStyle(root).fontFamily || "";
  const fonts = `${family ? `${family}, ` : ""}system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
  if (document.fonts?.load) {
    const wait = Promise.all([
      document.fonts.load(`700 20px ${family || "sans-serif"}`),
      document.fonts.load(`400 15px ${family || "sans-serif"}`),
    ]).catch(() => {});
    await Promise.race([wait, new Promise((r) => setTimeout(r, 1500))]);
  }
  return fonts;
};

// Even-odd point-in-polygon test for the map outline
const inside = (x, z, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
};

// Grid of dots inside Australia, with each dot's distance from the Azure region
const buildMapDots = () => {
  const pos = [];
  const dist = [];
  const rand = [];
  const s = MAP_DOT_SPACING;
  const [sx, sz] = CITIES.SYD;
  let i = 0;
  for (let z = -3.2; z <= 3.6; z += s) {
    for (let x = -3.6; x <= 3.8; x += s) {
      if (!MAP_SHAPES.some((ring) => inside(x, z, ring))) continue;
      pos.push(x, z);
      dist.push(Math.hypot(x - sx, z - sz));
      rand.push(hash(i++));
    }
  }
  return { pos, dist, rand, count: dist.length };
};

// Flat triangle strip along a gentle curve on the ground, from a to b
const buildLinkGeometry = (a, b) => {
  const N = 48;
  const w = 0.035;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  const nx = -dz / len;
  const nz = dx / len;
  const bend = Math.min(0.5, len * 0.12);
  const positions = [];
  const us = [];
  const index = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const off = Math.sin(Math.PI * u) * bend;
    const cx = a[0] + dx * u + nx * off;
    const cz = a[1] + dz * u + nz * off;
    positions.push(cx - nx * w, 0.008, cz - nz * w, cx + nx * w, 0.008, cz + nz * w);
    us.push(u, u);
    if (i < N) {
      const k = i * 2;
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  g.setAttribute("aU", new BufferAttribute(new Float32Array(us), 1));
  g.setIndex(index);
  return { geometry: g, len };
};

// ── Scene ───────────────────────────────────────────────────────────────────
export async function createAzureCloudScene({
  canvas,
  stage,
  root,
  reducedMotion,
  onBeat,
  onProgress,
}) {
  // Exact canvas colours: no colour management anywhere
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);

  const pal = readPalette(root);
  let fonts = await loadFonts(root);

  // Everything created is tracked here so dispose() can free it
  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  // Shared band uniforms: one object, referenced by every content material
  const band = { uBand: { value: new Vector4() }, uFeather: { value: FEATHER } };

  const material = (opts) =>
    track(
      new ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        premultipliedAlpha: true,
        blending: NormalBlending,
        ...opts,
      }),
    );

  const texture = (canvasEl) => {
    const t = new CanvasTexture(canvasEl);
    t.colorSpace = NoColorSpace;
    t.premultiplyAlpha = true;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  };

  // ── Backdrop ──
  const backdropGeo = track(new BufferGeometry());
  backdropGeo.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const backdropMat = material({
    vertexShader: SH.backdropVert,
    fragmentShader: SH.backdropFrag,
    transparent: false,
    uniforms: {
      uBg: { value: vec(pal.bg) },
      uMid: { value: vec(pal.mid) },
      uGlow: { value: vec(pal.glow) },
      uStage: { value: new Vector4() },
    },
  });
  const backdrop = new Mesh(backdropGeo, backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -100;
  scene.add(backdrop);

  // ── Ground grid ──
  const gridGeo = track(new PlaneGeometry(60, 60));
  const gridMat = material({
    vertexShader: SH.gridVert,
    fragmentShader: SH.gridFrag,
    uniforms: {
      uLine: { value: vec(pal.white) },
      uCentre: { value: new Vector3() },
      uSpacing: { value: 0.5 },
    },
  });
  const grid = new Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -0.01;
  grid.renderOrder = -90;
  scene.add(grid);

  // ── Map dots (one instanced draw) ──
  const dots = buildMapDots();
  const dotGeo = track(new InstancedBufferGeometry());
  const quad = new PlaneGeometry(1, 1);
  dotGeo.index = quad.index;
  dotGeo.setAttribute("position", quad.getAttribute("position"));
  dotGeo.setAttribute("uv", quad.getAttribute("uv"));
  dotGeo.setAttribute("aPos", new InstancedBufferAttribute(new Float32Array(dots.pos), 2));
  dotGeo.setAttribute("aDist", new InstancedBufferAttribute(new Float32Array(dots.dist), 1));
  dotGeo.setAttribute("aRand", new InstancedBufferAttribute(new Float32Array(dots.rand), 1));
  dotGeo.instanceCount = dots.count;
  quad.dispose();
  const dotMat = material({
    vertexShader: SH.dotsVert,
    fragmentShader: SH.dotsFrag,
    uniforms: {
      ...band,
      uSize: { value: MAP_DOT_SPACING * 0.62 },
      uBase: { value: vec(pal.white) },
      uLit: { value: vec(pal.glow) },
      uRadius: { value: 0 },
      uLitA: { value: 1 },
      uRing2: { value: 0 },
      uRing2A: { value: 0 },
      uDim: { value: 1 },
    },
  });
  const dotMesh = new Mesh(dotGeo, dotMat);
  dotMesh.frustumCulled = false;
  dotMesh.renderOrder = -80;
  scene.add(dotMesh);

  // ── Links (Sydney → each city) ──
  const links = {};
  CARDS.forEach((card) => {
    if (card.key === "db") return;
    const { geometry, len } = buildLinkGeometry(CITIES.SYD, CITIES[card.city]);
    track(geometry);
    const mat = material({
      vertexShader: SH.linkVert,
      fragmentShader: SH.linkFrag,
      uniforms: {
        ...band,
        uBroken: { value: vec(pal.error) },
        uFixed: { value: vec(pal.glow) },
        uBrokenA: { value: 0 },
        uDraw: { value: 0 },
        uAlpha: { value: 1 },
        uPulse: { value: -1 },
        uGrey: { value: 0 },
        uTime: { value: 0 },
        uLen: { value: len },
      },
    });
    const mesh = new Mesh(geometry, mat);
    mesh.renderOrder = -70;
    scene.add(mesh);
    links[card.key] = mesh;
  });

  // ── City pins ──
  const pinGeo = track(new PlaneGeometry(0.36, 0.36));
  const pins = {};
  Object.entries(CITIES).forEach(([city, [x, z]]) => {
    const mat = material({
      vertexShader: SH.pinVert,
      fragmentShader: SH.pinFrag,
      uniforms: {
        ...band,
        uBroken: { value: vec(pal.error) },
        uFixed: { value: vec(pal.glow) },
        uFix: { value: 0 },
        uGrey: { value: 0 },
        uAlpha: { value: 1 },
        uPulse: { value: 0 },
      },
    });
    const mesh = new Mesh(pinGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.012, z);
    mesh.renderOrder = -65;
    scene.add(mesh);
    pins[city] = mesh;
  });

  // ── Leaders: one quad per card, rebuilt every frame ──
  const leaderGeo = track(new BufferGeometry());
  const leaderPos = new BufferAttribute(new Float32Array(CARDS.length * 4 * 3), 3);
  const leaderCol = new BufferAttribute(new Float32Array(CARDS.length * 4 * 4), 4);
  leaderPos.setUsage(DynamicDrawUsage);
  leaderCol.setUsage(DynamicDrawUsage);
  leaderGeo.setAttribute("position", leaderPos);
  leaderGeo.setAttribute("aColor", leaderCol);
  leaderGeo.setIndex(CARDS.flatMap((_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2]));
  const leaderMat = material({ vertexShader: SH.leaderVert, fragmentShader: SH.leaderFrag, uniforms: { ...band } });
  const leaders = new Mesh(leaderGeo, leaderMat);
  leaders.frustumCulled = false;
  leaders.renderOrder = -60;
  scene.add(leaders);

  // ── Cards ──
  const cards = {};
  CARDS.forEach((card) => {
    const tw = card.w + CARD_PAD * 2;
    const th = card.h + CARD_PAD * 2;
    const geo = track(new PlaneGeometry(tw, th));
    const mat = material({
      vertexShader: SH.cardVert,
      fragmentShader: SH.cardFrag,
      uniforms: {
        ...band,
        tBroken: { value: null },
        tFixed: { value: null },
        tLive: { value: null },
        uRing: { value: vec(pal.glow) },
        uAspect: { value: [tw, th] },
        // The ring enters at the bottom centre, where the leader arrives
        uOrigin: { value: [0.5, CARD_PAD / th] },
        uWipe: { value: 0 },
        uLive: { value: 0 },
        uGrey: { value: 0 },
        uAlpha: { value: 1 },
        uFlash: { value: 0 },
      },
    });
    const mesh = new Mesh(geo, mat);
    scene.add(mesh);
    cards[card.key] = { mesh, mat, card };
  });

  // ── Tiles ──
  const tileGeo = track(new PlaneGeometry(TILE.w, TILE.h));
  const tiles = {};
  TILES.forEach((t) => {
    const mat = material({
      vertexShader: SH.cardVert,
      fragmentShader: SH.tileFrag,
      uniforms: { ...band, tMap: { value: null }, uAlpha: { value: 0 }, uFlash: { value: 0 } },
    });
    const mesh = new Mesh(tileGeo, mat);
    scene.add(mesh);
    tiles[t.key] = { mesh, mat };
  });

  // ── Chips: one instanced draw from the atlas ──
  const chipGeo = track(new PlaneGeometry(1, 1));
  const chipRect = new InstancedBufferAttribute(new Float32Array(CHIPS.length * 4), 4);
  const chipAlpha = new InstancedBufferAttribute(new Float32Array(CHIPS.length), 1);
  const chipGrey = new InstancedBufferAttribute(new Float32Array(CHIPS.length), 1);
  const chipFlash = new InstancedBufferAttribute(new Float32Array(CHIPS.length), 1);
  [chipAlpha, chipGrey, chipFlash].forEach((a) => a.setUsage(DynamicDrawUsage));
  chipGeo.setAttribute("aRect", chipRect);
  chipGeo.setAttribute("aAlpha", chipAlpha);
  chipGeo.setAttribute("aGrey", chipGrey);
  chipGeo.setAttribute("aFlash", chipFlash);
  const chipMat = material({
    vertexShader: SH.chipVert,
    fragmentShader: SH.chipFrag,
    uniforms: { ...band, tAtlas: { value: null } },
  });
  const chipMesh = new InstancedMesh(chipGeo, chipMat, CHIPS.length);
  chipMesh.frustumCulled = false;
  chipMesh.instanceMatrix.setUsage(DynamicDrawUsage);
  chipMesh.renderOrder = 5; // on the map, under every card and tile
  scene.add(chipMesh);
  let chipSizes = CHIPS.map(() => [1, 0.32]);

  // ── Textures: drawn once per size class, rebuilt if fonts or size change ──
  let builtTextures = [];
  let compact = null;
  const buildTextures = () => {
    builtTextures.forEach((t) => t.dispose());
    builtTextures = [];
    const painter = createPainter({ fonts, pal, scale: compact ? 1.5 : 2 });
    const keep = (t) => {
      builtTextures.push(t);
      return t;
    };
    for (const { mat, card } of Object.values(cards)) {
      mat.uniforms.tBroken.value = keep(texture(painter.card(card.key, "broken")));
      mat.uniforms.tFixed.value = keep(texture(painter.card(card.key, "fixed")));
      mat.uniforms.tLive.value = keep(texture(painter.card(card.key, "live")));
    }
    for (const [key, { mat }] of Object.entries(tiles)) {
      mat.uniforms.tMap.value = keep(texture(painter.tile(key, TILE.w, TILE.h)));
    }
    const atlas = painter.chipAtlas();
    chipMat.uniforms.tAtlas.value = keep(texture(atlas.canvas));
    atlas.rects.forEach((r, i) => chipRect.setXYZW(i, ...r.uv));
    chipRect.needsUpdate = true;
    chipSizes = atlas.rects.map((r) => [r.w, r.h]);
  };

  // ── Layout: CSS owns it; measure the stage inside the section ──
  let L = layout(0, 1.4);
  let W = 1;
  let H = 1;
  let dpr = 1;
  const measure = () => {
    const sr = root.getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    W = Math.max(1, sr.width);
    H = Math.max(1, sr.height);
    const vw = window.innerWidth;
    dpr = Math.min(window.devicePixelRatio || 1, vw < COMPACT_BELOW ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    const sx = st.left - sr.left;
    const sy = st.top - sr.top;
    const sw = Math.max(1, st.width);
    const sh = Math.max(1, st.height);
    camera.aspect = sw / sh;
    camera.setViewOffset(sw, sh, -sx, -sy, W, H);
    camera.updateProjectionMatrix();

    // Band the 3D is allowed in (device px, origin bottom-left)
    const f = FEATHER * dpr;
    band.uFeather.value = f;
    if (vw < STACKED_BELOW) {
      // Reaches 16 px past the stage so the feather doesn't eat the close-ups;
      // the grid gap keeps that clear of the H1 and captions
      const reach = 16 * dpr;
      band.uBand.value.set(-f, (H - sy - sh) * dpr - reach, W * dpr + f, (H - sy) * dpr + reach);
    } else {
      const header = parseFloat(getComputedStyle(root).getPropertyValue("--ac-header")) || 130;
      band.uBand.value.set((sx - 40) * dpr, -f, W * dpr + f, (H - header) * dpr);
    }
    backdropMat.uniforms.uStage.value.set((sx + sw / 2) * dpr, (H - sy - sh / 2) * dpr, sw * dpr, sh * dpr);

    // Wide ↔ tall arrangement from the stage's aspect and its width. Both
    // blend bands are narrow so halfway layouts barely exist.
    const aspect = sw / sh;
    const nAspect = 1 - clamp01((aspect - 1.2) / 0.08);
    const nWidth = 1 - clamp01((sw - 590) / 30);
    L = layout(Math.max(nAspect, nWidth), aspect, sh);

    const nowCompact = vw < COMPACT_BELOW;
    if (nowCompact !== compact) {
      compact = nowCompact;
      buildTextures();
    }
  };

  // ── Per-frame update from the story ──
  const tmpV = new Vector3();
  const tmpA = new Vector3();
  const tmpB = new Vector3();
  const tmpSide = new Vector3();
  const tmpM = new Matrix4();
  const tmpQ = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
  const glow = pal.glow.map((c, i) => (i < 3 ? c / 255 : 1));
  const whiteC = pal.white.map((c, i) => (i < 3 ? c / 255 : 1));

  const apply = (s) => {
    // Camera, with the disorder roll around the view axis
    camera.position.set(...s.cam.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmpV.set(...s.cam.target));
    camera.rotateZ(s.cam.roll);
    camera.updateMatrixWorld();
    gridMat.uniforms.uCentre.value.set(s.cam.target[0], 0, s.cam.target[2]);

    // Map ripple
    const mu = dotMat.uniforms;
    mu.uRadius.value = s.map.radius;
    mu.uLitA.value = s.map.lit;
    mu.uRing2.value = s.map.ring2;
    mu.uRing2A.value = s.map.ring2a;
    mu.uDim.value = s.map.dim;

    // Links
    for (const [key, mesh] of Object.entries(links)) {
      const st = s.links[key];
      const u = mesh.material.uniforms;
      u.uBrokenA.value = st.broken;
      u.uDraw.value = st.draw;
      u.uAlpha.value = st.alpha;
      u.uPulse.value = st.pulse;
      u.uGrey.value = st.grey;
      u.uTime.value = Math.min(s.t, 3.5); // flicker stops at the freeze
    }

    // Pins
    for (const [city, mesh] of Object.entries(pins)) {
      const st = s.pins[city];
      const u = mesh.material.uniforms;
      u.uFix.value = st.fixed;
      u.uGrey.value = st.grey;
      u.uAlpha.value = st.alpha;
      u.uPulse.value = st.pulse;
    }

    // Cards, drawn back to front; each card's tiles go straight after it
    const order = CARDS.map((c) => c.key).sort(
      (a, b) =>
        camera.position.distanceToSquared(tmpV.set(...s.cards[b].pos)) -
        camera.position.distanceToSquared(tmpA.set(...s.cards[a].pos)),
    );
    order.forEach((key, rank) => {
      const st = s.cards[key];
      const { mesh, mat, card } = cards[key];
      mesh.visible = st.on > 0 && st.sx > 0.001;
      mesh.position.set(...st.pos);
      mesh.rotation.set(st.rotX, 0, 0);
      mesh.scale.set(st.scale * Math.max(st.sx, 0.001), st.scale * st.sy, 1);
      mesh.renderOrder = 10 + rank * 2;
      const u = mat.uniforms;
      u.uWipe.value = st.fix;
      u.uLive.value = st.live;
      u.uGrey.value = st.grey;
      u.uAlpha.value = st.focus;
      u.uFlash.value = st.flash;
      for (const tk of card.tiles) tiles[tk].mesh.renderOrder = 11 + rank * 2;
    });

    // Tiles
    for (const [key, { mesh, mat }] of Object.entries(tiles)) {
      const st = s.tiles[key];
      mesh.visible = st.on > 0 && st.sx > 0.001;
      mesh.position.set(...st.pos);
      mesh.scale.set(st.scale * Math.max(st.sx, 0.001), st.scale * st.sy, 1);
      mat.uniforms.uAlpha.value = st.alpha;
      mat.uniforms.uFlash.value = st.flash;
    }

    // Chips (lying flat on the map)
    s.chips.forEach((c, i) => {
      const [w, h] = chipSizes[i];
      tmpM.compose(
        tmpV.set(...c.pos),
        tmpQ,
        tmpA.set(w * c.scale * Math.max(c.sx, 0.001), h * c.scale * c.sy, 1),
      );
      chipMesh.setMatrixAt(i, tmpM);
      chipAlpha.setX(i, c.alpha * (c.scale > 0 ? 1 : 0));
      chipGrey.setX(i, c.grey);
      chipFlash.setX(i, c.flash);
    });
    chipMesh.instanceMatrix.needsUpdate = true;
    chipAlpha.needsUpdate = chipGrey.needsUpdate = chipFlash.needsUpdate = true;

    // Leaders: a thin quad from each pin to the bottom centre of its card
    CARDS.forEach((card, i) => {
      const st = s.cards[card.key];
      const { mesh } = cards[card.key];
      const [px, pz] = CITIES[card.city];
      tmpA.set(px, 0.01, pz);
      mesh.updateMatrixWorld();
      tmpB.set(0, -card.h / 2, 0).applyMatrix4(mesh.matrixWorld);
      const mid = tmpV.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      const toCam = mid.sub(camera.position).negate();
      tmpSide.copy(tmpB).sub(tmpA).cross(toCam).normalize().multiplyScalar(0.012);
      const v = [
        tmpA.clone().sub(tmpSide),
        tmpA.clone().add(tmpSide),
        tmpB.clone().sub(tmpSide),
        tmpB.clone().add(tmpSide),
      ];
      v.forEach((p, k) => leaderPos.setXYZ(i * 4 + k, p.x, p.y, p.z));
      const fixed = clamp01(st.fix);
      const a = (st.on && st.sx > 0.05 ? 1 : 0) * st.focus * s.map.lit * (0.3 + 0.55 * fixed) * Math.min(1, st.sy * 4);
      const c = whiteC.map((w, k) => (k < 3 ? w + (glow[k] - w) * fixed : 1));
      for (let k = 0; k < 4; k++) leaderCol.setXYZW(i * 4 + k, c[0] * a, c[1] * a, c[2] * a, a);
    });
    leaderPos.needsUpdate = true;
    leaderCol.needsUpdate = true;
  };

  // ── Clock and loop ──
  let time = reducedMotion ? BEATS[0].still : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let lastBeat = -1;

  const render = () => {
    const s = storyAt(time, L);
    apply(s);
    renderer.render(scene, camera);
    const b = beatAt(time);
    if (b !== lastBeat) {
      lastBeat = b;
      onBeat?.(b);
    }
    const tl = ((time % LOOP) + LOOP) % LOOP;
    onProgress?.(b, clamp01((tl - BEATS[b].start) / (BEATS[b].end - BEATS[b].start)));
  };

  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time = (time + dt) % LOOP;
    render();
    schedule();
  };
  const schedule = () => {
    if (!raf && playing && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  // Sleep off screen and in hidden tabs
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? stop() : schedule());
  document.addEventListener("visibilitychange", onVisibility);

  // Re-measure on resize; textures rebuild only if the compact size class changes
  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);

  // Redraw canvas text if the site font finishes loading later
  const onFonts = async () => {
    fonts = await loadFonts(root);
    buildTextures();
    render();
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);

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
    // Step buttons: just after the camera arrives, or the still frame with reduced motion
    jumpTo(i) {
      time = reducedMotion ? BEATS[i].still : BEATS[i].jump;
      last = 0;
      render();
    },
    // Exact time in real seconds, for previews and visual checks
    seek(t) {
      time = t;
      last = 0;
      render();
    },
    dispose() {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      builtTextures.forEach((t) => t.dispose());
      disposables.forEach((d) => d.dispose());
      chipMesh.dispose();
      renderer.dispose();
    },
  };
}
