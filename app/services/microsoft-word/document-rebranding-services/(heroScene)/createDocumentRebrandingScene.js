// app/services/microsoft-word/document-rebranding-services/(heroScene)/createDocumentRebrandingScene.js
// Builds the three.js scene for the Document Rebranding hero and runs its loop.
// Loaded lazily by DocumentRebrandingHeroScene.jsx after the page is idle, so
// three.js never delays the H1. All story logic lives in the timeline; this file
// only measures the layout, draws textures and applies storyAt(t) to the meshes.

// Only the three.js classes this scene uses, to keep the lazy chunk small
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  PlaneGeometry,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  Mesh,
  ShaderMaterial,
  CanvasTexture,
  Color,
  Vector2,
  Vector4,
  ColorManagement,
  LinearSRGBColorSpace,
  NoColorSpace,
} from "three";

// Story, timing, layout and camera (pure functions of time)
import {
  LOOP,
  FOV,
  BEATS,
  DOC_W,
  DOC_H,
  TILE_W,
  TILE_H,
  DOC_COUNT,
  CHIPS,
  layout,
  storyAt,
  clamp01,
  smooth,
} from "./documentRebrandingTimeline";
// Canvas 2D drawing of every surface
import { createPainter } from "./documentRebrandingTextures";
// GLSL for the backdrop, grid, pages, tracing sheet, tiles and chips
import {
  PLANE_VERT,
  BACKDROP_VERT,
  BACKDROP_FRAG,
  GRID_VERT,
  GRID_FRAG,
  DOC_FRAG,
  OVERLAY_FRAG,
  SPRITE_FRAG,
  CHIP_VERT,
  CHIP_FRAG,
} from "./documentRebrandingShaders";

const STACKED_MAX = 1024; // matches the belowDesktop mixin
const COMPACT_MAX = 766; // matches the mobile mixin
const HEADER_OFFSET = 130; // matches $header-offset in globals.scss

// Read the --dr-* custom properties set from globals.scss tokens
const readPalette = (root) => {
  const css = getComputedStyle(root);
  const get = (name) => css.getPropertyValue(`--dr-${name}`).trim();
  return {
    bg: get("bg"),
    mid: get("mid"),
    glow: get("glow"),
    accent: get("accent"),
    accentDark: get("accent-dark"),
    accentOnDark: get("accent-on-dark"),
    white: get("white"),
    white12: get("white-12"),
    white18: get("white-18"),
    ink: get("ink"),
    textSecondary: get("text-secondary"),
    muted: get("muted"),
    line: get("line"),
    lineStrong: get("line-strong"),
    grey: get("grey"),
    error: get("error"),
    replace: get("replace"),
    success: get("success"),
    shadow: get("shadow"),
  };
};

// Site font for canvas text, waited on (never longer than 1.5 s) before drawing
const loadFonts = async (root) => {
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const fonts = {
    sans: `${family}, "Helvetica Neue", Arial, sans-serif`,
    // Deliberately "wrong" font on the off-brand pages
    serif: `Georgia, "Times New Roman", serif`,
  };
  if (document.fonts?.load) {
    const wait = Promise.all([
      document.fonts.load(`700 20px ${fonts.sans}`),
      document.fonts.load(`400 16px ${fonts.sans}`),
    ]).catch(() => null);
    await Promise.race([wait, new Promise((r) => setTimeout(r, 1500))]);
  }
  return fonts;
};

export async function createDocumentRebrandingScene({
  canvas,
  stage,
  root,
  reducedMotion,
  onBeat,
  onProgress,
}) {
  // Canvas colours should land on screen exactly as drawn
  ColorManagement.enabled = false;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const pal = readPalette(root);
  const fonts = await loadFonts(root);
  const col = (hex) => new Color(hex);

  // Everything created here is tracked so dispose() can free it
  const disposables = new Set();
  const track = (thing) => {
    disposables.add(thing);
    return thing;
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  // Uniforms shared by every content material: the stage band and its feather
  const band = { uBand: { value: new Vector4(0, 0, 1e5, 1e5) }, uFeather: { value: 44 } };

  // Premultiplied, flat layers: no depth test, draw order from renderOrder
  const material = (fragmentShader, uniforms, vertexShader = PLANE_VERT) =>
    track(
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...uniforms, ...band },
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    );

  // ── Backdrop (screen space) ──────────────────────────────────────────────
  const backdropMat = track(
    new ShaderMaterial({
      vertexShader: BACKDROP_VERT,
      fragmentShader: BACKDROP_FRAG,
      uniforms: {
        uStage: { value: new Vector4(0, 0, 1, 1) },
        uBg: { value: col(pal.bg) },
        uMid: { value: col(pal.mid) },
        uGlow: { value: col(pal.glow) },
      },
      depthTest: false,
      depthWrite: false,
    }),
  );
  const backdrop = new Mesh(track(new PlaneGeometry(2, 2)), backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  // ── Dot grid behind everything (fills the full width, no band mask) ─────
  const gridMat = track(
    new ShaderMaterial({
      vertexShader: GRID_VERT,
      fragmentShader: GRID_FRAG,
      uniforms: { uCol: { value: col(pal.white) } },
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const grid = new Mesh(track(new PlaneGeometry(60, 40)), gridMat);
  grid.position.z = -1.2;
  grid.renderOrder = -5;
  scene.add(grid);

  // ── Pages, their shadows and their tiles ─────────────────────────────────
  const docGeo = track(new PlaneGeometry(DOC_W, DOC_H));
  const shadowGeo = track(new PlaneGeometry(2.0, 2.66));
  const tileGeo = track(new PlaneGeometry(TILE_W, TILE_H));
  const size = { value: new Vector2(DOC_W, DOC_H) };
  const flashCol = col(pal.white);

  const docs = Array.from({ length: DOC_COUNT }, () => {
    const mat = material(DOC_FRAG, {
      uBroken: { value: null },
      uFixed: { value: null },
      uLock: { value: 0 },
      uGrey: { value: 0 },
      uMarks: { value: 0 },
      uFlash: { value: 0 },
      uOpacity: { value: 1 },
      uMarkCol: { value: col(pal.muted) },
      uFlashCol: { value: flashCol },
      uSize: size,
    });
    const mesh = new Mesh(docGeo, mat);
    const shadowMat = material(SPRITE_FRAG, {
      uTex: { value: null },
      uOpacity: { value: 0.5 },
      uBright: { value: 0 },
      uFlash: { value: 0 },
      uFlashCol: { value: flashCol },
    });
    const shadowMesh = new Mesh(shadowGeo, shadowMat);
    scene.add(shadowMesh, mesh);
    return { mesh, mat, shadowMesh, shadowMat };
  });

  const tiles = Array.from({ length: DOC_COUNT }, (_, i) => {
    const mat = material(SPRITE_FRAG, {
      uTex: { value: null },
      uOpacity: { value: 1 },
      uBright: { value: 0 },
      uFlash: { value: 0 },
      uFlashCol: { value: flashCol },
    });
    const mesh = new Mesh(tileGeo, mat);
    mesh.renderOrder = 40 + i;
    scene.add(mesh);
    return { mesh, mat };
  });

  // ── The tracing sheet (one sheet that travels from page to page) ────────
  const overlayMat = material(OVERLAY_FRAG, {
    uTex: { value: null },
    uAlpha: { value: 0 },
    uReg: { value: 0 },
    uWash: { value: col(pal.white) },
    uMarkCol: { value: col(pal.accentOnDark) },
    uMarkLock: { value: col(pal.accent) },
    uSize: size,
  });
  const overlay = new Mesh(docGeo, overlayMat);
  overlay.renderOrder = 30;
  scene.add(overlay);

  // ── Problem chips: one instanced draw ───────────────────────────────────
  const chipBase = track(new PlaneGeometry(1, 1));
  const chipGeo = track(new InstancedBufferGeometry());
  chipGeo.index = chipBase.index;
  chipGeo.setAttribute("position", chipBase.getAttribute("position"));
  chipGeo.setAttribute("uv", chipBase.getAttribute("uv"));
  chipGeo.instanceCount = CHIPS.length;
  const chipAttr = (itemSize) => {
    const attr = new InstancedBufferAttribute(new Float32Array(CHIPS.length * itemSize), itemSize);
    attr.setUsage?.(35048); // DynamicDrawUsage
    return attr;
  };
  const iOffset = chipAttr(3);
  const iSize = chipAttr(2);
  const iUv = chipAttr(4);
  const iState = chipAttr(4);
  chipGeo.setAttribute("iOffset", iOffset);
  chipGeo.setAttribute("iSize", iSize);
  chipGeo.setAttribute("iUv", iUv);
  chipGeo.setAttribute("iState", iState);
  const chipMat = material(
    CHIP_FRAG,
    { uAtlas: { value: null }, uGrey: { value: 0 }, uFlashCol: { value: flashCol } },
    CHIP_VERT,
  );
  const chips = new Mesh(chipGeo, chipMat);
  chips.frustumCulled = false;
  chips.renderOrder = 60;
  scene.add(chips);

  // ── Textures (rebuilt when fonts arrive or the compact breakpoint flips) ─
  let textures = [];
  let compact = null;
  const toTexture = (source) => {
    const tex = new CanvasTexture(source);
    tex.colorSpace = NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.push(tex);
    return tex;
  };

  const buildTextures = () => {
    textures.forEach((tex) => tex.dispose());
    textures = [];
    compact = window.innerWidth <= COMPACT_MAX;
    const scale = compact ? 1.5 : 2;
    const painter = createPainter({ fonts, pal });
    const shadowTex = toTexture(painter.shadow(scale));
    docs.forEach((d, i) => {
      d.mat.uniforms.uBroken.value = toTexture(painter.docBroken(i, scale));
      d.mat.uniforms.uFixed.value = toTexture(painter.docFixed(i, scale));
      d.shadowMat.uniforms.uTex.value = shadowTex;
    });
    tiles.forEach((tl, i) => {
      tl.mat.uniforms.uTex.value = toTexture(painter.tile(i, scale));
    });
    const atlas = painter.chipAtlas(scale, compact);
    chipMat.uniforms.uAtlas.value = toTexture(atlas.canvas);
    atlas.rects.forEach((r, k) => {
      iSize.setXY(k, r.w, r.h);
      iUv.setXYZW(k, r.u, r.v, r.du, r.dv);
    });
    iSize.needsUpdate = true;
    iUv.needsUpdate = true;
  };
  buildTextures();

  // ── Layout measurement: CSS owns the layout, the canvas covers the section
  let L = layout(0);
  let aspect = 1;

  const measure = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= COMPACT_MAX ? 1.75 : 2);
    const sectionRect = root.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const cw = Math.max(1, root.clientWidth);
    const ch = Math.max(1, root.clientHeight);
    const sw = Math.max(1, stageRect.width);
    const sh = Math.max(1, stageRect.height);
    const sx = stageRect.left - sectionRect.left;
    const sy = stageRect.top - sectionRect.top;

    renderer.setPixelRatio(dpr);
    renderer.setSize(cw, ch, false);

    aspect = sw / sh;
    camera.aspect = aspect;
    camera.setViewOffset(sw, sh, -sx, -sy, cw, ch);
    camera.updateProjectionMatrix();

    // Narrow stages get their own layout; a 30 px blend band avoids halfway states
    L = layout(smooth(clamp01((590 - sw) / 30)));

    // Band in gl_FragCoord space (origin bottom-left, device px)
    const feather = 44 * dpr;
    let top;
    let bottom;
    let left;
    if (window.innerWidth <= STACKED_MAX) {
      // Stacked: full width, between the stage's top and bottom
      left = -feather / dpr;
      top = sy;
      bottom = sy + sh;
    } else {
      // Desktop: just left of the stage to the right edge, below the header
      left = sx - 40;
      top = Math.max(HEADER_OFFSET, sy - 60);
      bottom = ch + feather / dpr;
    }
    band.uBand.value.set(left * dpr, (ch - bottom) * dpr, (cw + feather) * dpr, (ch - top) * dpr);
    band.uFeather.value = feather;

    backdropMat.uniforms.uStage.value.set(
      (sx + sw / 2) * dpr,
      (ch - (sy + sh / 2)) * dpr,
      (sw / 2) * dpr,
      (sh / 2) * dpr,
    );

    if (compact !== window.innerWidth <= COMPACT_MAX) buildTextures();
  };

  // ── Apply the story at time t ───────────────────────────────────────────
  let t = reducedMotion ? BEATS[0].still : 0;
  let lastBeat = -1;

  const render = () => {
    const s = storyAt(t, L, aspect);

    camera.position.set(...s.cam.pos);
    camera.up.set(Math.sin(s.cam.roll), Math.cos(s.cam.roll), 0);
    camera.lookAt(...s.cam.target);

    s.docs.forEach((d, i) => {
      const { mesh, mat, shadowMesh, shadowMat } = docs[i];
      mesh.visible = d.visible;
      shadowMesh.visible = d.visible;
      if (!d.visible) return;
      mesh.position.set(d.x, d.y, d.z);
      mesh.rotation.z = d.rot;
      mesh.scale.set(d.sx, d.sy, 1);
      mesh.renderOrder = 10 + d.order * 2 + 1;
      shadowMesh.position.set(d.x + 0.04, d.y - 0.07, d.z - 0.01);
      shadowMesh.rotation.z = d.rot;
      shadowMesh.scale.set(d.sx, d.sy, 1);
      shadowMesh.renderOrder = 10 + d.order * 2;
      const u = mat.uniforms;
      u.uLock.value = d.lock;
      u.uGrey.value = s.grey;
      u.uMarks.value = d.marks;
      u.uFlash.value = d.flash;
      u.uOpacity.value = d.opacity;
      shadowMat.uniforms.uOpacity.value = 0.55 * d.opacity;
    });

    const o = s.overlay;
    overlay.visible = o.visible && o.alpha > 0;
    if (overlay.visible) {
      overlay.position.set(o.x, o.y, o.z);
      overlay.rotation.z = o.rot;
      overlay.scale.set(o.scale, o.scale, 1);
      overlayMat.uniforms.uTex.value = docs[o.target].mat.uniforms.uFixed.value;
      overlayMat.uniforms.uAlpha.value = o.alpha;
      overlayMat.uniforms.uReg.value = o.reg;
    }

    s.tiles.forEach((tl, i) => {
      const { mesh, mat } = tiles[i];
      mesh.visible = tl.visible;
      if (!tl.visible) return;
      mesh.position.set(tl.x, tl.y, tl.z);
      mesh.scale.set(tl.sx, tl.sy, 1);
      mat.uniforms.uOpacity.value = tl.opacity;
      mat.uniforms.uBright.value = tl.bright;
      mat.uniforms.uFlash.value = tl.flash;
    });

    let anyChip = false;
    s.chips.forEach((c, k) => {
      if (!c.visible) {
        iState.setXYZW(k, 0, 0, 0, 0);
        return;
      }
      anyChip = true;
      iOffset.setXYZ(k, c.x, c.y, c.z);
      iState.setXYZW(k, c.sx, c.sy, c.alpha, c.flash);
    });
    chips.visible = anyChip;
    iOffset.needsUpdate = true;
    iState.needsUpdate = true;
    chipMat.uniforms.uGrey.value = s.grey;

    renderer.render(scene, camera);

    // Captions and step progress, written straight to the DOM by the client
    const beat = s.beat;
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat?.(beat);
    }
    const { start, end } = BEATS[beat];
    onProgress?.(beat, clamp01((t - start) / (end - start)));
  };

  // ── Loop: runs only while playing, on screen and with the tab visible ───
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t = (t + dt) % LOOP;
    render();
    schedule();
  };

  function schedule() {
    if (raf || !playing || !onScreen || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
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

  // Redraw canvas text if the site font finishes loading late
  const onFonts = () => {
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
    jumpTo(beat) {
      const b = BEATS[Math.max(0, Math.min(BEATS.length - 1, beat))];
      t = reducedMotion ? b.still : b.jump;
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
      textures.forEach((tex) => tex.dispose());
      disposables.forEach((thing) => thing.dispose());
      renderer.dispose();
    },
  };
}

