// app/services/microsoft-word/corporate-global-template-solution/(heroScene)/createGlobalTemplateScene.js
// three.js scene, loop and controls for the Corporate Global Template hero.
// Loaded lazily by GlobalTemplateHeroScene.jsx after the page is idle, so
// three.js never delays the H1. The story itself is a pure function of time
// in the timeline module; this file only turns that state into pixels.

// Only the three.js classes this scene uses (keeps the lazy chunk small)
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  CanvasTexture,
  Group,
  ColorManagement,
  LinearSRGBColorSpace,
  NoColorSpace,
  LinearFilter,
  LinearMipmapLinearFilter,
  Vector4,
  Vector2,
  Vector3,
} from "three";

// Story, timing, layout and camera (pure functions of time)
import {
  LOOP,
  FOV,
  PAGE,
  CHIP_H,
  SLIP_TAB,
  REGIONS,
  TILES,
  CHIPS,
  SIBLINGS,
  BEATS,
  beatAt,
  layout,
  tallness,
  storyAt,
} from "./globalTemplateTimeline";
// Canvas 2D drawing of every surface
import { createPainter, makeSurface, DP } from "./globalTemplateTextures";
// GLSL for every material
import {
  QUAD_VERT,
  LOCAL_VERT,
  CARD_FRAG,
  PAGE_FRAG,
  SLIP_FRAG,
  SHADOW_FRAG,
  FLASH_FRAG,
  BACKDROP_VERT,
  BACKDROP_FRAG,
  GRID_VERT,
  GRID_FRAG,
} from "./globalTemplateShaders";

const STACKED_MAX = 1024; // below this the layout stacks (belowDesktop)
const COMPACT_MAX = 766; // phones (mobile mixin): smaller textures

// ── Palette and fonts ───────────────────────────────────────────────────────
// Reads the --gt-* custom properties set from globals.scss tokens
const PALETTE_KEYS = {
  bg: "bg",
  mid: "mid",
  white: "white",
  accent: "accent",
  accentDark: "accent-dark",
  accentOnDark: "accent-on-dark",
  accentOnDarkA12: "accent-on-dark-12",
  ink: "ink",
  text: "text",
  textPrimary: "text-primary",
  body: "body",
  black: "black",
  grey: "grey",
  lightBg: "light-bg",
  line: "line",
  success: "success",
  error: "error",
  errorBg: "error-bg",
  white35: "white-35",
  white18: "white-18",
  white08: "white-08",
  shadow: "shadow",
};
const readPalette = (root) => {
  const cs = getComputedStyle(root);
  const pal = {};
  Object.entries(PALETTE_KEYS).forEach(([k, name]) => {
    pal[k] = cs.getPropertyValue(`--gt-${name}`).trim();
  });
  return pal;
};

// "#rrggbb" or "rgb(a)(…)" → [r, g, b] in 0..1 for shader uniforms
const toRgb = (css) => {
  if (css.startsWith("#")) {
    const h = css.length === 4 ? css.replace(/#(.)(.)(.)/, "#$1$1$2$2$3$3") : css;
    return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  }
  const m = css.match(/[\d.]+/g) || [0, 0, 0];
  return m.slice(0, 3).map((v) => Number(v) / 255);
};

// Site font for canvas text, with a sans-serif fallback chain. Waits for the
// font (never more than 1.5 s) so canvas text never falls back to a serif.
const loadFonts = async (root) => {
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const fonts = {
    sans: `${family}, "Helvetica Neue", Arial, sans-serif`,
    serif: 'Georgia, "Times New Roman", serif', // the "pasted" look only
    mono: '"Courier New", Courier, monospace', // the "pasted" look only
  };
  if (document.fonts?.load) {
    const wait = Promise.all([
      document.fonts.load(`700 20px ${family}`),
      document.fonts.load(`400 15px ${family}`),
    ]).catch(() => {});
    await Promise.race([wait, new Promise((r) => setTimeout(r, 1500))]);
  }
  return fonts;
};

// ── Scene ───────────────────────────────────────────────────────────────────
export async function createGlobalTemplateScene({
  canvas,
  stage,
  root,
  reducedMotion,
  onBeat,
  onProgress,
}) {
  const pal = readPalette(root);
  const fonts = await loadFonts(root);
  const painter = createPainter({ fonts, pal });

  // Colour: canvas colours go to the screen unchanged
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);

  // Everything created here is tracked so dispose() can free it
  const owned = { geometries: [], materials: [], textures: [] };
  const own = (kind, obj) => {
    owned[kind].push(obj);
    return obj;
  };

  const quad = own("geometries", new PlaneGeometry(1, 1));

  // Shared uniforms: one object each, referenced by every content material
  const shared = {
    uBand: { value: new Vector4(0, 0, 1e5, 1e5) },
    uFeather: { value: 44 },
    uGrey: { value: 0 },
  };

  const material = (frag, uniforms, vert = QUAD_VERT) =>
    own(
      "materials",
      new ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: { ...shared, uUvRect: { value: new Vector4(0, 0, 1, 1) }, ...uniforms },
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    );

  const texture = (surface) => {
    const t = own("textures", new CanvasTexture(surface.canvas));
    t.colorSpace = NoColorSpace;
    t.premultiplyAlpha = true;
    t.generateMipmaps = true;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };

  // Flat layer: depth off, draw order from renderOrder, z still gives parallax
  const layer = (mat, order, parent) => {
    const m = new Mesh(quad, mat);
    m.renderOrder = order;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  };

  // ── Backdrop and grid (fill the full width, not band-masked) ──────────────
  const backdropMat = own(
    "materials",
    new ShaderMaterial({
      vertexShader: BACKDROP_VERT,
      fragmentShader: BACKDROP_FRAG,
      uniforms: {
        uRes: { value: new Vector2(1, 1) },
        uStage: { value: new Vector4(0, 0, 1, 1) },
        uBg: { value: new Vector3(...toRgb(pal.bg)) },
        uMid: { value: new Vector3(...toRgb(pal.mid)) },
        uGlow: { value: new Vector3(...toRgb(pal.accentOnDark)) },
      },
      depthTest: false,
      depthWrite: false,
    }),
  );
  const backdrop = new Mesh(quad, backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  const gridMat = own(
    "materials",
    new ShaderMaterial({
      vertexShader: GRID_VERT,
      fragmentShader: GRID_FRAG,
      uniforms: { uColor: { value: new Vector3(1, 1, 1) }, uCell: { value: 0.5 } },
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const grid = new Mesh(quad, gridMat);
  grid.scale.set(80, 80, 1);
  grid.position.set(0, 0, -2.4);
  grid.renderOrder = -9;
  grid.frustumCulled = false;
  scene.add(grid);

  // Content root: folds away as one at the end of the loop
  const content = new Group();
  scene.add(content);

  // ── Surfaces (textures are drawn in paintAll) ─────────────────────────────
  let compact = window.innerWidth <= COMPACT_MAX;
  const texScale = () => (compact ? 1.5 : 2);
  const pageScale = () => (compact ? 2 : 2.5); // page text is the smallest

  const surf = {
    broken: makeSurface(PAGE.w * DP, PAGE.h * DP, pageScale()),
    fixed: makeSurface(PAGE.w * DP, PAGE.h * DP, pageScale()),
    slips: REGIONS.map((_, r) => {
      const { wDp, hDp } = painter.slipSize(r);
      return makeSurface(wDp, hDp, texScale());
    }),
    siblings: SIBLINGS.map(() => makeSurface(PAGE.w * DP, PAGE.h * DP, 1.5)),
    tiles: TILES.map(() => {
      const { wDp, hDp } = painter.tileSize();
      return makeSurface(wDp, hDp, texScale());
    }),
    atlas: (() => {
      const { wDp, hDp } = painter.atlasSize();
      return makeSurface(wDp, hDp, texScale());
    })(),
  };
  const tex = {
    broken: texture(surf.broken),
    fixed: texture(surf.fixed),
    slips: surf.slips.map(texture),
    siblings: surf.siblings.map(texture),
    tiles: surf.tiles.map(texture),
    atlas: texture(surf.atlas),
  };

  // Contact shadow under a paper surface
  const shadowMat = (w, h) =>
    material(
      SHADOW_FRAG,
      {
        uSize: { value: new Vector2(w + 0.7, h + 0.7) },
        uInner: { value: new Vector2(w, h) },
        uSoft: { value: 0.32 },
        uOpacity: { value: 1 },
      },
      LOCAL_VERT,
    );

  // Sibling entity reports (drawn behind the page, furthest first)
  const siblings = SIBLINGS.map((_, k) => {
    const shadow = layer(shadowMat(PAGE.w, PAGE.h), 1 + (SIBLINGS.length - k) * 2, content);
    const mesh = layer(
      material(CARD_FRAG, { uMap: { value: tex.siblings[k] }, uOpacity: { value: 0 }, uLift: { value: 0 } }),
      2 + (SIBLINGS.length - k) * 2,
      content,
    );
    return { shadow, mesh };
  });

  // The report page: broken → fixed under the slips
  const pageShadow = layer(shadowMat(PAGE.w, PAGE.h), 10, content);
  const pageMat = material(PAGE_FRAG, {
    uBroken: { value: tex.broken },
    uFixed: { value: tex.fixed },
    uTop: { value: new Vector3(...REGIONS.map((r) => r.top / (PAGE.h * DP))) },
    uEdge: { value: new Vector3() },
    uDir: { value: new Vector3() },
    uJitter: { value: new Vector3() },
    uDim: { value: new Vector3(1, 1, 1) },
    uOpacity: { value: 1 },
  });
  const page = layer(pageMat, 11, content);

  // Tracing slips, one per region
  const slips = REGIONS.map((_, r) => {
    const { wDp, hDp } = painter.slipSize(r);
    const mesh = layer(
      material(SLIP_FRAG, {
        uMap: { value: tex.slips[r] },
        uOpacity: { value: 0 },
        uFlash: { value: 0 },
        uAspect: { value: new Vector2(wDp / DP, hDp / DP) },
        uGlow: { value: new Vector3(...toRgb(pal.accentOnDark)) },
        // Crosshairs sit at the paper's middle, below the label tab strip
        uCrossV: { value: (hDp - SLIP_TAB * DP) / (2 * hDp) },
      }),
      12 + r,
      content,
    );
    mesh.scale.set(wDp / DP, hDp / DP, 1);
    return mesh;
  });

  // Deliverable tiles
  const tileWorld = painter.tileSize();
  const tiles = TILES.map((_, j) => {
    const mesh = layer(
      material(CARD_FRAG, { uMap: { value: tex.tiles[j] }, uOpacity: { value: 0 }, uLift: { value: 0 } }),
      20 + j,
      content,
    );
    return mesh;
  });

  // Problem chips, all from one atlas texture
  let chipCells = [];
  const chips = CHIPS.map((_, i) =>
    layer(
      material(CARD_FRAG, { uMap: { value: tex.atlas }, uOpacity: { value: 0 }, uLift: { value: 0 } }),
      30 + i,
      content,
    ),
  );

  // CRT flash at the fold (stays at the page centre, outside the squash)
  const flashMat = material(
    FLASH_FRAG,
    { uOpacity: { value: 0 }, uColor: { value: new Vector3(...toRgb(pal.accentOnDark)) } },
    LOCAL_VERT,
  );
  const flash = layer(flashMat, 40, scene);

  // ── Painting ──────────────────────────────────────────────────────────────
  const paintAll = () => {
    painter.pageBroken(surf.broken);
    painter.pageFixed(surf.fixed);
    surf.slips.forEach((s, r) => painter.slip(s, r));
    surf.siblings.forEach((s, k) => painter.sibling(s, k));
    surf.tiles.forEach((s, j) => painter.tile(s, j));
    chipCells = painter.chipAtlas(surf.atlas);
    chips.forEach((m, i) => {
      m.material.uniforms.uUvRect.value.set(...chipCells[i].uv);
    });
    Object.values(tex)
      .flat()
      .forEach((t) => {
        t.needsUpdate = true;
      });
  };

  // Rebuild canvases at a new resolution when the compact breakpoint flips
  const resizeSurfaces = () => {
    const all = [
      [surf.broken, pageScale()],
      [surf.fixed, pageScale()],
      ...surf.slips.map((s) => [s, texScale()]),
      ...surf.tiles.map((s) => [s, texScale()]),
      [surf.atlas, texScale()],
    ];
    all.forEach(([s, scale]) => {
      s.scale = scale;
      s.canvas.width = Math.round(s.wDp * scale);
      s.canvas.height = Math.round(s.hDp * scale);
    });
    // A resized canvas needs a fresh GPU texture
    Object.values(tex)
      .flat()
      .forEach((t) => t.dispose());
    paintAll();
  };

  paintAll();

  // Redraw if a web font finishes loading after the first paint
  const onFontsDone = () => {
    paintAll();
    render();
  };
  document.fonts?.addEventListener?.("loadingdone", onFontsDone);

  // ── Layout: CSS owns it, the scene measures ───────────────────────────────
  let L = layout(0);
  let aspect = 1;
  const measure = () => {
    const r = root.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const cw = Math.max(1, r.width);
    const ch = Math.max(1, r.height);
    const sx = s.left - r.left;
    const sy = s.top - r.top;
    const sw = Math.max(1, s.width);
    const sh = Math.max(1, s.height);
    const vw = window.innerWidth;

    const dpr = Math.min(window.devicePixelRatio || 1, vw <= COMPACT_MAX ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(cw, ch, false);

    // The stage is the camera's frame; the canvas shows more around it
    aspect = sw / sh;
    camera.aspect = aspect;
    camera.setViewOffset(sw, sh, -sx, -sy, cw, ch);
    camera.updateProjectionMatrix();

    // Band (device px, gl_FragCoord is bottom-up)
    const f = 44 * dpr;
    shared.uFeather.value = f;
    if (vw <= STACKED_MAX) {
      shared.uBand.value.set(-f, (ch - (sy + sh)) * dpr, cw * dpr + f, (ch - sy) * dpr);
    } else {
      shared.uBand.value.set((sx - 40) * dpr, -f, cw * dpr + f, (ch - Math.max(sy, 0)) * dpr);
    }

    backdropMat.uniforms.uRes.value.set(cw * dpr, ch * dpr);
    backdropMat.uniforms.uStage.value.set(sx * dpr, (ch - (sy + sh)) * dpr, sw * dpr, sh * dpr);

    L = layout(tallness(sw, aspect));

    const nowCompact = vw <= COMPACT_MAX;
    if (nowCompact !== compact) {
      compact = nowCompact;
      resizeSurfaces();
    }
  };

  // ── Apply one moment of the story ─────────────────────────────────────────
  let time = 0;
  let lastBeat = -1;
  const up = new Vector3();

  const render = () => {
    const S = storyAt(time, L, aspect);

    camera.position.set(...S.cam.pos);
    camera.up.copy(up.set(...S.cam.up));
    camera.lookAt(...S.cam.target);

    shared.uGrey.value = S.grey;
    content.scale.set(S.fold.sx, S.fold.sy, 1);
    content.visible = S.fold.sx > 0;
    flash.scale.set(3.2 * S.fold.flash + 0.01, 1.4 * S.fold.flash + 0.01, 1);
    flash.position.set(0, 0, 0.6);
    flashMat.uniforms.uOpacity.value = S.fold.flash * 0.9;

    // Page
    const ps = S.page.scale;
    page.scale.set(PAGE.w * ps, PAGE.h * ps, 1);
    pageShadow.scale.set((PAGE.w + 0.7) * ps, (PAGE.h + 0.7) * ps, 1);
    pageShadow.position.set(0.05 * ps, -0.1 * ps, -0.02);
    pageShadow.material.uniforms.uOpacity.value = ps > 0.01 ? 1 : 0;
    const pu = pageMat.uniforms;
    pu.uEdge.value.set(...S.page.edges);
    pu.uDir.value.set(...S.page.dirs);
    pu.uJitter.value.set(...S.page.jitter);
    pu.uDim.value.set(...S.page.dim);
    pu.uOpacity.value = ps > 0.001 ? 1 : 0;

    // Slips
    S.slips.forEach((st, r) => {
      const m = slips[r];
      m.position.set(...st.pos);
      m.rotation.z = st.rot;
      m.material.uniforms.uOpacity.value = st.alpha;
      m.material.uniforms.uFlash.value = st.flash;
      m.visible = st.alpha > 0.001;
    });

    // Tiles (the quad includes the shadow padding around the tile)
    const tw = tileWorld.wDp / DP;
    const th = tileWorld.hDp / DP;
    S.tiles.forEach((st, j) => {
      const m = tiles[j];
      m.position.set(...st.pos);
      m.scale.set(tw * st.scale, th * st.scale, 1);
      m.material.uniforms.uOpacity.value = st.alpha;
      m.material.uniforms.uLift.value = st.lift;
      m.visible = st.alpha > 0.001;
    });

    // Chips
    S.chips.forEach((st, i) => {
      const m = chips[i];
      const w = chipCells[i]?.w ?? 1.4;
      m.position.set(...st.pos);
      m.scale.set(Math.max(1e-4, w * st.sx), Math.max(1e-4, CHIP_H * st.sy), 1);
      m.material.uniforms.uOpacity.value = st.alpha;
      m.visible = st.sx > 0.001 && st.sy > 0.001 && st.alpha > 0.001;
    });

    // Siblings
    S.siblings.forEach((st, k) => {
      const { mesh, shadow } = siblings[k];
      mesh.position.set(...st.pos);
      mesh.scale.set(PAGE.w * st.scale, PAGE.h * st.scale, 1);
      mesh.material.uniforms.uOpacity.value = st.alpha;
      shadow.position.set(st.pos[0] + 0.05, st.pos[1] - 0.1, st.pos[2] - 0.02);
      shadow.scale.set((PAGE.w + 0.7) * st.scale, (PAGE.h + 0.7) * st.scale, 1);
      shadow.material.uniforms.uOpacity.value = st.alpha;
      mesh.visible = shadow.visible = st.alpha > 0.001;
    });

    renderer.render(scene, camera);

    // Steps: current beat and its progress
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat?.(beat);
    }
    const b = BEATS[beat];
    onProgress?.(beat, Math.min(1, Math.max(0, (time - b.start) / (b.end - b.start))));
  };

  // ── Loop: runs only while playing, on screen and with the tab visible ─────
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = null;
  const shouldRun = () => playing && onScreen && !document.hidden;

  const frame = (now) => {
    raf = 0;
    if (!shouldRun()) {
      last = null;
      return;
    }
    const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    time = (time + dt) % LOOP;
    render();
    raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && shouldRun()) {
      last = null;
      raf = requestAnimationFrame(frame);
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    kick();
  });
  io.observe(root);
  const onVisibility = () => kick();
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);

  measure();
  if (reducedMotion) time = BEATS[0].still;
  render();
  kick();

  // ── Controls ──────────────────────────────────────────────────────────────
  return {
    play() {
      playing = true;
      kick();
    },
    pause() {
      playing = false;
    },
    isPlaying: () => playing,
    // Step buttons: just after the camera arrives, or the still when reduced
    jumpTo(beat) {
      const b = BEATS[Math.max(0, Math.min(BEATS.length - 1, beat))];
      time = reducedMotion ? b.still : b.jump;
      render();
    },
    // Exact time, for previews and visual checks
    seek(t) {
      time = ((t % LOOP) + LOOP) % LOOP;
      render();
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFontsDone);
      owned.geometries.forEach((g) => g.dispose());
      owned.materials.forEach((m) => m.dispose());
      owned.textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
