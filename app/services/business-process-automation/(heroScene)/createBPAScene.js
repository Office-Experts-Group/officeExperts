// app/services/business-process-automation/(heroScene)/createBPAScene.js
// three.js scene, render loop and controls for the BPA hero. Loaded lazily
// by BPAHeroScene.jsx after the page is idle, so three.js never delays the
// H1. All animation state comes from storyAt(t) in the timeline: this file
// only turns that state into meshes, textures and uniforms.

// Only the three.js classes this scene uses (keeps the lazy chunk small)
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  PlaneGeometry,
  BufferGeometry,
  BufferAttribute,
  InstancedMesh,
  InstancedBufferAttribute,
  ShaderMaterial,
  CanvasTexture,
  CatmullRomCurve3,
  Object3D,
  Vector2,
  Vector3,
  Vector4,
  Color,
  ColorManagement,
  LinearSRGBColorSpace,
  NoColorSpace,
  LinearFilter,
  LinearMipmapLinearFilter,
  NormalBlending,
  DoubleSide,
  DynamicDrawUsage,
} from "three";
// Story, timing, layout and camera (pure functions of time)
import {
  LOOP,
  FOV,
  BEATS,
  STATIONS,
  TILES,
  CHIPS,
  TOKENS,
  ST_W,
  ST_H,
  TILE_W,
  TILE_H,
  COUNTER_W,
  COUNTER_H,
  TOKEN_W,
  TOKEN_H,
  KNOTS,
  beatAt,
  layout,
  storyAt,
  threadPoints,
  smooth,
  clamp01,
} from "./bpaTimeline";
// Canvas 2D drawing of every surface
import { DP, MARGIN, createPainter } from "./bpaTextures";
// GLSL for every material
import * as SH from "./bpaShaders";

const SAMPLES_PER_SEG = 24; // thread curve resolution per control point
const THREAD_HALF_W = 0.026; // half the thread's width (world units)

// ── Colour helpers ──────────────────────────────────────────────────────────
// Parse "#rgb", "#rrggbb", "#rrggbbaa" or "rgb(a)(…)" into 0..1 floats
const parseColour = (str) => {
  const s = (str || "").trim();
  if (s.startsWith("#")) {
    let h = s.slice(1);
    if (h.length <= 4) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = s.match(/[\d.]+/g);
  return m ? [m[0] / 255, m[1] / 255, m[2] / 255] : [1, 1, 1];
};

// Read the --bp-* custom properties set from globals.scss tokens
const PALETTE_KEYS = [
  ["bg", "bg"],
  ["mid", "mid"],
  ["surface", "surface"],
  ["accent", "accent"],
  ["accentDark", "accent-dark"],
  ["glow", "glow"],
  ["error", "error"],
  ["white", "white"],
  ["w88", "w88"],
  ["w75", "w75"],
  ["w65", "w65"],
  ["w55", "w55"],
  ["w35", "w35"],
  ["w18", "w18"],
  ["w12", "w12"],
  ["w08", "w08"],
];
const readPalette = (root) => {
  const cs = getComputedStyle(root);
  const pal = {};
  PALETTE_KEYS.forEach(([key, prop]) => {
    pal[key] = cs.getPropertyValue(`--bp-${prop}`).trim() || "#ffffff";
  });
  return pal;
};
const toColor = (str) => new Color(...parseColour(str));

// ── Scene factory ───────────────────────────────────────────────────────────
export async function createBPAScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Canvas colours must match the CSS exactly: no colour management
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);

  // Everything created here is tracked and disposed at the end
  const disposables = [];
  const track = (o) => (disposables.push(o), o);
  let textures = [];

  // ── Palette and fonts ─────────────────────────────────────────────────────
  const pal = readPalette(root);
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const fonts = `${family}, "Segoe UI", Helvetica, Arial, sans-serif`;
  // Wait for the site font (never more than 1.5 s) so canvas text never
  // falls back to a serif
  await Promise.race([
    Promise.all([document.fonts.load(`700 20px ${family}`), document.fonts.load(`400 15px ${family}`)]),
    new Promise((r) => setTimeout(r, 1500)),
  ]).catch(() => {});

  // ── Shared band uniforms (one object, referenced by every content material)
  const band = {
    uBand: { value: new Vector4(-1e4, -1e4, 1e4, 1e4) },
    uFeather: { value: 44 },
  };
  const material = (fragmentShader, uniforms, vertexShader = SH.basicVert) =>
    track(
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...uniforms, ...band },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        premultipliedAlpha: true,
        blending: NormalBlending,
      }),
    );
  const addMesh = (geo, mat, order) => {
    const m = new Mesh(geo, mat);
    m.renderOrder = order;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };

  // ── Backdrop: dark stage, lift and glow (full-screen, not band-masked) ────
  const backdropMat = track(
    new ShaderMaterial({
      vertexShader: SH.backdropVert,
      fragmentShader: SH.backdropFrag,
      uniforms: {
        uBg: { value: toColor(pal.bg) },
        uMid: { value: toColor(pal.mid) },
        uGlow: { value: toColor(pal.glow) },
        uLift: { value: new Vector3() },
        uGlowAt: { value: new Vector3() },
      },
      depthTest: false,
      depthWrite: false,
    }),
  );
  addMesh(track(new PlaneGeometry(2, 2)), backdropMat, 0);

  // ── Dot grid on a far plane ───────────────────────────────────────────────
  const gridMat = track(
    new ShaderMaterial({
      vertexShader: SH.gridVert,
      fragmentShader: SH.gridFrag,
      uniforms: { uDot: { value: toColor(pal.white) }, uCentre: { value: new Vector2() } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: NormalBlending,
    }),
  );
  const grid = addMesh(track(new PlaneGeometry(90, 90)), gridMat, 1);
  grid.position.z = -14;

  // ── Thread strip (rebuilt as the stations move) ───────────────────────────
  const threadCount = (KNOTS[KNOTS.length - 1] * SAMPLES_PER_SEG + 1) * 2;
  const threadGeo = track(new BufferGeometry());
  const threadPos = new BufferAttribute(new Float32Array(threadCount * 3), 3).setUsage(DynamicDrawUsage);
  const threadLen = new BufferAttribute(new Float32Array(threadCount), 1).setUsage(DynamicDrawUsage);
  const threadSide = new BufferAttribute(new Float32Array(threadCount), 1);
  for (let i = 0; i < threadCount; i++) threadSide.array[i] = i % 2 ? 1 : -1;
  threadGeo.setAttribute("position", threadPos);
  threadGeo.setAttribute("aLen", threadLen);
  threadGeo.setAttribute("aSide", threadSide);
  // Triangle-strip indices as a plain triangle list
  const idx = [];
  for (let i = 0; i < threadCount / 2 - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  threadGeo.setIndex(idx);
  const threadMat = material(
    SH.threadFrag,
    {
      uDrawLen: { value: 0 },
      uSewing: { value: 0 },
      uMarch: { value: 0 },
      uAlpha: { value: 1 },
      uFlash: { value: 0 },
      uColor: { value: toColor(pal.glow) },
      uHead: { value: toColor(pal.white) },
    },
    SH.threadVert,
  );
  threadMat.side = DoubleSide; // the strip's winding flips as the curve turns
const thread = addMesh(threadGeo, threadMat, 2);
  // Sampled curve: positions and cumulative arc length, reused for tokens
  const curvePts = Array.from({ length: threadCount / 2 }, () => new Vector3());
  const curveLen = new Float32Array(threadCount / 2);

  // Needle glow at the sewing head
  const needleMat = material(SH.glowFrag, { uColor: { value: toColor(pal.glow) }, uAlpha: { value: 0 } });
  const needle = addMesh(track(new PlaneGeometry(0.75, 0.75)), needleMat, 3);

  // ── Envelope tokens (one instanced draw) ──────────────────────────────────
  const tokenMat = material(SH.tokenFrag, { tMap: { value: null } }, SH.tokenVert);
  const tokenMesh = new InstancedMesh(track(new PlaneGeometry(TOKEN_W, TOKEN_H)), tokenMat, TOKENS);
  const tokenAlpha = new InstancedBufferAttribute(new Float32Array(TOKENS), 1).setUsage(DynamicDrawUsage);
  tokenMesh.geometry.setAttribute("aAlpha", tokenAlpha);
  tokenMesh.renderOrder = 4;
  tokenMesh.frustumCulled = false;
  scene.add(tokenMesh);
  const dummy = new Object3D();

  // ── Station cards (stitch-zip shader) ─────────────────────────────────────
  const m = MARGIN / DP;
  const stationGeo = track(new PlaneGeometry(ST_W + 2 * m, ST_H + 2 * m));
  // Draw order: deeper stations (and their tiles and chips) draw first, so a
  // nearer station's tiles always sit over a farther station's chips
  const groupOrder = (k) => 10 + (STATIONS.length - 1 - k) * 10;
  const stationMeshes = STATIONS.map((id, k) =>
    addMesh(
      stationGeo,
      material(SH.cardFrag, {
        tBroken: { value: null },
        tFixed: { value: null },
        uFix: { value: 0 },
        uGrey: { value: 0 },
        uAlpha: { value: 1 },
        uFlash: { value: 0 },
        uMargin: { value: new Vector2(m / (ST_W + 2 * m), m / (ST_H + 2 * m)) },
        uSeam: { value: toColor(pal.glow) },
      }),
      groupOrder(k),
    ),
  );

  // ── Panels: tiles, chips and the counter share one shader ─────────────────
  const panelUniforms = () => ({
    tMap: { value: null },
    uRect: { value: new Vector4(0, 0, 1, 1) },
    uAlpha: { value: 1 },
    uGlow: { value: 0 },
    uGrey: { value: 0 },
    uFlash: { value: 0 },
  });
  const counterMesh = addMesh(track(new PlaneGeometry(COUNTER_W, COUNTER_H)), material(SH.panelFrag, panelUniforms()), 60);
  const tileGeo = track(new PlaneGeometry(TILE_W + 2 * m, TILE_H + 2 * m));
  const tileMeshes = TILES.map((tl) => addMesh(tileGeo, material(SH.panelFrag, panelUniforms()), groupOrder(tl.station) + 2));
  const chipGeo = track(new PlaneGeometry(1, 1)); // scaled to each chip's size
  const chipMeshes = CHIPS.map((ch) => addMesh(chipGeo, material(SH.panelFrag, panelUniforms()), groupOrder(ch.station) + 1));

  // ── Textures (rebuilt when fonts load or the compact breakpoint flips) ────
  let compact = window.innerWidth < 767;
  let texScale = compact ? 1.5 : 2;
  let painter;
  let chipRects = [];
  let counterCanvas;
  let counterTex;
  let counterKey = "";

  const makeTexture = (cnv) => {
    const t = new CanvasTexture(cnv);
    t.colorSpace = NoColorSpace;
    t.premultiplyAlpha = true;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = maxAniso;
    textures.push(t);
    return t;
  };

  const buildTextures = () => {
    textures.forEach((t) => t.dispose());
    textures = [];
    texScale = compact ? 1.5 : 2;
    painter = createPainter({ fonts, pal });
    STATIONS.forEach((id, i) => {
      const u = stationMeshes[i].material.uniforms;
      u.tBroken.value = makeTexture(painter.station(id, "broken", texScale));
      u.tFixed.value = makeTexture(painter.station(id, "fixed", texScale));
    });
    TILES.forEach((tile, i) => {
      tileMeshes[i].material.uniforms.tMap.value = makeTexture(painter.tile(tile, texScale));
    });
    const atlas = painter.chipAtlas(
      CHIPS.map((c) => c.label),
      texScale,
    );
    const atlasTex = makeTexture(atlas.canvas);
    chipRects = atlas.rects;
    chipMeshes.forEach((mesh, i) => {
      const r = chipRects[i];
      mesh.material.uniforms.tMap.value = atlasTex;
      mesh.material.uniforms.uRect.value.set(r.u0, r.v0, r.u1, r.v1);
    });
    tokenMat.uniforms.tMap.value = makeTexture(painter.token(texScale));
    counterCanvas = painter.counter(0, false, texScale);
    counterTex = makeTexture(counterCanvas);
    counterMesh.material.uniforms.tMap.value = counterTex;
    counterKey = "";
  };

  // ── Layout: CSS owns it, the scene measures it ────────────────────────────
  let L = layout(1, 1.2);
  const measure = () => {
    const r = root.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const W = Math.max(1, r.width);
    const H = Math.max(1, r.height);
    const sx = s.left - r.left;
    const sy = s.top - r.top;
    const sw = Math.max(1, s.width);
    const sh = Math.max(1, s.height);
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 767 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    // The camera frames the stage; the canvas shows the whole section
    camera.aspect = sw / sh;
    camera.setViewOffset(sw, sh, -sx, -sy, W, H);
    camera.updateProjectionMatrix();

    // Blend wide and tall arrangements on aspect and width. This hero's
    // wide arrangement suits stages down to square, so the aspect band sits
    // lower than usual and narrow phone stages switch on width instead.
    const aspect = sw / sh;
    const nAspect = 1 - smooth(clamp01((aspect - 0.95) / (1.05 - 0.95)));
    const nWidth = 1 - smooth(clamp01((sw - 530) / 30));
    L = layout(Math.max(nAspect, nWidth), aspect);

    // Band: stacked layouts keep the 3D between the stage's top and bottom;
    // desktop runs from just left of the stage to the right edge, below
    // the site header
    const f = 44 * dpr;
    band.uFeather.value = f;
    if (window.innerWidth < 1025) {
      band.uBand.value.set(-f, (H - (sy + sh)) * dpr, W * dpr + f, (H - sy) * dpr);
    } else {
      const header = document.querySelector("header");
      const headerH = header ? header.getBoundingClientRect().height : 0;
      band.uBand.value.set((sx - 40) * dpr, -f, W * dpr + f, (H - headerH) * dpr);
    }

    // Backdrop lift behind the stage, glow off centre (device px, gl space)
    const cx = (sx + sw / 2) * dpr;
    const cy = (H - (sy + sh / 2)) * dpr;
    backdropMat.uniforms.uLift.value.set(cx, cy, Math.max(sw, sh) * 0.8 * dpr);
    backdropMat.uniforms.uGlowAt.value.set(cx + sw * 0.28 * dpr, cy + sh * 0.22 * dpr, sw * 0.65 * dpr);
  };

  // ── Thread geometry from the current station positions ────────────────────
  const tmpA = new Vector3();
  const tmpB = new Vector3();
  let knotLen = new Array(KNOTS.length).fill(0);
  const buildThread = (stations) => {
    const pts = threadPoints(stations).map((p) => new Vector3(...p));
    const curve = new CatmullRomCurve3(pts, false, "centripetal");
    const n = curvePts.length;
    for (let i = 0; i < n; i++) curve.getPoint(i / (n - 1), curvePts[i]);
    curveLen[0] = 0;
    for (let i = 1; i < n; i++) curveLen[i] = curveLen[i - 1] + curvePts[i].distanceTo(curvePts[i - 1]);
    knotLen = KNOTS.map((k) => curveLen[k * SAMPLES_PER_SEG]);
    // Strip: offset each sample sideways in the XY plane (it faces the camera)
    for (let i = 0; i < n; i++) {
      tmpA.copy(curvePts[Math.min(n - 1, i + 1)]).sub(curvePts[Math.max(0, i - 1)]);
      let nx = -tmpA.y;
      let ny = tmpA.x;
      const nl = Math.hypot(nx, ny) || 1;
      nx = (nx / nl) * THREAD_HALF_W;
      ny = (ny / nl) * THREAD_HALF_W;
      const p = curvePts[i];
      threadPos.setXYZ(i * 2, p.x - nx, p.y - ny, p.z);
      threadPos.setXYZ(i * 2 + 1, p.x + nx, p.y + ny, p.z);
      threadLen.array[i * 2] = curveLen[i];
      threadLen.array[i * 2 + 1] = curveLen[i];
    }
    threadPos.needsUpdate = true;
    threadLen.needsUpdate = true;
  };
  // Knot space (0..7) to arc length
  const knotToLen = (k) => {
    const i = Math.min(KNOTS.length - 2, Math.max(0, Math.floor(k)));
    const f = clamp01(k - i);
    return knotLen[i] + (knotLen[i + 1] - knotLen[i]) * f;
  };
  // Point on the thread at an arc length
  const pointAt = (len, out) => {
    const n = curvePts.length;
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (curveLen[mid] < len) lo = mid;
      else hi = mid;
    }
    const f = clamp01((len - curveLen[lo]) / (curveLen[hi] - curveLen[lo] || 1));
    return out.copy(curvePts[lo]).lerp(curvePts[hi], f);
  };

  // ── Apply one story state to the scene ────────────────────────────────────
  const apply = (S) => {
    // Camera
    camera.position.set(...S.cam.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...S.cam.target);
    camera.rotateZ(S.cam.roll);
    gridMat.uniforms.uCentre.value.set(S.cam.target[0], S.cam.target[1]);

    // Stations
    S.stations.forEach((st, i) => {
      const mesh = stationMeshes[i];
      const u = mesh.material.uniforms;
      mesh.visible = st.sx * st.sy > 1e-4 && st.alpha > 0;
      mesh.position.set(st.x, st.y, st.z);
      mesh.scale.set(st.sx * st.s, st.sy * st.s, 1);
      u.uFix.value = st.fix;
      u.uGrey.value = st.grey;
      u.uAlpha.value = st.alpha;
      u.uFlash.value = st.flash * 0.5;
    });

    // Tiles
    S.tiles.forEach((tl, i) => {
      const mesh = tileMeshes[i];
      const u = mesh.material.uniforms;
      mesh.visible = tl.sx * tl.sy > 1e-4 && tl.alpha > 0;
      mesh.position.set(tl.x, tl.y, tl.z);
      mesh.scale.set(tl.s * tl.sx, tl.s * tl.sy, 1);
      u.uAlpha.value = tl.alpha;
      u.uGlow.value = tl.glow;
      u.uFlash.value = tl.flash * 0.5;
    });

    // Chips ride on their station's right-hand area
    S.chips.forEach((ch, i) => {
      const mesh = chipMeshes[i];
      const st = S.stations[ch.station];
      const r = chipRects[i];
      const u = mesh.material.uniforms;
      mesh.visible = ch.sx * ch.sy > 1e-4 && ch.alpha > 0;
      mesh.position.set(st.x + (ST_W / 2 + 0.12 - r.w / 2) * st.s, st.y + ch.y * st.s, st.z + 0.01);
      mesh.scale.set(r.w * ch.sx * st.s, r.h * ch.sy * st.s, 1);
      u.uAlpha.value = ch.alpha;
      u.uGrey.value = ch.grey;
      u.uFlash.value = ch.flash * 0.5;
    });

    // Counter: redraw its canvas only when the shown value changes
    const c = S.counter;
    counterMesh.visible = c.sx * c.sy > 1e-4 && c.alpha > 0;
    counterMesh.position.set(c.x, c.y, c.z);
    counterMesh.scale.set(c.s * c.sx, c.s * c.sy, 1);
    counterMesh.material.uniforms.uFlash.value = c.flash * 0.5;
    const key = `${c.value}${c.plus ? "+" : ""}`;
    if (counterMesh.visible && key !== counterKey) {
      counterKey = key;
      painter.counter(c.value, c.plus, texScale, counterCanvas);
      counterTex.needsUpdate = true;
    }

    // Thread, needle and tokens
    const th = S.thread;
    const threadOn = th.draw > 0 || S.tokens.length > 0;
    thread.visible = th.draw > 0 && th.alpha > 0;
    if (threadOn) buildThread(S.stations);
    const drawLen = knotToLen(th.draw);
    const tu = threadMat.uniforms;
    tu.uDrawLen.value = drawLen;
    tu.uSewing.value = th.sewing;
    tu.uMarch.value = th.march;
    tu.uAlpha.value = th.alpha;
    tu.uFlash.value = th.flash * 0.6;
    needle.visible = th.sewing > 0 && th.draw > 0;
    if (needle.visible) {
      pointAt(drawLen, tmpB);
      needle.position.copy(tmpB);
      needleMat.uniforms.uAlpha.value = th.alpha;
    }
    let count = 0;
    S.tokens.forEach((tk) => {
      if (count >= TOKENS) return;
      const len = tk.knot !== undefined ? knotToLen(tk.knot) : tk.frac * curveLen[curveLen.length - 1];
      if (len > drawLen + 0.05) return;
      pointAt(len, dummy.position);
      dummy.updateMatrix();
      tokenMesh.setMatrixAt(count, dummy.matrix);
      tokenAlpha.array[count] = Math.min(1, tk.alpha) * th.alpha;
      count++;
    });
    tokenMesh.count = count;
    tokenMesh.visible = count > 0;
    tokenMesh.instanceMatrix.needsUpdate = true;
    tokenAlpha.needsUpdate = true;
  };

  // ── Clock and loop ────────────────────────────────────────────────────────
  let t = reducedMotion ? BEATS[0].still : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let tabVisible = !document.hidden;
  let raf = 0;
  let last = 0;
  let lastBeat = -1;

  const renderAt = (time) => {
    apply(storyAt(time, L));
    renderer.render(scene, camera);
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat?.(beat);
    }
    const b = BEATS[beat];
    onProgress?.(beat, clamp01((time - b.start) / (b.end - b.start)));
  };

  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; // capped
    last = now;
    t = (t + dt) % LOOP;
    renderAt(t);
    schedule();
  };
  // Run only while playing, on screen and with the tab visible
  const schedule = () => {
    if (playing && onScreen && tabVisible) {
      if (!raf) raf = requestAnimationFrame(tick);
    } else {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }
  };

  // ── Observers and listeners ───────────────────────────────────────────────
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(root);

  const onVisibility = () => {
    tabVisible = !document.hidden;
    schedule();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    measure();
    const nowCompact = window.innerWidth < 767;
    if (nowCompact !== compact) {
      compact = nowCompact;
      buildTextures();
    }
    renderAt(t);
  });
  ro.observe(root);
  ro.observe(stage);

  // Redraw canvas text if a web font arrives late
  const onFonts = () => {
    buildTextures();
    renderAt(t);
  };
  document.fonts.addEventListener("loadingdone", onFonts);

  // ── First frame ───────────────────────────────────────────────────────────
  measure();
  buildTextures();
  renderAt(t);
  schedule();

  // ── Controls ──────────────────────────────────────────────────────────────
  return {
    play() {
      playing = true;
      schedule();
    },
    pause() {
      playing = false;
      schedule();
    },
    isPlaying: () => playing,
    // Step buttons: just after the camera arrives (or the still frame)
    jumpTo(i) {
      const b = BEATS[Math.max(0, Math.min(BEATS.length - 1, i))];
      t = reducedMotion ? b.still : b.jump;
      renderAt(t);
    },
    // Exact time, for previews and visual checks
    seek(time) {
      t = ((time % LOOP) + LOOP) % LOOP;
      renderAt(t);
    },
    dispose() {
      playing = false;
      schedule();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts.removeEventListener("loadingdone", onFonts);
      textures.forEach((tx) => tx.dispose());
      disposables.forEach((d) => d.dispose());
      tokenMesh.dispose();
      renderer.dispose();
    },
  };
}
