// app/services/ai-agent-development/(heroScene)/createAiAgentDevelopmentScene.js
// three.js scene, render loop and controls for the AI agent development hero.
//
// Loaded lazily by AiAgentDevelopmentHeroScene.jsx after idle, so three.js
// never delays the H1. Everything on screen comes from storyAt(t): this file
// builds the meshes once, then copies the story state onto them each frame.

// Only the three.js classes this scene uses
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ColorManagement,
  DoubleSide,
  Group,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";

// Story, timing, layout and camera (pure functions of t)
import {
  BEATS,
  CHIPS,
  FOV,
  LOOP,
  POLICY_Y,
  REF_Y,
  SIZE,
  SUPPORT_X,
  THREADS,
  TILES,
  beatAt,
  layout,
  pageY,
  PAGE_DP,
  seg,
  smooth,
  storyAt,
} from "./aiAgentDevelopmentTimeline";
// Canvas 2D drawing for every surface
import { DP, createPainter, makeSurface } from "./aiAgentDevelopmentTextures";
// GLSL
import {
  backdropFragment,
  backdropVertex,
  cardFragment,
  cardVertex,
  gridFragment,
  gridVertex,
  threadFragment,
  threadVertex,
} from "./aiAgentDevelopmentShaders";

const COMPACT = 767; // textures drop to 1.5× below this width
const STACKED = 1025; // below this the layout stacks and the band is full width
const PAD = 14; // dp of shadow room round each dynamic surface

// Draw order (flat layers: no depth test, z still gives parallax)
const ORDER = { backdrop: -20, grid: -10, layer: [30, 20, 10], chipsFront: 45, summary: 40, stamp: 41, tiles: 50 };

// ── Font and palette ─────────────────────────────────────────────────────────
// Reads the hero's font, waits (at most 1.5 s) for the site font to load so
// canvas text never falls back to a serif.
async function loadFonts(root) {
  const cssFamily = getComputedStyle(root).fontFamily || "sans-serif";
  const family = `${cssFamily}, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
  if (document.fonts?.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load(`400 17px ${cssFamily}`),
        document.fonts.load(`700 20px ${cssFamily}`),
      ]).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  }
  return family;
}

// Palette from the --ag-* custom properties set from globals.scss tokens
function readPalette(root) {
  const cs = getComputedStyle(root);
  const v = (name) => cs.getPropertyValue(`--ag-${name}`).trim();
  return {
    bg: v("bg"),
    mid: v("mid"),
    surface: v("surface"),
    accent: v("accent"),
    accentDark: v("accent-dark"),
    accentOnDark: v("accent-on-dark"),
    error: v("error"),
    white: v("white"),
    paper: v("paper"),
    line: v("line"),
    ink: v("ink"),
    text2: v("text-2"),
    muted: v("muted"),
    white12: v("white-12"),
    white18: v("white-18"),
    white55: v("white-55"),
    white75: v("white-75"),
    white90: v("white-90"),
  };
}

// Normalises any CSS colour to a THREE.Color (canvas does the parsing)
function toColor(css) {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.fillStyle = css;
  return new Color(ctx.fillStyle.startsWith("#") ? ctx.fillStyle : ctx.fillStyle.replace(/,\s*[\d.]+\)$/, ")").replace("rgba", "rgb"));
}

// Rounds every number so a texture redraws only when its state visibly changes
const stateKey = (state) => JSON.stringify(state, (_, v) => (typeof v === "number" ? Math.round(v * 40) / 40 : v));

// ── Thread geometry ──────────────────────────────────────────────────────────
// A triangle strip along a curve from a (finding) to b (source), bulging
// towards the camera. `slack` holds the offset for the loose, sagging state.
function threadGeometry(a, b) {
  const N = 48;
  const width = 0.036;
  const A = [a[0], a[1], 0.03];
  const B = [b[0], b[1], 0.06];
  const C = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.12, 0.28]; // control point
  const at = (u) => A.map((_, k) => (1 - u) * (1 - u) * A[k] + 2 * (1 - u) * u * C[k] + u * u * B[k]);

  const pos = [];
  const slack = [];
  const us = [];
  const vs = [];
  const idx = [];
  let len = 0;
  let prev = null;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = at(u);
    const q = at(Math.min(1, u + 1 / N));
    const p0 = at(Math.max(0, u - 1 / N));
    const tx = q[0] - p0[0];
    const ty = q[1] - p0[1];
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    prev = p;
    const sag = Math.sin(Math.PI * u);
    for (const side of [-1, 1]) {
      pos.push(p[0] + nx * side * (width / 2), p[1] + ny * side * (width / 2), p[2]);
      slack.push(0, -0.22 * sag, 0.06 * sag);
      us.push(u);
      vs.push(side);
    }
    if (i < N) {
      const j = i * 2;
      idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("slack", new BufferAttribute(new Float32Array(slack), 3));
  g.setAttribute("u", new BufferAttribute(new Float32Array(us), 1));
  g.setAttribute("v", new BufferAttribute(new Float32Array(vs), 1));
  g.setIndex(idx);
  return { geometry: g, length: len };
}

// ── Scene factory ────────────────────────────────────────────────────────────
export async function createAiAgentDevelopmentScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Canvas colours must match the CSS exactly: no colour management
  ColorManagement.enabled = false;

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  // Everything created here is tracked so dispose() can free it
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  let family = await loadFonts(root);
  let pal = readPalette(root);
  let painter = createPainter({ family, pal });

  // Uniforms shared by reference with every content material
  const shared = {
    uBand: { value: new Vector4(0, 0, 1e5, 1e5) },
    uFeather: { value: 44 },
    uSat: { value: 1 },
  };

  // ── Backdrop and grid ──
  const backdropMat = track(
    new ShaderMaterial({
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uBg: { value: toColor(pal.bg) },
        uMid: { value: toColor(pal.mid) },
        uGlow: { value: toColor(pal.accentOnDark) },
        uStage: { value: new Vector3(0, 0, 500) },
        uGlowPos: { value: new Vector2(0, 0) },
      },
    }),
  );
  const backdrop = new Mesh(track(new PlaneGeometry(2, 2)), backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = ORDER.backdrop;
  scene.add(backdrop);

  const gridMat = track(
    new ShaderMaterial({
      vertexShader: gridVertex,
      fragmentShader: gridFragment,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { uLine: { value: toColor(pal.white) }, uCam: { value: new Vector3() } },
    }),
  );
  const grid = new Mesh(track(new PlaneGeometry(90, 60)), gridMat);
  grid.position.set(0, 0, -12);
  grid.frustumCulled = false;
  grid.renderOrder = ORDER.grid;
  scene.add(grid);

  // ── Textured cards ──
  const makeTexture = (cnv) => {
    const tex = track(new CanvasTexture(cnv));
    tex.colorSpace = NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.generateMipmaps = false;
    tex.minFilter = LinearFilter;
    tex.magFilter = LinearFilter;
    return tex;
  };

  const cardMaterial = (tex, uv = [0, 0, 1, 1]) =>
    track(
      new ShaderMaterial({
        vertexShader: cardVertex,
        fragmentShader: cardFragment,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          ...shared,
          uMap: { value: tex },
          uUvRect: { value: new Vector4(...uv) },
          uOpacity: { value: 0 },
          uFlash: { value: 0 },
          uBright: { value: 0 },
        },
      }),
    );

  // A mesh sized to its card plus shadow padding (dp → world units)
  const cardMesh = (wDp, hDp, pad, mat, order) => {
    const m = new Mesh(track(new PlaneGeometry((wDp + pad * 2) / DP, (hDp + pad * 2) / DP)), mat);
    m.renderOrder = order;
    m.frustumCulled = false;
    return m;
  };

  // Dynamic surfaces: redrawn only when their rounded state changes
  let texScale = window.innerWidth < COMPACT ? 1.5 : 2;
  const dynamic = [];
  const addDynamic = (wDp, hDp, draw, order, parent) => {
    const s = makeSurface(wDp, hDp, texScale, PAD);
    const tex = makeTexture(s.canvas);
    const mesh = cardMesh(wDp, hDp, PAD, cardMaterial(tex), order);
    parent.add(mesh);
    const item = { s, tex, mesh, draw, key: "", wDp, hDp };
    dynamic.push(item);
    return item;
  };
  const update = (item, state) => {
    const key = stateKey(state);
    if (key === item.key) return;
    item.key = key;
    item.draw(item.s, state);
    item.tex.needsUpdate = true;
  };

  // ── Layers: one group per application page with its support and threads ──
  const pageW = SIZE.page.w * DP;
  const pageH = SIZE.page.h * DP;
  const layers = [0, 1, 2].map((i) => {
    const group = new Group();
    scene.add(group);
    const base = ORDER.layer[i];
    const page = addDynamic(pageW, pageH, (s, ui) => painter.page(s, i, ui), base, group);
    return { group, page, base, support: [], threads: [] };
  });

  // Support cards, positioned in layer-local space
  const sourceW = SIZE.source.w * DP;
  const sources = [0, 1, 2].map((k) => {
    const item = addDynamic(sourceW, SIZE.source.h * DP, (s, ui) => painter.source(s, k, ui), layers[0].base + 1, layers[0].group);
    item.mesh.position.set(SUPPORT_X, pageY(PAGE_DP.rows[k]), 0.05);
    return item;
  });
  const policy = addDynamic(SIZE.policy.w * DP, SIZE.policy.h * DP, (s, ui) => painter.policy(s, ui), layers[1].base + 1, layers[1].group);
  policy.mesh.position.set(SUPPORT_X, POLICY_Y, 0.05);
  const refs = [0, 1].map((k) => {
    const item = addDynamic(SIZE.ref.w * DP, SIZE.ref.h * DP, (s, ui) => painter.ref(s, k, ui), layers[2].base + 1, layers[2].group);
    item.mesh.position.set(SUPPORT_X, REF_Y[k], 0.05);
    return item;
  });

  // Threads
  const threadMeshes = THREADS.map((th) => {
    const { geometry, length } = threadGeometry(th.a, th.b);
    track(geometry);
    const mat = track(
      new ShaderMaterial({
        vertexShader: threadVertex,
        fragmentShader: threadFragment,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide, // the strip's winding faces away from the camera
        uniforms: {
          ...shared,
          uProg: { value: 0 },
          uTaut: { value: 0 },
          uLen: { value: length },
          uOpacity: { value: 0 },
          uCore: { value: toColor(pal.accentOnDark) },
          uEdge: { value: toColor(pal.accentDark) },
        },
      }),
    );
    const mesh = new Mesh(geometry, mat);
    mesh.renderOrder = layers[th.layer].base + 2;
    mesh.frustumCulled = false;
    layers[th.layer].group.add(mesh);
    return mesh;
  });

  // Summary and stamp
  const summary = addDynamic(SIZE.summary.w * DP, SIZE.summary.h * DP, (s, ui) => painter.summary(s, ui), ORDER.summary, scene);
  let stampSurface = makeSurface(SIZE.stamp.w * DP, SIZE.stamp.h * DP, texScale, PAD);
  let stampTex = makeTexture(stampSurface.canvas);
  const stamp = cardMesh(SIZE.stamp.w * DP, SIZE.stamp.h * DP, PAD, cardMaterial(stampTex), ORDER.stamp);
  scene.add(stamp);

  // Chips and tiles: one atlas each, one mesh per item with its own UVs
  let chipAtlas;
  let tileAtlas;
  let chipTex;
  let tileTex;
  const chips = [];
  const tiles = [];
  let chipW = CHIPS.map(() => 1.4);

  // (Re)builds atlases and static textures, and resizes the atlas meshes
  const buildStatic = () => {
    painter.stamp(stampSurface);
    stampTex.needsUpdate = true;

    chipAtlas = painter.chipAtlas(CHIPS.map((c) => c.label), texScale);
    tileAtlas = painter.tileAtlas(TILES, SIZE.tile.w * DP, SIZE.tile.h * DP, texScale);
    chipTex?.dispose();
    tileTex?.dispose();
    chipTex = makeTexture(chipAtlas.canvas);
    tileTex = makeTexture(tileAtlas.canvas);
    chipW = chipAtlas.rects.map((r) => r.wDp / DP);

    const place = (list, atlas, tex, order) =>
      atlas.rects.forEach((r, i) => {
        if (list[i]) {
          scene.remove(list[i]);
          list[i].geometry.dispose();
          list[i].material.dispose();
        }
        const mesh = cardMesh(r.wDp, r.hDp, r.pad, cardMaterial(tex, r.uv), order);
        scene.add(mesh);
        list[i] = mesh;
      });
    place(chips, chipAtlas, chipTex, ORDER.chipsFront);
    place(tiles, tileAtlas, tileTex, ORDER.tiles);
  };

  // Redraws every texture (after a font loads or the compact breakpoint flips).
  // Canvas sizes can change, so each texture is replaced rather than resized.
  const rebuildTextures = () => {
    for (const item of dynamic) {
      item.s = makeSurface(item.wDp, item.hDp, texScale, PAD);
      item.tex.dispose();
      item.tex = makeTexture(item.s.canvas);
      item.mesh.material.uniforms.uMap.value = item.tex;
      item.key = "";
    }
    stampSurface = makeSurface(SIZE.stamp.w * DP, SIZE.stamp.h * DP, texScale, PAD);
    stampTex.dispose();
    stampTex = makeTexture(stampSurface.canvas);
    stamp.material.uniforms.uMap.value = stampTex;
    buildStatic();
  };
  buildStatic();

  // ── Layout and band ──
  let L = layout(0, 1.2, chipW);
  let dpr = 1;

  const measure = () => {
    const sr = root.getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    const W = Math.max(1, sr.width);
    const H = Math.max(1, sr.height);
    const sx = st.left - sr.left;
    const sy = st.top - sr.top;
    const sw = Math.max(1, st.width);
    const sh = Math.max(1, st.height);

    // Compact textures below the phone breakpoint
    const nextScale = window.innerWidth < COMPACT ? 1.5 : 2;
    if (nextScale !== texScale) {
      texScale = nextScale;
      rebuildTextures();
    }

    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < COMPACT ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    // The camera frames the stage; the canvas covers the whole section
    camera.aspect = sw / sh;
    camera.setViewOffset(sw, sh, -sx, -sy, W, H);
    camera.updateProjectionMatrix();

    // Narrow stages get the tall layout: blend on aspect AND width, in narrow
    // bands so tiles never sit half-way between arrangements
    const aspect = sw / sh;
    const n = Math.max(1 - smooth((aspect - 0.95) / 0.1), 1 - smooth((sw - 570) / 30));
    L = layout(n, aspect, chipW);

    // Band: full width between the stage's top and bottom when stacked;
    // from just left of the stage to the right edge (below the header) on desktop
    const F = 44;
    const stacked = window.innerWidth < STACKED;
    const x0 = stacked ? -F : sx - 24;
    const x1 = W + F;
    // Stacked: reaches 20px past the stage so the feather sits mostly in the gaps
    const yTop = stacked ? sy - 20 : Math.max(0, sy - 40);
    const yBot = stacked ? sy + sh + 20 : H + F;
    shared.uBand.value.set(x0 * dpr, (H - yBot) * dpr, x1 * dpr, (H - yTop) * dpr);
    shared.uFeather.value = F * dpr;

    // Backdrop lift centred on the stage, glow up and to the left of it
    const cx = (sx + sw / 2) * dpr;
    const cy = (H - (sy + sh / 2)) * dpr;
    const r = Math.max(sw, sh) * 0.75 * dpr;
    backdropMat.uniforms.uStage.value.set(cx, cy, r);
    backdropMat.uniforms.uGlowPos.value.set(cx - sw * 0.28 * dpr, cy + sh * 0.3 * dpr);
  };

  // ── Apply one frame of story ──
  let t = reducedMotion ? BEATS[0].still : 0;
  let lastBeat = -1;

  const setCard = (mesh, { pos, sx = 1, sy = 1, alpha = 1, flash = 0, bright = 0, rot = 0 }) => {
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), 1);
    mesh.rotation.z = rot;
    const u = mesh.material.uniforms;
    u.uOpacity.value = alpha;
    u.uFlash.value = flash;
    u.uBright.value = bright;
    mesh.visible = alpha > 0.002;
  };

  const render = () => {
    const st = storyAt(t, L);

    camera.position.set(...st.camera.pos);
    camera.up.set(...st.camera.up);
    camera.lookAt(...st.camera.target);
    gridMat.uniforms.uCam.value.copy(camera.position);
    shared.uSat.value = st.sat;

    // Layers and their contents
    st.layers.forEach((ly, i) => {
      const layer = layers[i];
      layer.group.position.set(...ly.pos);
      layer.group.scale.setScalar(ly.scale);
      layer.group.visible = ly.alpha > 0.002;
      update(layer.page, st.pages[i]);
      setCard(layer.page.mesh, { alpha: ly.alpha });
    });
    sources.forEach((item, k) => {
      const s = st.support.sources[k];
      update(item, { link: s.link });
      setCard(item.mesh, { sx: s.scale, sy: s.scale, alpha: s.alpha * st.layers[0].alpha });
    });
    update(policy, { rows: st.support.policy.rows });
    setCard(policy.mesh, {
      sx: st.support.policy.scale,
      sy: st.support.policy.scale,
      alpha: st.support.policy.alpha * st.layers[1].alpha,
    });
    refs.forEach((item, k) => {
      const s = st.support.refs[k];
      update(item, { link: s.link });
      setCard(item.mesh, { sx: s.scale, sy: s.scale, alpha: s.alpha * st.layers[2].alpha });
    });
    threadMeshes.forEach((mesh, k) => {
      const th = st.threads[k];
      const u = mesh.material.uniforms;
      u.uProg.value = th.prog;
      u.uTaut.value = th.taut;
      u.uOpacity.value = st.layers[THREADS[k].layer].alpha;
      mesh.visible = th.prog > 0;
    });

    // Chips: in front of the pack until parked, then drawn with their layer
    chips.forEach((mesh, k) => {
      const c = st.chips[k];
      mesh.renderOrder = c.parked ? layers[CHIPS[k].layer].base + 3 : ORDER.chipsFront;
      setCard(mesh, c);
    });
    tiles.forEach((mesh, k) => setCard(mesh, st.tiles[k]));

    update(summary, st.summary.ui);
    setCard(summary.mesh, st.summary);
    setCard(stamp, st.stamp);

    renderer.render(scene, camera);

    // Step buttons and captions (written straight to the DOM by the client)
    const b = beatAt(t);
    if (b !== lastBeat) {
      lastBeat = b;
      onBeat?.(b);
    }
    onProgress?.(b, seg(t, BEATS[b].start, BEATS[b].end));
  };

  // ── Loop: runs only while playing, on screen and in a visible tab ──
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    t = (t + dt) % LOOP;
    render();
    schedule();
  };
  function schedule() {
    if (raf || !playing || !onScreen || document.hidden) return;
    if (!last) last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  });
  io.observe(root);

  const onVisibility = () => (document.hidden ? stop() : schedule());
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);

  // Redraw canvas text if the site font arrives late
  const onFonts = async () => {
    family = await loadFonts(root);
    painter = createPainter({ family, pal });
    rebuildTextures();
    measure();
    render();
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);

  measure();
  render();
  schedule();

  // ── Controls ──
  return {
    play() {
      if (reducedMotion) return;
      playing = true;
      schedule();
    },
    pause() {
      playing = false;
      stop();
    },
    isPlaying: () => playing,
    jumpTo(i) {
      const beat = BEATS[Math.max(0, Math.min(BEATS.length - 1, i))];
      t = reducedMotion ? beat.still : beat.jump;
      render();
    },
    seek(time) {
      t = ((time % LOOP) + LOOP) % LOOP;
      render();
    },
    dispose() {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      chipTex?.dispose();
      tileTex?.dispose();
      chips.concat(tiles).forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    },
  };
}
