// app/services/microsoft-office-365/(heroScene)/createMicrosoft365Scene.js
// three.js scene, loop and controls for the Microsoft 365 iceberg hero. Loaded
// lazily by Microsoft365HeroScene.jsx once the page is idle, and never on
// phones. Each frame is drawn from storyAt(time), so the only state kept here
// is the clock.

// Only the three.js classes this scene uses
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ColorManagement,
  CustomBlending,
  DoubleSide,
  Group,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  NoColorSpace,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";

// Story, timing and camera: pure functions of time
import { BEATS, FOV, ITEMS, LOOP, beatAt, clamp01, hash, storyAt } from "./microsoft365Timeline";
// Iceberg, loose ice and fracture lines
import { FLOES, buildBerg, buildFloe, buildFractures, frontFinder } from "./microsoft365Ice";
// The nine 3D symbols
import { createGlyphBuilder } from "./microsoft365Glyphs";
// GLSL for every material
import * as SH from "./microsoft365Shaders";

const STACKED_BELOW = 1025; // matches the belowDesktop mixin
const FEATHER = 44; // px, soft edge of the area the 3D may draw in
const TEXT_SCALE = 260; // label texture pixels per world unit
const NAME_SIZE = 0.235; // label text heights in world units
const SUB_SIZE = 0.146;
const MOTES = 320;

// ── Helpers ─────────────────────────────────────────────────────────────────

// Reads the --mo-* colours set in microsoft365Hero.module.scss as 0–1 RGB
const readPalette = (root) => {
  const style = getComputedStyle(root);
  const ctx = document.createElement("canvas").getContext("2d");
  const read = (name) => {
    ctx.fillStyle = style.getPropertyValue(name).trim();
    const n = parseInt(ctx.fillStyle.slice(1), 16);
    return new Vector3((n >> 16) & 255, (n >> 8) & 255, n & 255).divideScalar(255);
  };
  return {
    bg: read("--mo-bg"),
    mid: read("--mo-mid"),
    accent: read("--mo-accent"),
    accentDark: read("--mo-accent-dark"),
    glow: read("--mo-glow"),
    white: read("--mo-white"),
  };
};

const css = (c, alpha = 1) => `rgba(${c.toArray().map((v) => Math.round(v * 255)).join(",")},${alpha})`;

// The site font with a fallback chain. Read from a paragraph, because
// global.css sets the font on text elements rather than on the section. Waits
// for it to load, 1.5 s at most.
const loadFont = async (root) => {
  const family = getComputedStyle(root.querySelector("p")).fontFamily;
  const wait = ["700", "400"].map((weight) => document.fonts.load(`${weight} 40px ${family}`));
  await Promise.race([Promise.all(wait).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  return `${family}, system-ui, "Segoe UI", Arial, sans-serif`;
};

// One line of text on its own canvas, with a soft shadow so it reads on ice
const drawText = (text, size, weight, font, colour, shadow) => {
  const px = size * TEXT_SCALE;
  const pad = px * 0.6;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = `${weight} ${px}px ${font}`;
  canvas.width = Math.ceil(ctx.measureText(text).width + pad * 2);
  canvas.height = Math.ceil(px * 1.2 + pad * 2);
  ctx.font = `${weight} ${px}px ${font}`; // resizing a canvas resets its state
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  ctx.shadowColor = shadow;
  ctx.shadowBlur = px * 0.45;
  // Drawn twice to build up the shadow
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  return canvas;
};

// ── Scene ───────────────────────────────────────────────────────────────────
export async function createMicrosoft365Scene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Token colours go to the screen untouched
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const pal = readPalette(root);
  let font = await loadFont(root);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 80);

  // Everything that needs freeing when the visitor leaves the page
  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  // Uniform objects shared by reference, so one write updates every material
  const colours = {
    uBg: { value: pal.bg },
    uMid: { value: pal.mid },
    uAccent: { value: pal.accent },
    uAccentDark: { value: pal.accentDark },
    uGlow: { value: pal.glow },
    uWhite: { value: pal.white },
  };
  const shared = {
    ...colours,
    uBand: { value: new Vector4() },
    uFeather: { value: FEATHER },
    uPhase: { value: 0 },
  };
  const itemLights = ITEMS.map(() => new Vector4());
  const light = new Vector4();

  const material = (vertexShader, fragmentShader, uniforms = {}, options = {}) =>
    track(
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...shared, ...uniforms },
        transparent: true,
        // Colours are already multiplied by alpha in the shaders
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        ...options,
      }),
    );
  const overlay = { depthWrite: false };

  // Draw order: backdrop, ice, fractures, glyphs, motes, lamp, labels
  const add = (object, order, parent = scene) => {
    object.renderOrder = order;
    object.frustumCulled = false;
    parent.add(object);
    return object;
  };

  // ── Backdrop ──
  const screen = track(new BufferGeometry());
  screen.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const backdrop = {
    uUnproject: { value: new Matrix4() },
    uEye: { value: camera.position },
    uBackdropBand: { value: 0 },
  };
  add(new Mesh(screen, material(SH.backdropVert, SH.backdropFrag, backdrop, { ...overlay, depthTest: false })), 0);

  // ── Ice ──
  const ice = material(SH.iceVert, SH.iceFrag(ITEMS.length), {
    uItems: { value: itemLights },
    uLight: { value: light },
  });
  const berg = add(new Mesh(track(buildBerg()), ice), 1);
  berg.updateMatrixWorld();
  const floes = FLOES.map(([x, z, size], i) => {
    const floe = add(new Mesh(track(buildFloe(i)), ice), 1);
    floe.position.set(x, 0, z);
    floe.scale.setScalar(size);
    return floe;
  });

  // ── Fractures ──
  const frontAt = frontFinder(berg);
  const crack = { uTime: { value: 0 }, uEbb: { value: 0 }, uFlow: { value: 0 } };
  add(new Mesh(track(buildFractures(frontAt)), material(SH.crackVert, SH.crackFrag, crack, { ...overlay, side: DoubleSide })), 2);

  // ── Tools: a 3D symbol and its label, set against the face of the ice ──
  const buildGlyph = createGlyphBuilder(track);
  const labelPlane = track(new PlaneGeometry(1, 1));
  const solidColour = { white: pal.white, glow: pal.glow, deep: pal.accent };
  const frozen = pal.accentDark.clone().lerp(pal.accent, 0.35);

  const tools = ITEMS.map((item) => {
    const group = new Group();
    // Far enough forward that no corner of the symbol or label is buried
    const z = Math.max(
      ...[-0.42, 0, 0.42].flatMap((dx) => [0.32, 0, -0.32, -0.6].map((dy) => frontAt(item.x + dx, item.y + dy))),
    );
    group.position.set(item.x, item.y, z + 0.05);
    scene.add(group);

    const uLit = { value: 0 };
    const kinds = Object.fromEntries(
      Object.entries(solidColour).map(([kind, colour]) => [
        kind,
        material(SH.solidVert, SH.solidFrag, { uColour: { value: colour }, uFrozen: { value: frozen }, uLit }),
      ]),
    );
    const symbol = new Group();
    group.add(symbol);
    const move = buildGlyph(item.key, symbol, (kind) => kinds[kind]);
    symbol.children.forEach((mesh) => {
      mesh.renderOrder = 3;
    });

    const label = (y) => {
      const mat = material(
        SH.labelVert,
        SH.labelFrag,
        { tMap: { value: null }, uAlpha: { value: 0 } },
        { ...overlay, depthTest: false },
      );
      const mesh = add(new Mesh(labelPlane, mat), 6, group);
      mesh.position.set(0, y, 0.1);
      return mesh;
    };
    return { item, group, symbol, uLit, move, name: label(-0.5), sub: item.sub ? label(-0.71) : null };
  });

  // ── Motes ──
  const moteGeometry = track(new BufferGeometry());
  const spots = [];
  const seeds = [];
  for (let i = 0; i < MOTES; i++) {
    spots.push((hash(i) - 0.5) * 17, -7.5 * hash(i + 500), (hash(i + 900) - 0.55) * 9);
    seeds.push(1 + Math.floor(hash(i + 1300) * 3), 0.018 + 0.04 * hash(i + 1700) ** 3, hash(i + 2100) * 6.28);
  }
  moteGeometry.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3));
  moteGeometry.setAttribute("aSeed", new BufferAttribute(new Float32Array(seeds), 3));
  const mote = { uLap: { value: 0 }, uScale: { value: 1 } };
  add(new Points(moteGeometry, material(SH.moteVert, SH.moteFrag, mote, overlay)), 4);

  // ── The sinking light ──
  const lampAlpha = { value: 0 };
  const lamp = add(
    new Mesh(labelPlane, material(SH.labelVert, SH.lampFrag, { uAlpha: lampAlpha }, { ...overlay, depthTest: false })),
    5,
  );
  lamp.scale.setScalar(1.5);

  // ── Label textures, redrawn if the site font arrives late ──
  let textures = [];
  const drawLabels = () => {
    textures.forEach((texture) => texture.dispose());
    textures = [];
    const put = (mesh, ...args) => {
      const image = drawText(...args);
      const texture = new CanvasTexture(image);
      texture.colorSpace = NoColorSpace;
      texture.premultiplyAlpha = true;
      texture.anisotropy = 4;
      textures.push(texture);
      mesh.material.uniforms.tMap.value = texture;
      mesh.scale.set(image.width / TEXT_SCALE, image.height / TEXT_SCALE, 1);
    };
    const shadow = css(pal.bg, 0.95);
    tools.forEach(({ item, name, sub }) => {
      put(name, item.name, NAME_SIZE, 700, font, css(pal.white), shadow);
      if (sub) put(sub, item.sub, SUB_SIZE, 400, font, css(pal.white, 0.92), shadow);
    });
  };

  // ── Layout: CSS sizes the stage, the camera frames whatever it is given ──
  const size = { aspect: 1, height: 600 };
  const measure = () => {
    const outer = root.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const W = Math.max(1, outer.width);
    const H = Math.max(1, outer.height);
    const w = Math.max(1, box.width);
    const h = Math.max(1, box.height);
    const x = box.left - outer.left;
    const y = box.top - outer.top;
    const stacked = window.innerWidth < STACKED_BELOW;
    const dpr = Math.min(window.devicePixelRatio || 1, stacked ? 1.5 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = w / h;
    camera.setViewOffset(w, h, -x, -y, W, H);
    size.aspect = w / h;
    size.height = h;

    shared.uFeather.value = FEATHER * dpr;
    backdrop.uBackdropBand.value = stacked ? 1 : 0;
    const edge = FEATHER * dpr;
    if (stacked) {
      shared.uBand.value.set(-edge, (H - y - h) * dpr, W * dpr + edge, (H - y) * dpr);
    } else {
      // Fades out under the fixed site header
      const header = parseFloat(getComputedStyle(root).getPropertyValue("--mo-header"));
      shared.uBand.value.set(-edge, -edge, W * dpr + edge, (H - header) * dpr);
    }
    // Turns a mote's world size into pixels at the current stage height
    mote.uScale.value = (h * dpr) / Math.tan((FOV * Math.PI) / 360);
  };

  // ── One frame ──
  const apply = (s) => {
    const turn = (s.t / LOOP) * Math.PI * 2;
    camera.position.set(...s.cam.pos);
    camera.lookAt(...s.cam.target);
    camera.updateMatrixWorld();
    backdrop.uUnproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);

    shared.uPhase.value = turn;
    mote.uLap.value = s.t / LOOP;
    crack.uTime.value = s.t;
    crack.uEbb.value = s.ebb;
    crack.uFlow.value = s.flow;

    floes.forEach((floe, i) => {
      const [, , , bobs] = FLOES[i];
      floe.position.y = 0.05 * Math.sin(turn * bobs + i);
      floe.rotation.set(0.07 * Math.sin(turn * bobs + i * 2), i * 1.3, 0.09 * Math.cos(turn * bobs + i));
    });

    tools.forEach(({ group, symbol, uLit, move, name, sub }, i) => {
      const { lit, work, label } = s.items[i];
      uLit.value = lit;
      move?.(work, turn);
      // Each symbol steps forward out of the ice a little as it switches on
      symbol.position.z = 0.1 * lit;
      symbol.rotation.y = 0.16 * Math.sin(turn * 3 + i * 1.1);
      itemLights[i].set(group.position.x, group.position.y, group.position.z, lit);
      name.material.uniforms.uAlpha.value = label;
      if (sub) sub.material.uniforms.uAlpha.value = label * s.items[i].near;
    });

    lampAlpha.value = s.light.alpha;
    lamp.position.set(0, s.light.y, frontAt(0, s.light.y) + 0.12);
    lamp.quaternion.copy(camera.quaternion);
    light.set(lamp.position.x, lamp.position.y, lamp.position.z, s.light.alpha);
  };

  // ── Clock ──
  let time = reducedMotion ? BEATS[0].still : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let lastBeat = -1;

  const render = () => {
    apply(storyAt(time, size));
    renderer.render(scene, camera);
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat(beat);
    }
    const { start, end } = BEATS[beat];
    onProgress(beat, clamp01(((time % LOOP) - start) / (end - start)));
  };

  const frame = (now) => {
    raf = 0;
    // Capped, so coming back to the tab never skips part of the story
    time = (time + (last ? Math.min(0.05, (now - last) / 1000) : 0)) % LOOP;
    last = now;
    render();
    schedule();
  };
  const schedule = () => {
    if (!raf && playing && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  // Sleeps while off screen or in a hidden tab
  const inView = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  });
  inView.observe(root);
  const onVisibility = () => (document.hidden ? stop() : schedule());
  document.addEventListener("visibilitychange", onVisibility);

  const resizer = new ResizeObserver(() => {
    measure();
    render();
  });
  resizer.observe(root);
  resizer.observe(stage);

  const onFonts = async () => {
    font = await loadFont(root);
    drawLabels();
    render();
  };
  document.fonts.addEventListener("loadingdone", onFonts);

  const seek = (t) => {
    time = t;
    last = 0;
    render();
  };

  drawLabels();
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
    jumpTo: (beat) => seek(reducedMotion ? BEATS[beat].still : BEATS[beat].jump),
    seek,
    dispose() {
      playing = false;
      stop();
      inView.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts.removeEventListener("loadingdone", onFonts);
      textures.forEach((texture) => texture.dispose());
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
