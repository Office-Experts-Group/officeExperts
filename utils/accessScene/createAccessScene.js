// /utils/accessScene/createAccessScene.js
// Builds the three.js scene for the Access hero and runs its loop: layout,
// camera fitting, drawing each frame, pausing, seeking and pausing while off
// screen. Every frame is drawn from storyAt(t) in accessTimeline.js.
//
// The canvas covers the whole hero; CSS owns the layout. We measure `.stage`
// and use camera.setViewOffset() so shots frame the stage while the backdrop
// and grid run edge to edge.

// three.js: the only added package
import {
  CanvasTexture,
  Color,
  ColorManagement,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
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
// Story, layout and timing (pure functions of time)
import {
  CARD,
  CENTRE,
  CHIPS,
  FOV,
  GATE,
  GATE_POS,
  LINKS,
  LOOP,
  SHAFT,
  STATIONS,
  STEPS,
  TILE,
  TILES,
  clamp01,
  smooth,
  stepIndexAt,
  storyAt,
} from "./accessTimeline";
// Canvas drawing of every surface
import { DP, createPainter, makeSurface } from "./accessTextures";
// GLSL
import * as glsl from "./accessShaders";

const DEG = Math.PI / 180;

// ── Palette and fonts from the hero's CSS ───────────────────────────────────
const PALETTE_PROPS = {
  bg: "--ah-bg",
  surface: "--ah-surface",
  mid: "--ah-mid",
  accent: "--ah-accent",
  accentDeep: "--ah-accent-deep",
  accentDark: "--ah-accent-dark",
  accentTint: "--ah-accent-tint",
  error: "--ah-error",
  errorSoft: "--ah-error-soft",
  text: "--ah-text",
  textSoft: "--ah-text-soft",
  muted: "--ah-muted",
  faint: "--ah-faint",
  line: "--ah-line",
  lineStrong: "--ah-line-strong",
  hairline: "--ah-hairline",
  white: "--ah-white",
};

const readPalette = (root) => {
  const cs = getComputedStyle(root);
  return Object.fromEntries(
    Object.entries(PALETTE_PROPS).map(([key, prop]) => [key, cs.getPropertyValue(prop).trim()]),
  );
};

// Any CSS colour → [r, g, b] 0..1 (lets the canvas parse it for us)
const toRgb = (css) => {
  const ctx = makeSurface(1, 1, 1).ctx;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new Vector3(r / 255, g / 255, b / 255);
};

// Canvas text needs the site font loaded first, or it falls back to a serif.
const FALLBACK = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
const loadFonts = async (root) => {
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const sans = `${family}, ${FALLBACK}`;
  const fonts = { sans, mono: 'Consolas, "SFMono-Regular", Menlo, "Liberation Mono", monospace' };
  if (document.fonts?.load) {
    const wait = Promise.all([
      document.fonts.load(`700 20px ${sans}`),
      document.fonts.load(`400 15px ${sans}`),
    ]).catch(() => null);
    // Never hold the scene back for more than 1.5 s
    await Promise.race([wait, new Promise((r) => setTimeout(r, 1500))]);
  }
  return fonts;
};

// ── Small helpers ───────────────────────────────────────────────────────────
const makeTexture = (canvas) => {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = NoColorSpace;
  tex.premultiplyAlpha = true;
  tex.generateMipmaps = false;
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  return tex;
};

const blendFlags = { transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false };

// ── The scene ───────────────────────────────────────────────────────────────
/**
 * @param {object} o
 * @param {HTMLCanvasElement} o.canvas  full-bleed canvas
 * @param {HTMLElement} o.root          the hero section (carries --ah-* props)
 * @param {HTMLElement} o.stage         empty box the camera frames
 * @param {(step:number)=>void} [o.onStep]
 * @param {(step:number, progress:number)=>void} [o.onProgress]
 * @param {boolean} [o.reducedMotion]   stills only, no autoplay
 */
export async function createAccessScene({ canvas, root, stage, onStep, onProgress, reducedMotion = false }) {
  ColorManagement.enabled = false;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 400);

  const pal = readPalette(root);
  const fonts = await loadFonts(root);
  let painter = createPainter({ fonts, pal });
  const accent = toRgb(pal.accent);
  const bg = toRgb(pal.bg);
  renderer.setClearColor(new Color().setRGB(bg.x, bg.y, bg.z));

  // Uniforms shared by every material that needs them
  const shared = {
    uBand: { value: new Vector4(-1e5, -1e5, 1e5, 1e5) },
    uFeather: { value: 44 },
    uGrey: { value: 0 },
    uTime: { value: 0 },
  };

  const disposables = [];
  const track = (...items) => {
    disposables.push(...items);
    return items[0];
  };

  // Texture scale: compact screens get smaller textures
  let texScale = root.clientWidth < 767 ? 1.5 : 2;

  // ── Backdrop and grid ──
  const backdrop = new Mesh(
    track(new PlaneGeometry(2, 2)),
    track(
      new ShaderMaterial({
        vertexShader: glsl.backdropVert,
        fragmentShader: glsl.backdropFrag,
        uniforms: {
          uBg: { value: toRgb(pal.bg) },
          uLift: { value: toRgb(pal.mid) },
          uGlow: { value: accent },
          uCentre: { value: new Vector2() },
          uRadius: { value: 600 },
        },
        depthTest: false,
        depthWrite: false,
      }),
    ),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  const grid = new Mesh(
    track(new PlaneGeometry(260, 260)),
    track(
      new ShaderMaterial({
        vertexShader: glsl.gridVert,
        fragmentShader: glsl.gridFrag,
        uniforms: { uOpacity: { value: 1 }, uCentre: { value: new Vector2(0, -0.1) } },
        ...blendFlags,
      }),
    ),
  );
  grid.position.set(0, 0, -1.6);
  grid.renderOrder = -9;
  scene.add(grid);

  // ── Panel factory: textured face plus a soft contact shadow ──
  const makePanel = ({ wDp, hDp, order, shadow = true, radius = 0.14 }) => {
    const surface = makeSurface(wDp, hDp, texScale);
    const tex = track(makeTexture(surface.canvas));
    const w = wDp / DP;
    const h = hDp / DP;
    const mat = track(
      new ShaderMaterial({
        vertexShader: glsl.panelVert,
        fragmentShader: glsl.panelFrag,
        uniforms: {
          map: { value: tex },
          uOpacity: { value: 1 },
          uFlash: { value: 0 },
          uGrey: shared.uGrey,
          uBand: shared.uBand,
          uFeather: shared.uFeather,
        },
        ...blendFlags,
      }),
    );
    const face = new Mesh(track(new PlaneGeometry(w, h)), mat);
    face.renderOrder = order;
    scene.add(face);

    let shade = null;
    if (shadow) {
      const blur = 0.22;
      shade = new Mesh(
        track(new PlaneGeometry(w + blur * 2.5, h + blur * 2.5)),
        track(
          new ShaderMaterial({
            vertexShader: glsl.shadowVert,
            fragmentShader: glsl.shadowFrag,
            uniforms: {
              uSize: { value: new Vector2(w, h) },
              uRadius: { value: radius },
              uBlur: { value: blur },
              uOpacity: { value: 1 },
              uBand: shared.uBand,
              uFeather: shared.uFeather,
            },
            ...blendFlags,
          }),
        ),
      );
      shade.renderOrder = order - 1;
      scene.add(shade);
    }
    return { face, shade, mat, tex, surface, key: null };
  };

  // Place a panel: position, per-axis scale, opacity, flash
  const setPanel = (p, { x, y, z, sx = 1, sy = 1, alpha = 1, flash = 0 }) => {
    const visible = alpha > 0.002 && sx > 0.001 && sy > 0.001;
    p.face.visible = visible;
    if (p.shade) p.shade.visible = visible;
    if (!visible) return;
    p.face.position.set(x, y, z);
    p.face.scale.set(sx, sy, 1);
    p.mat.uniforms.uOpacity.value = alpha;
    p.mat.uniforms.uFlash.value = flash;
    if (p.shade) {
      p.shade.position.set(x, y - 0.07 * sy, z - 0.03);
      p.shade.scale.set(sx, sy, 1);
      p.shade.material.uniforms.uOpacity.value = alpha;
    }
  };

  // ── Stations ──
  const stations = STATIONS.map(() => makePanel({ wDp: CARD.w * DP, hDp: CARD.h * DP, order: 4 }));
  const drawStation = [
    (s, ui) => painter.drawAccess(s, ui),
    (s, ui) => painter.drawCloud(s, ui),
    (s, ui) => painter.drawSecure(s, ui),
  ];
  // Redraw a card only when its rounded UI state changes
  const uiKey = (ui) =>
    JSON.stringify(ui, (_, v) => (typeof v === "number" ? Math.round(v * 40) : v));

  // ── Tiles ──
  const tiles = TILES.map((tile) => {
    const p = makePanel({ wDp: TILE.w * DP, hDp: TILE.h * DP, order: 12 });
    return { ...p, tile };
  });
  const drawTiles = () =>
    tiles.forEach((t) => {
      painter.drawTile(t.surface, t.tile);
      t.tex.needsUpdate = true;
    });

  // ── Gate (small centre chip) ──
  const gate = makePanel({ wDp: GATE.w * DP, hDp: GATE.h * DP, order: 8, radius: GATE.h / 2 });
  const drawGate = () => {
    painter.drawGate(gate.surface);
    gate.tex.needsUpdate = true;
  };

  // ── Chips: one atlas texture, one quad per chip ──
  let chipAtlas = null;
  const chipMat = track(
    new ShaderMaterial({
      vertexShader: glsl.panelVert,
      fragmentShader: glsl.panelFrag,
      uniforms: {
        map: { value: null },
        uOpacity: { value: 1 },
        uFlash: { value: 0 },
        uGrey: shared.uGrey,
        uBand: shared.uBand,
        uFeather: shared.uFeather,
      },
      ...blendFlags,
    }),
  );
  const chips = CHIPS.map(() => {
    // Each chip gets its own material clone so opacity and flash are per chip
    const mat = track(chipMat.clone());
    mat.uniforms.uGrey = shared.uGrey;
    mat.uniforms.uBand = shared.uBand;
    mat.uniforms.uFeather = shared.uFeather;
    const mesh = new Mesh(track(new PlaneGeometry(1, 1)), mat);
    mesh.renderOrder = 10;
    scene.add(mesh);
    return { mesh, mat, w: 1, h: 0.68 };
  });

  const drawChipAtlas = () => {
    const { surface, entries } = painter.drawChips(CHIPS.map((c) => c.label), texScale);
    if (chipAtlas) chipAtlas.dispose();
    chipAtlas = makeTexture(surface.canvas);
    chips.forEach((c, i) => {
      const e = entries[i];
      const uv = c.mesh.geometry.attributes.uv;
      // PlaneGeometry uv order: top-left, top-right, bottom-left, bottom-right
      uv.setXY(0, e.u0, e.v1);
      uv.setXY(1, e.u1, e.v1);
      uv.setXY(2, e.u0, e.v0);
      uv.setXY(3, e.u1, e.v0);
      uv.needsUpdate = true;
      c.w = e.w;
      c.h = e.h;
      c.mat.uniforms.map.value = chipAtlas;
    });
  };

  // ── Lift shaft ──
  const shaft = new Mesh(
    track(new PlaneGeometry(SHAFT.w, SHAFT.h)),
    track(
      new ShaderMaterial({
        vertexShader: glsl.shaftVert,
        fragmentShader: glsl.shaftFrag,
        uniforms: {
          uColor: { value: accent },
          uOn: { value: 0 },
          uTime: shared.uTime,
          uBand: shared.uBand,
          uFeather: shared.uFeather,
        },
        ...blendFlags,
      }),
    ),
  );
  shaft.renderOrder = 1;
  scene.add(shaft);

  // ── Slabs (instanced) ──
  const SLAB_COUNT = 8;
  const slabGeo = track(new PlaneGeometry(1, 1));
  const aSize = new InstancedBufferAttribute(new Float32Array(SLAB_COUNT * 2), 2).setUsage(DynamicDrawUsage);
  const aAlpha = new InstancedBufferAttribute(new Float32Array(SLAB_COUNT), 1).setUsage(DynamicDrawUsage);
  slabGeo.setAttribute("aSize", aSize);
  slabGeo.setAttribute("aAlpha", aAlpha);
  const slabMat = track(
    new ShaderMaterial({
      vertexShader: glsl.slabVert,
      fragmentShader: glsl.slabFrag,
      uniforms: {
        uColor: { value: accent },
        uFold: { value: 1 },
        uBand: shared.uBand,
        uFeather: shared.uFeather,
      },
      ...blendFlags,
    }),
  );
  const slabs = new InstancedMesh(slabGeo, slabMat, SLAB_COUNT);
  slabs.instanceMatrix.setUsage(DynamicDrawUsage);
  slabs.frustumCulled = false;
  slabs.renderOrder = 9;
  scene.add(slabs);
  const m4 = new Matrix4();

  // ── Secure links ──
  const links = LINKS.map((l, i) => {
    const mat = track(
      new ShaderMaterial({
        vertexShader: glsl.linkVert,
        fragmentShader: glsl.linkFrag,
        uniforms: {
          uColor: { value: accent },
          uDraw: { value: 0 },
          uFlow: { value: 0 },
          uOpacity: { value: 0 },
          uPhase: { value: i * 0.33 },
          uTime: shared.uTime,
          uBand: shared.uBand,
          uFeather: shared.uFeather,
        },
        ...blendFlags,
      }),
    );
    const mesh = new Mesh(track(new PlaneGeometry(0.32, l.h)), mat);
    mesh.renderOrder = 2;
    scene.add(mesh);
    return { mesh, mat, l };
  });

  // ── Fold flash ──
  const flash = new Mesh(
    track(new PlaneGeometry(3.2, 3.2)),
    track(
      new ShaderMaterial({
        vertexShader: glsl.panelVert,
        fragmentShader: glsl.flashFrag,
        uniforms: { uColor: { value: accent }, uOn: { value: 0 }, uBand: shared.uBand, uFeather: shared.uFeather },
        ...blendFlags,
      }),
    ),
  );
  flash.position.set(...CENTRE);
  flash.renderOrder = 20;
  scene.add(flash);

  // ── Draw static textures (and again once fonts finish loading) ──
  const drawStatic = () => {
    drawTiles();
    drawGate();
    drawChipAtlas();
    stations.forEach((s) => {
      s.key = null;
    });
  };
  drawStatic();

  const onFonts = () => {
    painter = createPainter({ fonts, pal });
    drawStatic();
    renderFrame(t);
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);

  // ── Layout ──
  const L = { n: 0, aspect: 1 };
  let size = { cw: 1, ch: 1 };

  const layout = () => {
    const rb = root.getBoundingClientRect();
    const sb = stage.getBoundingClientRect();
    const cw = Math.max(1, rb.width);
    const ch = Math.max(1, rb.height);
    const sx = sb.left - rb.left;
    const sy = sb.top - rb.top;
    const sw = Math.max(1, sb.width);
    const sh = Math.max(1, sb.height);
    const dpr = Math.min(window.devicePixelRatio || 1, cw < 767 ? 1.75 : 2);
    size = { cw, ch };

    renderer.setPixelRatio(dpr);
    renderer.setSize(cw, ch, false);

    // The camera frames the stage; the canvas shows everything around it too
    camera.aspect = sw / sh;
    camera.setViewOffset(sw, sh, -sx, -sy, cw, ch);
    camera.updateProjectionMatrix();

    // Narrow stages move tiles below or above the cards in close-ups. The
    // switch is quick (30 px) because half-way docks would cover card text.
    L.n = smooth(clamp01((575 - sw) / 30));
    L.aspect = sw / sh;

    // Band: on stacked layouts keep the 3D inside the stage's height (full
    // width); side by side, keep it right of the copy and below the header.
    const toGlY = (y) => (ch - y) * dpr;
    const stacked = cw < 1025;
    if (stacked) {
      shared.uBand.value.set(-1e5, toGlY(sy + sh + 10), 1e5, toGlY(sy - 10));
    } else {
      shared.uBand.value.set((sx - 30) * dpr, -1e5, 1e5, toGlY(sy - 20));
    }
    shared.uFeather.value = 44 * dpr;

    const bu = backdrop.material.uniforms;
    bu.uCentre.value.set((sx + sw / 2) * dpr, toGlY(sy + sh / 2));
    bu.uRadius.value = Math.max(sw, sh) * 0.75 * dpr;

    // Rebuild textures if we crossed the compact breakpoint
    const nextScale = cw < 767 ? 1.5 : 2;
    if (nextScale !== texScale) {
      texScale = nextScale;
      [...stations, ...tiles, gate].forEach((p) => {
        p.surface.canvas.width = Math.round(p.surface.wDp * texScale);
        p.surface.canvas.height = Math.round(p.surface.hDp * texScale);
        p.surface.scale = texScale;
        p.tex.dispose();
      });
      drawStatic();
    }
  };

  // ── Draw one frame of the story ──
  const camTarget = new Vector3();

  const placeCamera = (cam) => {
    const yaw = cam.yaw * DEG;
    const pitch = cam.pitch * DEG;
    camTarget.set(...cam.target);
    camera.position.set(
      camTarget.x + Math.sin(yaw) * Math.cos(pitch) * cam.dist,
      camTarget.y + Math.sin(pitch) * cam.dist,
      camTarget.z + Math.cos(yaw) * Math.cos(pitch) * cam.dist,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(camTarget);
    camera.rotateZ(cam.roll * DEG);
  };

  // Fold transform around the centre point
  const folded = (fold, x, y, z) => ({
    x: CENTRE[0] + (x - CENTRE[0]) * fold.pull,
    y: CENTRE[1] + (y - CENTRE[1]) * fold.pull,
    z: CENTRE[2] + (z - CENTRE[2]) * fold.pull,
  });

  let t = reducedMotion ? STEPS[0].still : 0;
  let lastStep = -1;

  const renderFrame = (time) => {
    const s = storyAt(time, L);
    const { fold } = s;
    shared.uGrey.value = s.grey;
    shared.uTime.value = time;

    placeCamera(s.camera);

    // Stations
    s.stations.forEach((st, i) => {
      const p = stations[i];
      const key = uiKey(s.ui[i]);
      if (key !== p.key) {
        drawStation[i](p.surface, s.ui[i]);
        p.tex.needsUpdate = true;
        p.key = key;
      }
      setPanel(p, { ...folded(fold, st.x, st.y, st.z), sx: fold.sx, sy: fold.sy, alpha: st.alpha * fold.alpha });
    });

    // Tiles
    s.tiles.forEach((tl, i) => {
      if (!tl.visible) return setPanel(tiles[i], { x: 0, y: 0, z: 0, alpha: 0 });
      return setPanel(tiles[i], {
        ...folded(fold, tl.x, tl.y, tl.z),
        sx: tl.scale * fold.sx,
        sy: tl.scale * fold.sy,
        alpha: tl.alpha * fold.alpha,
        flash: tl.flash,
      });
    });

    // Chips
    s.chips.forEach((c, i) => {
      const chip = chips[i];
      const on = c.visible && c.sx > 0.001 && c.sy > 0.001;
      chip.mesh.visible = on;
      if (!on) return;
      const pos = folded(fold, c.x, c.y, c.z);
      chip.mesh.position.set(pos.x, pos.y, pos.z);
      chip.mesh.scale.set(chip.w * c.sx * fold.sx, chip.h * c.sy * fold.sy, 1);
      chip.mat.uniforms.uOpacity.value = c.alpha * fold.alpha;
      chip.mat.uniforms.uFlash.value = c.flash;
    });

    // Gate
    const g = folded(fold, ...GATE_POS);
    setPanel(gate, { ...g, sx: s.gate.scale * fold.sx, sy: s.gate.scale * fold.sy, alpha: s.gate.alpha * fold.alpha });

    // Shaft
    const sp = folded(fold, SHAFT.x, SHAFT.y, SHAFT.z);
    shaft.position.set(sp.x, sp.y, sp.z);
    shaft.scale.set(fold.sx, fold.sy, 1);
    shaft.material.uniforms.uOn.value = s.shaft * fold.alpha;
    shaft.visible = s.shaft > 0.001;

    // Slabs
    let anySlab = false;
    s.slabs.forEach((sl, i) => {
      const pos = folded(fold, sl.x, sl.y, sl.z);
      m4.makeTranslation(pos.x, pos.y, pos.z);
      slabs.setMatrixAt(i, m4);
      aSize.setXY(i, sl.w, sl.h);
      aAlpha.setX(i, sl.visible ? sl.alpha : 0);
      anySlab = anySlab || sl.visible;
    });
    slabs.visible = anySlab;
    slabs.instanceMatrix.needsUpdate = true;
    aSize.needsUpdate = true;
    aAlpha.needsUpdate = true;
    slabMat.uniforms.uFold.value = fold.alpha;

    // Links
    links.forEach(({ mesh, mat, l }) => {
      const p = folded(fold, l.x, l.y, l.z);
      mesh.position.set(p.x, p.y, p.z);
      mesh.scale.set(fold.sx, fold.sy, 1);
      mat.uniforms.uDraw.value = s.links.draw;
      mat.uniforms.uFlow.value = s.links.flow;
      mat.uniforms.uOpacity.value = s.links.alpha * fold.alpha;
      mesh.visible = s.links.draw > 0.001;
    });

    // Flash
    flash.material.uniforms.uOn.value = s.flash;
    flash.visible = s.flash > 0.001;

    renderer.render(scene, camera);

    // Step and progress callbacks (the client writes these straight to the DOM)
    const step = stepIndexAt(time);
    if (step !== lastStep) {
      lastStep = step;
      onStep?.(step);
    }
    const st = STEPS[step];
    onProgress?.(step, clamp01((time - st.start) / (st.end - st.start)));
  };

  // ── Loop: runs only while playing, on screen and the tab is visible ──
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (playing) t = (t + dt) % LOOP;
    renderFrame(t);
    schedule();
  };

  const schedule = () => {
    if (raf || !playing || !onScreen || document.hidden) return;
    raf = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const onVisibility = () => (document.hidden ? stop() : schedule());
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    layout();
    renderFrame(t);
  });
  ro.observe(root);
  ro.observe(stage);

  layout();
  renderFrame(t);
  schedule();

  return {
    play() {
      playing = true;
      schedule();
    },
    pause() {
      playing = false;
      stop();
      renderFrame(t);
    },
    isPlaying: () => playing,
    // Jump to a step: its start when playing, its still with reduced motion
    seek(step) {
      const st = STEPS[Math.max(0, Math.min(STEPS.length - 1, step))];
      t = playing ? st.start + 0.001 : st.still;
      renderFrame(t);
    },
    // Jump to an exact story time (previews and visual checks)
    seekTime(time) {
      t = ((time % LOOP) + LOOP) % LOOP;
      renderFrame(t);
    },
    setOnScreen(v) {
      onScreen = v;
      if (v) schedule();
      else stop();
    },
    dispose() {
      stop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      disposables.forEach((d) => d.dispose?.());
      chipAtlas?.dispose();
      renderer.dispose();
    },
  };
}
