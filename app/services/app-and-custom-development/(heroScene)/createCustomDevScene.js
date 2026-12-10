// app/services/app-and-custom-development/(heroScene)/createCustomDevScene.js
// three.js scene for the custom development hero. Builds the meshes, reads the
// palette from the --cd-* custom properties, fits the camera to the stage and
// runs the loop. Every frame is a pure function of time (storyAt), so pausing,
// seeking, looping and reduced-motion stills need no extra state.

// Only the named three.js classes this scene uses
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  CanvasTexture,
  Vector2,
  Vector3,
  Vector4,
  ColorManagement,
  LinearSRGBColorSpace,
  NoColorSpace,
  LinearFilter,
  ClampToEdgeWrapping,
} from "three";

// Story, timing, layout and camera (pure functions of time)
import {
  LOOP,
  FOV,
  BEATS,
  beatAt,
  layout,
  storyAt,
  clamp01,
  TILES,
  CHIPS,
  REGION_IDS,
  FRAME,
  PHONE,
  CHIP_H,
} from "./customDevTimeline";
// Canvas 2D drawing of every surface
import { createPainter } from "./customDevTextures";
// GLSL for the backdrop, grid, cards, sprites and the blueprint → build effect
import {
  quadVertex,
  backdropVertex,
  backdropFragment,
  gridVertex,
  gridFragment,
  cardFragment,
  spriteFragment,
  regionFragment,
} from "./customDevShaders";

// Custom properties set in customDevHero.module.scss
const PAL_KEYS = {
  bg: "--cd-bg",
  surface: "--cd-surface",
  mid: "--cd-mid",
  accent: "--cd-accent",
  accentDark: "--cd-accent-dark",
  accentOnDark: "--cd-accent-on-dark",
  error: "--cd-error",
  white: "--cd-white",
};

// Matches $header-offset in globals.scss: the 3D never runs under the header
const HEADER_OFFSET = 130;

// Read every --cd-* colour as [r, g, b] in 0–1, using a 1 px canvas to parse
// whatever CSS colour format the browser returns
const readPalette = (root) => {
  const cs = getComputedStyle(root);
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  const pal = {};
  Object.entries(PAL_KEYS).forEach(([key, prop]) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = cs.getPropertyValue(prop).trim() || "#000";
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    pal[key] = [r / 255, g / 255, b / 255];
  });
  return pal;
};

// Wait for the site font before drawing canvas text, but never more than 1.5 s
const waitForFonts = async (family) => {
  if (!document.fonts) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`700 20px ${family}`),
        document.fonts.load(`400 15px ${family}`),
      ]),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  } catch {
    // Font loading failed: the fallback chain still draws sans-serif text
  }
};

export async function createCustomDevScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // ── Renderer: colours pass straight through, matching the canvas textures
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  const pal = readPalette(root);
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const fonts = `${family}, "Helvetica Neue", Arial, sans-serif`;
  await waitForFonts(family);

  // Everything created here is tracked and disposed together
  const disposables = [];
  const track = (o) => {
    disposables.push(o);
    return o;
  };

  const v3 = (key) => new Vector3(...pal[key]);

  // Uniforms shared by reference across every content material
  const shared = {
    uBand: { value: new Vector4(0, 0, 1, 1) },
    uFeather: { value: 44 },
    uRes: { value: new Vector2(1, 1) },
    uFlash: { value: 0 },
  };

  // Flat layers: no depth test, draw order by renderOrder, z still gives parallax
  const material = (fragmentShader, uniforms, vertexShader = quadVertex) =>
    track(
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...shared, ...uniforms },
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      })
    );

  const quad = track(new PlaneGeometry(1, 1));
  const mesh = (mat, order, parent) => {
    const m = new Mesh(quad, mat);
    m.renderOrder = order;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  };

  // ── Backdrop and dot grid (never scaled by the CRT fold) ──────────────────
  const backdropMat = track(
    new ShaderMaterial({
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment,
      uniforms: {
        uRes: shared.uRes,
        uBg: { value: v3("bg") },
        uLift: { value: v3("mid") },
        uGlow: { value: v3("accentOnDark") },
        uLiftPos: { value: new Vector2() },
        uGlowPos: { value: new Vector2() },
        uLiftR: { value: 800 },
      },
      depthTest: false,
      depthWrite: false,
    })
  );
  mesh(backdropMat, -10, scene);

  const gridMat = material(gridFragment, { uDot: { value: v3("white") }, uSpacing: { value: 0.5 } }, gridVertex);
  const grid = mesh(gridMat, -5, scene);
  grid.scale.set(40, 28, 1);
  grid.position.z = -1.2;

  // ── World: everything that switches on and off with the CRT effect ────────
  const world = new Group();
  scene.add(world);

  const cardUniforms = (w, h, radius, top, bottom, borderA) => ({
    uSize: { value: new Vector2(w, h) },
    uRadius: { value: radius },
    uPad: { value: 0.45 },
    uAlpha: { value: 1 },
    uBorderA: { value: borderA },
    uHiA: { value: 0.1 },
    uShadowA: { value: 0.45 },
    uTop: { value: v3(top) },
    uBottom: { value: v3(bottom) },
  });

  // Portal frame
  const frameMat = material(cardFragment, cardUniforms(FRAME.w, FRAME.h, 0.14, "surface", "mid", 0.12));
  const frame = mesh(frameMat, 2, world);
  frame.scale.set(FRAME.w + 0.9, FRAME.h + 0.9, 1);

  const spriteUniforms = () => ({
    uMap: { value: null },
    uRect: { value: new Vector4(0, 0, 1, 1) },
    uAlpha: { value: 1 },
    uGlow: { value: 0 },
    uGrey: { value: 0 },
  });

  // Portal header
  const headerMat = material(spriteFragment, spriteUniforms());
  const header = mesh(headerMat, 3, world);

  const regionUniforms = () => ({
    uMap: { value: null },
    uCell: { value: new Vector2(0.5, 0.5) },
    uInner: { value: new Vector2(0.5, 0.5) },
    uGut: { value: new Vector2() },
    uU: { value: 0 },
    uB: { value: 0 },
    uAlpha: { value: 1 },
    uGlowCol: { value: v3("accentOnDark") },
  });

  // Regions (signature effect)
  const regions = {};
  REGION_IDS.forEach((id) => {
    regions[id] = mesh(material(regionFragment, regionUniforms()), 4, world);
  });

  // Tiles
  const tiles = TILES.map(() => mesh(material(spriteFragment, spriteUniforms()), 6, world));

  // Chips (one shared atlas, own UVs each)
  const chips = CHIPS.map(() => mesh(material(spriteFragment, spriteUniforms()), 7, world));

  // Phone body and screen for the payoff
  const phoneMat = material(cardFragment, cardUniforms(PHONE.w, PHONE.h, 0.2, "mid", "bg", 0.18));
  const phone = mesh(phoneMat, 8, world);
  const screenMat = material(regionFragment, regionUniforms());
  const screen = mesh(screenMat, 9, world);

  // ── Textures ──────────────────────────────────────────────────────────────
  let compact = false;
  let textures = [];
  let chipItems = [];

  const makeTexture = (c) => {
    const t = new CanvasTexture(c);
    t.colorSpace = NoColorSpace;
    t.premultiplyAlpha = true;
    t.generateMipmaps = false;
    t.minFilter = LinearFilter;
    t.magFilter = LinearFilter;
    t.wrapS = ClampToEdgeWrapping;
    t.wrapT = ClampToEdgeWrapping;
    t.needsUpdate = true;
    return t;
  };

  // Hand a region atlas to its material, with the UV maths for its cells
  const applyRegion = (mat, atlas, tex) => {
    mat.uniforms.uMap.value = tex;
    mat.uniforms.uCell.value.set(...atlas.cell);
    mat.uniforms.uInner.value.set(...atlas.inner);
    mat.uniforms.uGut.value.set(...atlas.gut);
  };

  // Draws every surface. Runs at start, when the compact breakpoint is
  // crossed and when web fonts finish loading.
  const buildTextures = () => {
    const painter = createPainter({ fonts, pal });
    const scale = compact ? 1.5 : 2;
    const next = [];
    const add = (c) => {
      const t = makeTexture(c);
      next.push(t);
      return t;
    };

    headerMat.uniforms.uMap.value = add(painter.header(scale).canvas);
    REGION_IDS.forEach((id) => {
      const atlas = painter.region(id, scale);
      applyRegion(regions[id].material, atlas, add(atlas.canvas));
    });
    const phoneAtlas = painter.region("phone", scale);
    applyRegion(screenMat, phoneAtlas, add(phoneAtlas.canvas));

    TILES.forEach((t, i) => {
      tiles[i].material.uniforms.uMap.value = add(painter.tile(t, scale).canvas);
    });

    const atlas = painter.chipAtlas(
      CHIPS.map((c) => c.label),
      scale
    );
    const chipTex = add(atlas.canvas);
    chipItems = atlas.items;
    chips.forEach((m, i) => {
      m.material.uniforms.uMap.value = chipTex;
      m.material.uniforms.uRect.value.set(...chipItems[i].rect);
    });

    textures.forEach((t) => t.dispose());
    textures = next;
  };

  // ── Layout: CSS owns it, the scene measures ───────────────────────────────
  let W = 1;
  let H = 1;
  let aspect = 1;
  let margin = 1.1;
  let L = layout(0);

  const measure = () => {
    const r = root.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    const sx = s.left - r.left;
    const sy = s.top - r.top;
    const sw = Math.max(1, s.width);
    const sh = Math.max(1, s.height);

    const dpr = Math.min(window.devicePixelRatio || 1, W < 767 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    // Camera frames the stage; the canvas extends past it on every side
    aspect = sw / sh;
    margin = sh < 420 ? 1.16 : 1.1;
    camera.aspect = aspect;
    camera.setViewOffset(sw, sh, -sx, -sy, W, H);
    camera.updateProjectionMatrix();

    // Narrow stages get the tall layout (by width and by aspect), with a
    // narrow blend band so halfway layouts never last long
    const nWidth = 1 - clamp01((sw - 520) / 30);
    const nAspect = 1 - clamp01((aspect - 1.05) / 0.12);
    L = layout(Math.max(nWidth, nAspect));

    // Band: full width, from just above to just below the stage when stacked
    // (inside the stage's own margins); from just left of the stage to the
    // right edge on desktop
    const F = 44 * dpr;
    shared.uFeather.value = F;
    shared.uRes.value.set(W * dpr, H * dpr);
    if (W < 1025) {
      shared.uBand.value.set(-F, (sy - 20) * dpr, W * dpr + F, (sy + sh + 20) * dpr);
    } else {
      shared.uBand.value.set((sx - 60) * dpr, Math.max(sy - 60, HEADER_OFFSET) * dpr, W * dpr + F, H * dpr + F);
    }

    // Backdrop lift behind the stage, glow up and to the right of it
    backdropMat.uniforms.uLiftPos.value.set((sx + sw / 2) * dpr, (sy + sh / 2) * dpr);
    backdropMat.uniforms.uGlowPos.value.set((sx + sw * 0.75) * dpr, (sy + sh * 0.2) * dpr);
    backdropMat.uniforms.uLiftR.value = Math.max(sw, sh) * 0.75 * dpr;

    const nowCompact = W < 767;
    if (nowCompact !== compact || textures.length === 0) {
      compact = nowCompact;
      buildTextures();
    }
  };

  // ── Rendering ─────────────────────────────────────────────────────────────
  const fwd = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const worldUp = new Vector3(0, 1, 0);

  // Point the camera, with a roll about its own forward axis
  const aimCamera = ({ pos, target, roll }) => {
    camera.position.set(pos[0], pos[1], pos[2]);
    fwd.set(target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]).normalize();
    right.crossVectors(fwd, worldUp).normalize();
    up.crossVectors(right, fwd);
    camera.up.copy(up).multiplyScalar(Math.cos(roll)).addScaledVector(right, Math.sin(roll));
    camera.lookAt(target[0], target[1], target[2]);
  };

  let time = reducedMotion ? BEATS[0].still : 0;
  let lastBeat = -1;

  const render = () => {
    const S = storyAt(time, L, aspect, margin);
    aimCamera(S.cam);

    world.scale.set(S.crt.sx, S.crt.sy, 1);
    shared.uFlash.value = S.crt.flash;

    header.position.set(L.header.x, L.header.y, 0.02);
    header.scale.set(L.header.w, L.header.h, 1);

    REGION_IDS.forEach((id) => {
      const r = S.regions[id];
      const m = regions[id];
      m.position.set(r.x, r.y, r.z);
      m.scale.set(r.w, r.h, 1);
      m.material.uniforms.uU.value = r.u;
      m.material.uniforms.uB.value = r.b;
      m.material.uniforms.uAlpha.value = r.alpha;
    });

    S.tiles.forEach((t, i) => {
      const m = tiles[i];
      m.visible = t.alpha > 0.001;
      m.position.set(t.x, t.y, t.z);
      m.scale.set(t.w * t.s, t.h * t.s, 1);
      m.material.uniforms.uAlpha.value = t.alpha;
      m.material.uniforms.uGlow.value = t.glow;
    });

    S.chips.forEach((c, i) => {
      const m = chips[i];
      m.visible = c.alpha > 0.001;
      m.position.set(c.x, c.y, c.z);
      m.scale.set(Math.max(1e-4, chipItems[i].w * c.sx), Math.max(1e-4, CHIP_H * c.sy), 1);
      m.material.uniforms.uAlpha.value = c.alpha;
      m.material.uniforms.uGrey.value = c.grey;
      m.material.uniforms.uGlow.value = c.flash;
    });

    const P = S.phone;
    phone.visible = P.alpha > 0.001;
    screen.visible = phone.visible;
    phone.position.set(P.x, P.y, P.z);
    phone.scale.set(PHONE.w * P.s + 0.9, PHONE.h * P.s + 0.9, 1);
    phoneMat.uniforms.uSize.value.set(PHONE.w * P.s, PHONE.h * P.s);
    phoneMat.uniforms.uAlpha.value = P.alpha;
    screen.position.set(P.x, P.y, P.z + 0.01);
    screen.scale.set(PHONE.screenW * P.s, PHONE.screenH * P.s, 1);
    screenMat.uniforms.uU.value = P.u;
    screenMat.uniforms.uB.value = P.b;
    screenMat.uniforms.uAlpha.value = P.alpha;

    renderer.render(scene, camera);

    // Step buttons and captions follow the beat; progress fills follow time
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat?.(beat);
    }
    const B = BEATS[beat];
    onProgress?.(beat, clamp01((time - B.start) / (B.end - B.start)));
  };

  // ── Loop: runs only while playing, on screen and with the tab visible ─────
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time = (time + dt) % LOOP;
    render();
    schedule();
  };

  const schedule = () => {
    const run = playing && onScreen && !document.hidden;
    if (run && !raf) raf = requestAnimationFrame(tick);
    if (!run) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0; // resume without a jump
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(root);

  const onVisibility = () => schedule();
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);

  // Redraw canvas text if a web font arrives late
  const onFonts = () => {
    buildTextures();
    render();
  };
  document.fonts?.addEventListener("loadingdone", onFonts);

  measure();
  render();
  schedule();

  // ── Controls ──────────────────────────────────────────────────────────────
  return {
    play: () => {
      playing = true;
      schedule();
    },
    pause: () => {
      playing = false;
      schedule();
    },
    isPlaying: () => playing,
    // Step buttons: just after the camera arrives, or the still frame
    jumpTo: (i) => {
      const b = BEATS[Math.max(0, Math.min(BEATS.length - 1, i))];
      time = reducedMotion ? b.still : b.jump;
      render();
    },
    // Exact time, for previews and visual checks
    seek: (t) => {
      time = ((t % LOOP) + LOOP) % LOOP;
      render();
    },
    dispose: () => {
      playing = false;
      schedule();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener("loadingdone", onFonts);
      textures.forEach((t) => t.dispose());
      disposables.forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}
