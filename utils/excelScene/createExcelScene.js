// /utils/excelScene/createExcelScene.js
// Builds the three.js scene for the Excel hub hero and runs its loop.
// Loaded lazily by ExcelHeroScene.jsx after the page is idle, so three.js
// never delays the H1.
//
// - CSS owns the layout: we measure `.stage` and fit the camera to it with
//   setViewOffset, while the canvas still covers the whole section.
// - Everything is drawn from storyAt(t) (excelTimeline.js), so pause, seek,
//   looping and reduced-motion stills need no extra state.
// - Flat layers: depth testing is off and draw order comes from renderOrder.
// - Display-space colour: colour management off and linear output, so scene
//   colours match the canvas-drawn textures exactly.

import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ColorManagement,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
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

import {
  BEATS,
  BEAT_JUMP,
  CARD,
  CHIP,
  FOV,
  HUB,
  LOOP,
  STILLS,
  T,
  TILE,
  TILES,
  chipInstances,
  fitDistance,
  layout,
  portraitness,
  storyAt,
} from "./excelTimeline";
import {
  ATLAS,
  drawCard,
  drawChipAtlas,
  drawHub,
  drawTile,
} from "./excelTextures";
import {
  backdropFrag,
  backdropVert,
  cardFrag,
  chipFrag,
  chipVert,
  gridFrag,
  gridVert,
  linkFrag,
  linkVert,
  panelFrag,
  planeVert,
  shadowFrag,
  texFrag,
} from "./excelShaders";

// Palette keys read from the hero's --xl-* custom properties (set from the
// globals.scss tokens in excelHero.module.scss)
const PALETTE_KEYS = {
  bg: "--xl-bg",
  surface: "--xl-surface",
  mid: "--xl-mid",
  accent: "--xl-accent",
  accentOnDark: "--xl-accent-on-dark",
  white: "--xl-white",
  error: "--xl-error",
  errorBorder: "--xl-error-border",
};

const readPalette = (root) => {
  const css = getComputedStyle(root);
  const P = {};
  Object.entries(PALETTE_KEYS).forEach(([key, prop]) => {
    P[key] = css.getPropertyValue(prop).trim() || "#ffffff";
  });
  return P;
};

const SEGMENTS = 64; // per data link
const LINK_WIDTH = 0.07;

export default function createExcelScene({
  canvas,
  stage,
  root,
  reducedMotion = false,
  onBeat = () => {},
  onProgress = () => {},
  onPlayState = () => {},
}) {
  // ── Renderer, scene, camera ──────────────────────────────────────────────
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);

  const P = readPalette(root);
  const col = (hex) => new Color(hex);
  const fontFamily = () => getComputedStyle(root).fontFamily || "sans-serif";

  // Shared uniforms: every content material reads the same band objects
  const common = {
    uBand: { value: new Vector4(0, 0, 1e5, 1e5) },
    uFeather: { value: 44 },
  };

  const disposables = [];
  const track = (thing) => {
    disposables.push(thing);
    return thing;
  };

  const material = (fragmentShader, uniforms, extra = {}) =>
    track(
      new ShaderMaterial({
        vertexShader: extra.vertexShader || planeVert,
        fragmentShader,
        uniforms: { ...common, ...uniforms },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );

  const texture = (source) => {
    const tex = track(new CanvasTexture(source));
    tex.colorSpace = NoColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  };

  // ── Backdrop and grid wall ───────────────────────────────────────────────
  const backdrop = new Mesh(
    track(new PlaneGeometry(2, 2)),
    track(
      new ShaderMaterial({
        vertexShader: backdropVert,
        fragmentShader: backdropFrag,
        uniforms: {
          uRes: { value: new Vector2(1, 1) },
          uLiftPos: { value: new Vector2(0.7, 0.5) },
          uGlowPos: { value: new Vector2(0.82, 0.7) },
          uBg: { value: col(P.bg) },
          uLift: { value: col(P.mid) },
          uGlow: { value: col(P.accentOnDark) },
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
    track(new PlaneGeometry(180, 110)),
    material(gridFrag, { uCell: { value: new Vector2(1.2, 0.5) }, uCentre: { value: new Vector2(0, 0) } }, { vertexShader: gridVert }),
  );
  grid.position.z = -10;
  grid.renderOrder = -9;
  scene.add(grid);

  // ── Workbook cards and their shadows ─────────────────────────────────────
  const cardGeo = track(new PlaneGeometry(CARD.w, CARD.h));
  const shadowPad = 0.9;
  const cardShadowGeo = track(new PlaneGeometry(CARD.w + shadowPad, CARD.h + shadowPad));
  const cards = [0, 1, 2, 3].map((i) => {
    const broken = texture(document.createElement("canvas"));
    const fixed = texture(document.createElement("canvas"));
    const mesh = new Mesh(
      cardGeo,
      material(cardFrag, {
        uBroken: { value: broken },
        uFixed: { value: fixed },
        uCells: { value: new Vector2(12, 9) },
        uGap: { value: col(P.bg) },
        uFlip: { value: 0 },
        uGrey: { value: 0 },
        uAlpha: { value: 1 },
        uFlash: { value: 0 },
      }),
    );
    mesh.renderOrder = 20 - i; // far steps first, nearest last
    const shadow = new Mesh(
      cardShadowGeo,
      material(shadowFrag, {
        uPlane: { value: new Vector2(CARD.w + shadowPad, CARD.h + shadowPad) },
        uRect: { value: new Vector2(CARD.w, CARD.h) },
        uBlur: { value: 0.32 },
        uAlpha: { value: 1 },
      }),
    );
    shadow.renderOrder = 10 - i;
    scene.add(shadow, mesh);
    return { mesh, shadow, broken, fixed };
  });

  // ── Red chips (instanced) ────────────────────────────────────────────────
  const atlasTex = texture(document.createElement("canvas"));
  const chipBase = track(new PlaneGeometry(1, 1));
  const chipGeo = track(new InstancedBufferGeometry());
  chipGeo.index = chipBase.index;
  chipGeo.setAttribute("position", chipBase.getAttribute("position"));
  chipGeo.setAttribute("uv", chipBase.getAttribute("uv"));
  const chipMat = material(
    chipFrag,
    {
      uMap: { value: atlasTex },
      uTime: { value: 0 },
      uFreeze: { value: T.freeze },
      uSize: { value: new Vector2(CHIP.w, CHIP.h) },
      uAtlas: { value: new Vector2(ATLAS.cols, ATLAS.rows) },
      uDim: { value: [1, 1, 1, 1] },
      uGrey: { value: 0 },
    },
    { vertexShader: chipVert },
  );
  const chips = new Mesh(chipGeo, chipMat);
  chips.frustumCulled = false;
  chips.renderOrder = 30;
  scene.add(chips);

  // ── Data links ───────────────────────────────────────────────────────────
  const links = [0, 1, 2, 3].map((i) => {
    const geo = track(new BufferGeometry());
    const mesh = new Mesh(
      geo,
      material(
        linkFrag,
        {
          uColor: { value: col(P.accentOnDark) },
          uDraw: { value: 0 },
          uAlpha: { value: 0 },
          uPulse: { value: 0 },
          uTime: { value: 0 },
          uSeed: { value: i * 0.27 },
        },
        { vertexShader: linkVert },
      ),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 5; // behind the cards, so links rise from behind them
    scene.add(mesh);
    return mesh;
  });

  // Build one link strip along a cubic curve from a card up to the chip
  const buildLink = (geo, from, to) => {
    const a = new Vector3(...from);
    const d = new Vector3(...to);
    const b = a.clone().add(new Vector3(0, 1.5, 0));
    const c = d.clone().add(new Vector3(0, -1.7, 0));
    const pos = new Float32Array((SEGMENTS + 1) * 2 * 3);
    const u = new Float32Array((SEGMENTS + 1) * 2);
    const side = new Float32Array((SEGMENTS + 1) * 2);
    const idx = [];
    const point = (s) => {
      const m = 1 - s;
      return new Vector3()
        .addScaledVector(a, m * m * m)
        .addScaledVector(b, 3 * m * m * s)
        .addScaledVector(c, 3 * m * s * s)
        .addScaledVector(d, s * s * s);
    };
    for (let i = 0; i <= SEGMENTS; i += 1) {
      const s = i / SEGMENTS;
      const p = point(s);
      const tangent = point(Math.min(1, s + 0.01)).sub(point(Math.max(0, s - 0.01))).normalize();
      const normal = new Vector3(-tangent.y, tangent.x, 0).normalize().multiplyScalar(LINK_WIDTH / 2);
      [-1, 1].forEach((sgn, k) => {
        const v = i * 2 + k;
        pos[v * 3] = p.x + normal.x * sgn;
        pos[v * 3 + 1] = p.y + normal.y * sgn;
        pos[v * 3 + 2] = p.z;
        u[v] = s;
        side[v] = sgn;
      });
      if (i < SEGMENTS) {
        const v = i * 2;
        // Counter-clockwise so the strip faces the camera (back faces are culled)
        idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    }
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("aU", new BufferAttribute(u, 1));
    geo.setAttribute("aSide", new BufferAttribute(side, 1));
    geo.setIndex(idx);
  };

  // ── Service tiles ────────────────────────────────────────────────────────
  const tileGeo = track(new PlaneGeometry(TILE.w, TILE.h));
  const tilePad = 0.6;
  const tileShadowGeo = track(new PlaneGeometry(TILE.w + tilePad, TILE.h + tilePad));
  const tiles = TILES.map((tile, n) => {
    const map = texture(document.createElement("canvas"));
    const mesh = new Mesh(tileGeo, material(texFrag, { uMap: { value: map }, uAlpha: { value: 1 }, uFlash: { value: 0 } }));
    mesh.renderOrder = 60 + n;
    const shadow = new Mesh(
      tileShadowGeo,
      material(shadowFrag, {
        uPlane: { value: new Vector2(TILE.w + tilePad, TILE.h + tilePad) },
        uRect: { value: new Vector2(TILE.w, TILE.h) },
        uBlur: { value: 0.22 },
        uAlpha: { value: 1 },
      }),
    );
    shadow.renderOrder = 50 + n;
    scene.add(shadow, mesh);
    return { mesh, shadow, map };
  });

  // ── Ribbon panel and Microsoft 365 chip ──────────────────────────────────
  const panel = new Mesh(
    track(new PlaneGeometry(1, 1)),
    material(panelFrag, {
      uSize: { value: new Vector2(1, 1) },
      uRadius: { value: 0.22 },
      uFill: { value: col(P.surface) },
      uAlpha: { value: 1 },
      uFlash: { value: 0 },
    }),
  );
  panel.renderOrder = 45;
  scene.add(panel);

  const hubMap = texture(document.createElement("canvas"));
  const hub = new Mesh(track(new PlaneGeometry(HUB.w, HUB.h)), material(texFrag, { uMap: { value: hubMap }, uAlpha: { value: 1 }, uFlash: { value: 0 } }));
  hub.renderOrder = 80;
  scene.add(hub);

  // ── Textures (redrawn when the site font finishes loading) ───────────────
  let texScale = 2;
  // Swap a texture's canvas. dispose() frees the old GPU copy first, because
  // the new canvas can be a different size from the one already uploaded.
  const setImage = (tex, source) => {
    tex.dispose();
    tex.image = source;
    tex.needsUpdate = true;
  };
  const drawAll = () => {
    const F = fontFamily();
    cards.forEach((card, i) => {
      setImage(card.broken, drawCard(i, false, P, F, texScale));
      setImage(card.fixed, drawCard(i, true, P, F, texScale));
    });
    tiles.forEach((tile, n) => setImage(tile.map, drawTile(TILES[n], P, F, texScale)));
    setImage(atlasTex, drawChipAtlas(P, F, texScale));
    setImage(hubMap, drawHub(P, F, texScale));
  };

  // Wait for the site font before drawing so canvas text never falls back to
  // a serif face; redraw whenever more font files arrive.
  let disposed = false;
  const loadFonts = async () => {
    const F = fontFamily();
    try {
      await Promise.all([
        document.fonts.load(`700 22px ${F}`),
        document.fonts.load(`600 16px ${F}`),
        document.fonts.load(`400 15px ${F}`),
      ]);
    } catch {
      // Drawing with the fallback chain is fine if loading fails
    }
    if (!disposed) {
      drawAll();
      renderOnce();
    }
  };
  const onFontsDone = () => {
    if (disposed) return;
    drawAll();
    renderOnce();
  };
  document.fonts?.addEventListener?.("loadingdone", onFontsDone);

  // ── Layout and sizing ────────────────────────────────────────────────────
  let L = layout(0);
  let aspect = 1;
  const view = { w: 1, h: 1 };
  const stackedQuery = window.matchMedia("(max-width: 1024px)");

  const applyLayout = (k) => {
    L = layout(k);
    // Chips
    const list = chipInstances(L);
    const offset = new Float32Array(list.length * 3);
    const data = new Float32Array(list.length * 4);
    const cardYaw = new Float32Array(list.length * 2);
    list.forEach((c, n) => {
      offset.set([c.x, c.y, c.z], n * 3);
      data.set([c.birth, c.death, c.label, c.seed], n * 4);
      cardYaw.set([c.card, c.yaw], n * 2);
    });
    chipGeo.setAttribute("aOffset", new InstancedBufferAttribute(offset, 3));
    chipGeo.setAttribute("aData", new InstancedBufferAttribute(data, 4));
    chipGeo.setAttribute("aCardYaw", new InstancedBufferAttribute(cardYaw, 2));
    chipGeo.instanceCount = list.length;
    // Links
    links.forEach((mesh, i) => buildLink(mesh.geometry, L.links[i].from, L.links[i].to));
    // Panel size
    panel.position.set(L.panel.x, L.panel.y, L.panel.z);
  };

  const measure = () => {
    const cr = canvas.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    if (!cr.width || !cr.height || !sr.width || !sr.height) return;
    const W = cr.width;
    const H = cr.height;
    const sx = sr.left - cr.left;
    const sy = sr.top - cr.top;
    const dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    view.w = W;
    view.h = H;

    aspect = sr.width / sr.height;
    camera.aspect = aspect;
    camera.setViewOffset(sr.width, sr.height, -sx, -sy, W, H);
    camera.updateProjectionMatrix();

    // Stage band in gl_FragCoord space (origin bottom-left, device px).
    // Desktop: bleed into the right-hand padding only. Stacked: full width.
    const stacked = stackedQuery.matches;
    const bottom = H - (sy + sr.height);
    const band = stacked
      ? [-60, bottom - 8, W + 60, H - sy + 8]
      : [sx - 48, bottom - 24, W + 60, H - sy + 12];
    common.uBand.value.set(...band.map((v) => v * dpr));
    common.uFeather.value = 44 * dpr;

    const u = backdrop.material.uniforms;
    u.uRes.value.set(W * dpr, H * dpr);
    const lx = (sx + sr.width / 2) / W;
    const ly = 1 - (sy + sr.height / 2) / H;
    u.uLiftPos.value.set(lx, ly);
    u.uGlowPos.value.set(Math.min(0.95, lx + 0.14), Math.min(0.95, ly + 0.2));

    const nextScale = W < 768 ? 1.75 : 2;
    if (nextScale !== texScale) {
      texScale = nextScale;
      drawAll();
    }
    applyLayout(portraitness(aspect, sr.width));
    renderOnce();
  };

  // ── Drawing one frame ────────────────────────────────────────────────────
  const dir = new Vector3();
  const target = new Vector3();
  let time = reducedMotion ? STILLS[0] : 0;
  let lastBeat = -1;

  const place = (mesh, s) => {
    mesh.visible = s.visible;
    if (!s.visible) return;
    mesh.position.set(s.x, s.y, s.z);
    mesh.rotation.set(0, s.yaw || 0, 0);
    mesh.scale.set(Math.max(s.sx, 1e-4), Math.max(s.sy, 1e-4), 1);
  };

  const render = (t) => {
    const S = storyAt(t, L);

    // Camera: frame the shot's box from its direction, then roll
    const shot = S.shot;
    const d = fitDistance(shot, aspect);
    dir.set(
      Math.sin(shot.yaw) * Math.cos(shot.pitch),
      Math.sin(shot.pitch),
      Math.cos(shot.yaw) * Math.cos(shot.pitch),
    );
    target.set(...shot.c);
    camera.position.copy(target).addScaledVector(dir, d);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.rotateZ(shot.roll);

    // Cards and shadows
    S.cards.forEach((c, i) => {
      const { mesh, shadow } = cards[i];
      place(mesh, c);
      const u = mesh.material.uniforms;
      u.uFlip.value = c.flip;
      u.uGrey.value = S.grey;
      u.uAlpha.value = c.alpha;
      u.uFlash.value = c.flash;
      place(shadow, { ...c, y: c.y - 0.12, z: c.z - 0.05 });
      shadow.material.uniforms.uAlpha.value = c.alpha;
    });

    // Chips follow their card's focus
    const cu = chipMat.uniforms;
    cu.uTime.value = S.t;
    cu.uGrey.value = S.grey;
    cu.uDim.value = S.cards.map((c) => c.alpha);

    // Tiles
    S.tiles.forEach((s, n) => {
      const { mesh, shadow } = tiles[n];
      place(mesh, s);
      mesh.material.uniforms.uAlpha.value = s.alpha;
      mesh.material.uniforms.uFlash.value = s.flash;
      place(shadow, { ...s, y: s.y - 0.1, z: s.z - 0.03 });
      shadow.material.uniforms.uAlpha.value = s.alpha * 0.9;
    });

    // Links
    links.forEach((mesh) => {
      const u = mesh.material.uniforms;
      u.uDraw.value = S.links.draw * 1.02;
      u.uAlpha.value = S.links.alpha;
      u.uPulse.value = S.links.pulse;
      u.uTime.value = S.t;
      mesh.visible = S.links.draw > 0 && S.links.alpha > 0;
    });

    // Hub chip
    place(hub, S.hub);
    hub.material.uniforms.uAlpha.value = S.hub.alpha;
    hub.material.uniforms.uFlash.value = S.hub.flash;

    // Ribbon panel
    panel.visible = S.panel.visible;
    if (S.panel.visible) {
      const w = L.panel.w * S.panel.sx;
      const h = L.panel.h * S.panel.sy;
      panel.scale.set(Math.max(w, 1e-4), Math.max(h, 1e-4), 1);
      const u = panel.material.uniforms;
      u.uSize.value.set(Math.max(w, 1e-3), Math.max(h, 1e-3));
      u.uRadius.value = Math.min(0.22, Math.min(w, h) / 2);
      u.uAlpha.value = S.panel.alpha;
      u.uFlash.value = S.panel.flash;
    }

    renderer.render(scene, camera);

    // DOM updates go straight to the elements (no React re-render)
    if (S.beat !== lastBeat) {
      lastBeat = S.beat;
      onBeat(S.beat);
    }
    const beat = BEATS[S.beat];
    onProgress(S.beat, (S.t - beat.start) / (beat.end - beat.start));
  };

  function renderOnce() {
    if (!disposed) render(time);
  }

  // ── Loop: runs only while on screen and the tab is visible ───────────────
  let playing = !reducedMotion;
  let inView = true;
  let raf = 0;
  let last = 0;

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (playing) time = (time + dt) % LOOP;
    render(time);
    raf = requestAnimationFrame(tick);
  };
  const shouldRun = () => playing && inView && !document.hidden && !disposed;
  const updateLoop = () => {
    if (shouldRun() && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!shouldRun() && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateLoop();
  });
  io.observe(root);
  const onVisibility = () => updateLoop();
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => measure());
  ro.observe(canvas);
  ro.observe(stage);

  measure();
  loadFonts();
  drawAll();
  renderOnce();
  updateLoop();
  onPlayState(playing);

  // ── Public controls ──────────────────────────────────────────────────────
  const setPlaying = (next) => {
    playing = Boolean(next) && !reducedMotion;
    onPlayState(playing);
    updateLoop();
    renderOnce();
  };

  return {
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    toggle: () => setPlaying(!playing),
    isPlaying: () => playing,
    // Jump to a beat: a still in reduced motion, otherwise just after the
    // camera arrives so the step reads straight away
    jumpTo: (i) => {
      time = reducedMotion ? STILLS[i] : BEAT_JUMP[i];
      renderOnce();
    },
    seek: (t) => {
      time = ((t % LOOP) + LOOP) % LOOP;
      renderOnce();
    },
    getTime: () => time,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFontsDone);
      disposables.forEach((thing) => thing.dispose?.());
      renderer.dispose();
    },
  };
}
