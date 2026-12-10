// app/services/microsoft-excel/excel-formulas-and-custom-formulas/(heroScene)/createExcelFormulasScene.js

/*
  three.js scene, loop and controls for the Excel Formulas hero. Loaded
  lazily by ExcelFormulasHeroScene.jsx after the page is idle, so three.js
  never delays the H1.

  Everything visible is computed from storyAt(t) and cameraAt(t) in the
  timeline; this file only turns that state into meshes and uniforms.
*/

// Only the three.js classes this scene uses
import {
  ColorManagement,
  CustomBlending,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  Object3D,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  CanvasTexture,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";

// Story, timing, layout and camera (pure functions of time)
import {
  BEATS,
  CHIPS,
  DP,
  FOV,
  LOOP,
  TILES,
  beatAt,
  cameraAt,
  isCompact,
  layout,
  layoutBlend,
  seg,
  storyAt,
} from "./excelFormulasTimeline";
// Canvas 2D drawing of every surface
import { PAD, TILE_PAD, createPainter } from "./excelFormulasTextures";
// GLSL
import {
  backdropFrag,
  backdropVert,
  cardFrag,
  chipFrag,
  chipVert,
  flatFrag,
  gridFrag,
  gridVert,
  planeVert,
} from "./excelFormulasShaders";

/* ─── Palette and fonts ──────────────────────────────────────────────────── */
// Custom properties set from globals.scss tokens in the stylesheet
const PALETTE = {
  bg: "--ef-bg",
  mid: "--ef-mid",
  surface: "--ef-surface",
  accent: "--ef-accent",
  accentDark: "--ef-accent-dark",
  glow: "--ef-glow",
  error: "--ef-error",
  white: "--ef-white",
  faint: "--ef-white-08",
  line: "--ef-white-12",
  lineStrong: "--ef-white-18",
  hair: "--ef-white-35",
  muted: "--ef-white-55",
  soft: "--ef-white-65",
  text: "--ef-white-88",
};

// "#rgb", "#rrggbb", "#rrggbbaa" or "rgb(a)(…)" → [r, g, b] in 0..255
const parseColour = (value) => {
  const v = value.trim();
  if (v.startsWith("#")) {
    let hex = v.slice(1);
    if (hex.length <= 4) hex = [...hex].map((ch) => ch + ch).join("");
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  const nums = v.match(/[\d.]+/g) || ["0", "0", "0"];
  return nums.slice(0, 3).map(Number);
};

const readPalette = (root) => {
  const cs = getComputedStyle(root);
  const css = {};
  const rgb255 = {};
  const rgb = {};
  Object.entries(PALETTE).forEach(([key, prop]) => {
    const value = cs.getPropertyValue(prop).trim() || "#000";
    css[key] = value;
    rgb255[key] = parseColour(value);
    rgb[key] = rgb255[key].map((n) => n / 255);
  });
  return { css, rgb255, rgb };
};

// Site font for canvas text, with a sans-serif fallback chain so canvas
// text never drops to a serif. Waits for the font, but never over 1.5 s.
const loadFonts = async (root) => {
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const fonts = {
    sans: `${family}, "Segoe UI", Helvetica, Arial, sans-serif`,
    mono: 'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, monospace',
  };
  if (document.fonts?.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load(`400 16px ${family}`),
        document.fonts.load(`700 16px ${family}`),
      ]).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  }
  return fonts;
};

const smoothstep = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/* ─── Scene ──────────────────────────────────────────────────────────────── */
export async function createExcelFormulasScene({
  canvas,
  stage,
  root,
  reducedMotion = false,
  onBeat,
  onProgress,
}) {
  // Canvas colours must match the CSS exactly
  ColorManagement.enabled = false;

  const pal = readPalette(root);
  let fonts = await loadFonts(root);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(pal.css.bg, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);

  // Everything created here is tracked and disposed together
  const trash = new Set();
  const track = (x) => {
    trash.add(x);
    return x;
  };

  /* Shared uniforms */
  const uBand = { value: new Vector4(0, 0, 1e5, 1e5) };
  const uFeather = { value: 44 };
  const flashCol = new Vector3(...pal.rgb.glow);

  const blend = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  };

  const toTexture = (source) => {
    const tex = new CanvasTexture(source);
    tex.colorSpace = NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    return tex;
  };

  const plane = track(new PlaneGeometry(1, 1));

  /* Backdrop: full-screen quad behind everything */
  const backdropMat = track(
    new ShaderMaterial({
      vertexShader: backdropVert,
      fragmentShader: backdropFrag,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uBg: { value: new Vector3(...pal.rgb.bg) },
        uMid: { value: new Vector3(...pal.rgb.mid) },
        uGlow: { value: new Vector3(...pal.rgb.glow) },
        uStageC: { value: new Vector2() },
        uStageR: { value: 1 },
      },
    }),
  );
  const backdrop = new Mesh(plane, backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  /* Grid: far plane in world space */
  const gridGeo = track(new PlaneGeometry(400, 260));
  const gridMat = track(
    new ShaderMaterial({
      vertexShader: gridVert,
      fragmentShader: gridFrag,
      ...blend,
      uniforms: {
        uLine: { value: new Vector3(...pal.rgb.white) },
        uCell: { value: 2.4 },
        uFocus: { value: new Vector2() },
      },
    }),
  );
  const grid = new Mesh(gridGeo, gridMat);
  grid.position.z = -60;
  grid.renderOrder = -9;
  grid.frustumCulled = false;
  scene.add(grid);

  /* Sheet card */
  const sheetMat = track(
    new ShaderMaterial({
      vertexShader: planeVert,
      fragmentShader: flatFrag,
      ...blend,
      uniforms: {
        uMap: { value: null },
        uOpacity: { value: 1 },
        uGrey: { value: 0 },
        uGlow: { value: 0 },
        uFlash: { value: 0 },
        uFlashCol: { value: flashCol },
        uBand,
        uFeather,
      },
    }),
  );
  const sheetMesh = new Mesh(plane, sheetMat);
  sheetMesh.frustumCulled = false;
  scene.add(sheetMesh);

  /* Formula layers */
  const layerMats = [0, 1, 2].map(() =>
    track(
      new ShaderMaterial({
        vertexShader: planeVert,
        fragmentShader: cardFrag,
        ...blend,
        uniforms: {
          uBroken: { value: null },
          uFixed: { value: null },
          uFix: { value: 0 },
          uOpacity: { value: 0 },
          uGrey: { value: 0 },
          uFlash: { value: 0 },
          uFlashCol: { value: flashCol },
          uBodyTop: { value: 0.7 },
          uBodyX: { value: new Vector2(0.05, 0.95) },
          uBand,
          uFeather,
        },
      }),
    ),
  );
  const layerMeshes = layerMats.map((mat) => {
    const mesh = new Mesh(plane, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });

  /* Tiles */
  const tileMats = TILES.map(() =>
    track(
      new ShaderMaterial({
        vertexShader: planeVert,
        fragmentShader: flatFrag,
        ...blend,
        uniforms: {
          uMap: { value: null },
          uOpacity: { value: 0 },
          uGrey: { value: 0 },
          uGlow: { value: 0 },
          uFlash: { value: 0 },
          uFlashCol: { value: flashCol },
          uBand,
          uFeather,
        },
      }),
    ),
  );
  const tileMeshes = tileMats.map((mat) => {
    const mesh = new Mesh(plane, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });

  /* Chips: one instanced draw */
  const chipGeo = track(new PlaneGeometry(1, 1));
  const chipRects = new InstancedBufferAttribute(new Float32Array(CHIPS.length * 4), 4);
  const chipAlpha = new InstancedBufferAttribute(new Float32Array(CHIPS.length), 1);
  chipGeo.setAttribute("aRect", chipRects);
  chipGeo.setAttribute("aAlpha", chipAlpha);
  const chipMat = track(
    new ShaderMaterial({
      vertexShader: chipVert,
      fragmentShader: chipFrag,
      ...blend,
      uniforms: { uMap: { value: null }, uGrey: { value: 0 }, uBand, uFeather },
    }),
  );
  const chips = new InstancedMesh(chipGeo, chipMat, CHIPS.length);
  chips.frustumCulled = false;
  scene.add(chips);
  const dummy = new Object3D();

  /* ─── Textures ─────────────────────────────────────────────────────────── */
  let L = null; // current layout
  let painter = null;
  let textures = []; // disposed on rebuild
  let chipInfo = null;
  let sheetTex = null;
  let sheetKey = "";
  const base = { sheet: [1, 1], layer: [1, 1], tile: [1, 1] }; // mesh sizes

  const buildTextures = (compact) => {
    textures.forEach((tex) => tex.dispose());
    textures = [];
    painter = createPainter({ fonts, pal, scale: compact ? 1.5 : 2 });
    const keep = (tex) => {
      textures.push(tex);
      return tex;
    };

    const sizes = layout(0, compact).sizes;
    base.sheet = [sizes.sheet[0] + (2 * PAD) / DP, sizes.sheet[1] + (2 * PAD) / DP];
    base.layer = [sizes.layer[0] + (2 * PAD) / DP, sizes.layer[1] + (2 * PAD) / DP];
    base.tile = [sizes.tile[0] + (2 * TILE_PAD) / DP, sizes.tile[1] + (2 * TILE_PAD) / DP];

    sheetKey = "";
    sheetTex = keep(toTexture(painter.sheet({ lookup: 0, totals: 0, custom: 0 }, compact)));
    sheetMat.uniforms.uMap.value = sheetTex;

    [0, 1, 2].forEach((i) => {
      const broken = painter.layer(i, false, compact);
      const fixed = painter.layer(i, true, compact);
      const u = layerMats[i].uniforms;
      u.uBroken.value = keep(toTexture(broken.canvas));
      u.uFixed.value = keep(toTexture(fixed.canvas));
      u.uBodyTop.value = broken.bodyTop;
      u.uBodyX.value.set(broken.bodyX[0], broken.bodyX[1]);
    });

    TILES.forEach((_, m) => {
      tileMats[m].uniforms.uMap.value = keep(toTexture(painter.tile(m, compact)));
    });

    chipInfo = painter.chipAtlas();
    chipMat.uniforms.uMap.value = keep(toTexture(chipInfo.canvas));
    chipInfo.chips.forEach((chip, k) => chipRects.setXYZW(k, ...chip.uv));
    chipRects.needsUpdate = true;
  };

  // Redraw the sheet only when its rounded state changes
  const updateSheet = (ui) => {
    const key = `${ui.lookup}${ui.totals}${ui.custom}`;
    if (key === sheetKey) return;
    sheetKey = key;
    sheetTex.image = painter.sheet(ui, L.compact);
    sheetTex.needsUpdate = true;
  };

  /* ─── Layout measuring ─────────────────────────────────────────────────── */
  let W = 1;
  let H = 1;
  let aspect = 1;
  const measure = () => {
    const r = root.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    const st = {
      x: s.left - r.left,
      y: s.top - r.top,
      w: Math.max(1, s.width),
      h: Math.max(1, s.height),
    };
    const dpr = Math.min(window.devicePixelRatio || 1, W < 767 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    // CSS owns the layout: the frustum is built for the stage and offset so
    // the canvas covering the whole section shows it in the right place.
    aspect = st.w / st.h;
    camera.aspect = aspect;
    camera.setViewOffset(st.w, st.h, -st.x, -st.y, W, H);
    camera.updateProjectionMatrix();

    // Band: full width between the stage's top and bottom when stacked; from
    // just left of the stage to the right edge on desktop.
    const stacked = window.innerWidth < 1025;
    const band = stacked
      ? { l: -1e4, t: st.y, r: W + 1e4, b: st.y + st.h }
      : { l: st.x - 44, t: st.y, r: W + 1e4, b: H + 1e4 };
    uBand.value.set(band.l * dpr, (H - band.b) * dpr, band.r * dpr, (H - band.t) * dpr);
    // 44 px feather, narrower on phones where the stage is under 300 px tall
    uFeather.value = (W < 767 ? 28 : 44) * dpr;

    const bu = backdropMat.uniforms;
    bu.uStageC.value.set((st.x + st.w / 2) * dpr, (H - (st.y + st.h / 2)) * dpr);
    bu.uStageR.value = Math.max(st.w, st.h) * 0.8 * dpr;

    const compact = isCompact(st.w);
    if (!L || L.compact !== compact) buildTextures(compact);
    L = layout(layoutBlend(st.w, aspect), compact);
  };

  /* ─── Render one frame ─────────────────────────────────────────────────── */
  const camPos = new Vector3();
  const camDir = new Vector3();
  const depthOf = (p) =>
    (p[0] - camPos.x) * camDir.x + (p[1] - camPos.y) * camDir.y + (p[2] - camPos.z) * camDir.z;
  // Fade things out as the camera pushes through them; hide what's behind
  const nearFade = (d) => (d <= 0.2 ? 0 : smoothstep(2.5, 6.0, d));

  const place = (mesh, pos, size, scale, opacity, bias) => {
    const d = depthOf(pos);
    const a = opacity * nearFade(d);
    const visible = a > 0.003 && scale[0] > 0.001 && scale[1] > 0.001;
    mesh.visible = visible;
    if (!visible) return 0;
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(size[0] * scale[0], size[1] * scale[1], 1);
    mesh.renderOrder = 100000 - Math.round(d * 100) + bias; // far first
    return a;
  };

  let time = 0;
  let lastBeat = -1;

  const render = () => {
    const story = storyAt(time, L);
    const cam = cameraAt(time, L, aspect);

    camera.position.set(...cam.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
    camera.rotateZ(cam.roll);
    camera.updateMatrixWorld();
    camPos.copy(camera.position);
    camera.getWorldDirection(camDir);
    gridMat.uniforms.uFocus.value.set(cam.target[0], cam.target[1]);

    // Sheet
    const sh = story.sheet;
    updateSheet(sh.ui);
    const sa = place(sheetMesh, sh.pos, base.sheet, sh.scale, sh.opacity, 0);
    sheetMat.uniforms.uOpacity.value = sa;
    sheetMat.uniforms.uGrey.value = story.grey;
    sheetMat.uniforms.uFlash.value = sh.flash;

    // Layers
    story.layers.forEach((ly, i) => {
      const u = layerMats[i].uniforms;
      u.uOpacity.value = place(layerMeshes[i], ly.pos, base.layer, ly.scale, ly.opacity, 2);
      u.uFix.value = ly.fix;
      u.uFlash.value = ly.flash;
      u.uGrey.value = story.grey;
    });

    // Tiles (drawn just above anything at the same depth)
    story.tiles.forEach((tl, m) => {
      const u = tileMats[m].uniforms;
      u.uOpacity.value = place(tileMeshes[m], tl.pos, base.tile, tl.scale, tl.opacity, 6);
      u.uGlow.value = tl.glow;
      u.uFlash.value = tl.flash;
      u.uGrey.value = story.grey;
    });

    // Chips
    let chipsShown = false;
    story.chips.forEach((ch, k) => {
      const size = chipInfo.chips[k].size;
      let alpha = 0;
      if (ch && ch.opacity > 0) alpha = ch.opacity * nearFade(depthOf(ch.pos));
      if (alpha > 0.003 && ch.scale[0] > 0.001) {
        dummy.position.set(...ch.pos);
        dummy.scale.set(size[0] * ch.scale[0], size[1] * ch.scale[1], 1);
        chipsShown = true;
      } else {
        dummy.position.set(0, 0, 0);
        dummy.scale.set(0, 0, 0);
        alpha = 0;
      }
      dummy.updateMatrix();
      chips.setMatrixAt(k, dummy.matrix);
      chipAlpha.setX(k, alpha);
    });
    chips.instanceMatrix.needsUpdate = true;
    chipAlpha.needsUpdate = true;
    chips.visible = chipsShown;
    chips.renderOrder = sheetMesh.renderOrder + 4;
    chipMat.uniforms.uGrey.value = story.grey;

    renderer.render(scene, camera);

    // Step buttons and captions
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat?.(beat);
    }
    onProgress?.(beat, seg(story.t, BEATS[beat].start, BEATS[beat].end));
  };

  /* ─── Loop ─────────────────────────────────────────────────────────────── */
  let playing = !reducedMotion;
  let onScreen = true;
  let tabVisible = !document.hidden;
  let raf = 0;
  let last = 0;

  const shouldRun = () => playing && onScreen && tabVisible;
  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time = (time + dt) % LOOP;
    render();
    schedule();
  };
  function schedule() {
    if (shouldRun()) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0; // no time jump when it wakes up
    }
  }

  /* ─── Observers and listeners ──────────────────────────────────────────── */
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(root);

  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);

  const onVisibility = () => {
    tabVisible = !document.hidden;
    schedule();
  };
  document.addEventListener("visibilitychange", onVisibility);

  // Late font arrivals: redraw every texture in the real font
  const onFonts = async () => {
    fonts = await loadFonts(root);
    buildTextures(L.compact);
    render();
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);

  /* ─── Start ────────────────────────────────────────────────────────────── */
  measure();
  if (reducedMotion) time = BEATS[0].still;
  render();
  schedule();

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
    // Step buttons: just after the camera arrives, or the still frame
    jumpTo(i) {
      const beat = BEATS[Math.max(0, Math.min(BEATS.length - 1, i))];
      time = reducedMotion ? beat.still : beat.jump;
      render();
    },
    // Exact time, for previews and visual checks
    seek(t) {
      time = ((t % LOOP) + LOOP) % LOOP;
      render();
    },
    dispose() {
      playing = false;
      schedule();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      textures.forEach((tex) => tex.dispose());
      trash.forEach((item) => item.dispose());
      chips.dispose();
      renderer.dispose();
    },
  };
}
