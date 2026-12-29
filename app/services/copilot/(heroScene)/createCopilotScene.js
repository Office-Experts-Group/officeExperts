// app/services/copilot/(heroScene)/createCopilotScene.js
// three.js scene, loop and controls for the Copilot hero. Loaded lazily by
// CopilotHeroScene.jsx once the page is idle, and never on phones. Each frame is
// drawn from storyAt(time), so the only state kept here is the clock.

// Only the three.js classes this scene uses
import {
  CanvasTexture,
  ColorManagement,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from "three";

// Story, timing and layout: pure functions of time
import {
  BEATS, CARD, FOV, FRAME, LOOP, OPENING, PROMPT, REQUESTS, TABS,
  beatAt, clamp01, storyAt,
} from "./copilotTimeline";
// Canvas 2D surfaces
import { DP, SCALE, createPainter } from "./copilotTextures";
// The condensing particle cloud
import { createParticles, sample } from "./copilotParticles";

// Reads the --cp-* colours set in copilotHero.module.scss
const readPalette = (root) => {
  const style = getComputedStyle(root);
  const names = ["surface", "edge", "white", "soft", "muted", "faint", "accent", "success"];
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--cp-${name}`).trim()]));
};

// The site font with a fallback chain. Read from a paragraph, because
// global.css sets the font on text elements rather than on the section. Waits
// for it to load, 1.5 s at most.
const loadFont = async (root) => {
  const family = getComputedStyle(root.querySelector("p")).fontFamily;
  const wait = ["700", "400"].map((weight) => document.fonts.load(`${weight} 40px ${family}`));
  await Promise.race([Promise.all(wait).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  return `${family}, system-ui, "Segoe UI", Arial, sans-serif`;
};

// ── Scene ───────────────────────────────────────────────────────────────────
export async function createCopilotScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Token colours go to the screen untouched
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const pal = readPalette(root);
  let font = await loadFont(root);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 80);
  const plane = new PlaneGeometry(1, 1);
  const materials = [];
  const textures = new Set();

  // A textured plane. order sets what draws on top, so depth testing is off
  const card = (order) => {
    const material = new MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false });
    materials.push(material);
    const mesh = new Mesh(plane, material);
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  };
  const texture = (image) => {
    const map = new CanvasTexture(image);
    map.colorSpace = NoColorSpace;
    map.anisotropy = 4;
    textures.add(map);
    return map;
  };
  // Puts a texture on a plane and sizes the plane to match its canvas
  const show = (mesh, map) => {
    mesh.material.map = map;
    mesh.material.needsUpdate = true;
    mesh.scale.set(map.image.width / SCALE / DP, map.image.height / SCALE / DP, 1);
  };

  const halo = card(0);
  halo.position.set(0, CARD.y, -0.6);
  const panel = card(1);
  panel.position.y = CARD.y;
  const answer = card(4);
  answer.position.y = CARD.y;
  const bar = card(5);
  bar.position.y = PROMPT.y;
  const ripple = card(6);
  ripple.position.set(PROMPT.w / 2 - 0.47, PROMPT.y, 0);
  const tabs = REQUESTS.map(() => card(5));
  const particles = createParticles();
  scene.add(particles.points);

  // ── Textures, redrawn if the site font arrives late ──
  let painter;
  let answers = [];
  let shapes = [];
  let tabMaps = [];
  let shownBeat = -1;
  let shownChars = -1;
  let promptMap = null;
  const draw = () => {
    textures.forEach((map) => map.dispose());
    textures.clear();
    promptMap = null;
    painter = createPainter({ pal, font });
    const drawings = REQUESTS.map((_, i) => painter.answer(i));
    shapes = drawings.map(sample);
    answers = drawings.map(texture);
    tabMaps = REQUESTS.map(({ app }) => [texture(painter.tab(app, false)), texture(painter.tab(app, true))]);
    // Lay the pills out in one centred row
    const widths = tabMaps.map(([map]) => map.image.width / SCALE / DP);
    let x = -(widths.reduce((a, b) => a + b, 0) + TABS.gap * (widths.length - 1)) / 2;
    tabs.forEach((mesh, i) => {
      show(mesh, tabMaps[i][0]);
      mesh.position.set(x + widths[i] / 2, TABS.y, 0);
      x += widths[i] + TABS.gap;
    });
    show(panel, texture(painter.panel()));
    const light = texture(painter.glow());
    show(halo, light);
    halo.scale.set(9, 7, 1);
    show(ripple, light);
    shownBeat = -1;
  };

  // ── Layout: CSS sizes the stage, the camera frames whatever it is given ──
  let aspect = 1;
  let pixel = 1;
  const measure = () => {
    const outer = root.getBoundingClientRect();
    const boxed = stage.getBoundingClientRect();
    const W = Math.max(1, outer.width);
    const H = Math.max(1, outer.height);
    const w = Math.max(1, boxed.width);
    const h = Math.max(1, boxed.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 1025 ? 1.5 : 2));
    renderer.setSize(W, H, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.setViewOffset(w, h, -(boxed.left - outer.left), -(boxed.top - outer.top), W, H);
    // Turns a world size into device pixels for the point shader
    pixel = (h * renderer.getPixelRatio()) / (2 * Math.tan((FOV * Math.PI) / 360));
  };

  // ── One frame ──
  const apply = (s) => {
    const turn = (s.t / LOOP) * Math.PI * 2;
    const tan = Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max(FRAME.h / 2 / tan, FRAME.w / 2 / (tan * aspect));
    // The camera barely drifts: the particles do the moving
    camera.position.set(Math.sin(turn) * 0.5, Math.sin(turn * 2) * 0.2, distance);
    camera.lookAt(0, 0, 0);

    if (s.beat !== shownBeat) {
      shownBeat = s.beat;
      shownChars = -1;
      particles.setShape(shapes[s.beat]);
      show(answer, answers[s.beat]);
      tabs.forEach((mesh, i) => show(mesh, tabMaps[i][i === s.beat ? 1 : 0]));
    }

    const { prompt } = REQUESTS[s.beat];
    const chars = Math.round(s.typed * prompt.length);
    if (chars !== shownChars) {
      shownChars = chars;
      if (promptMap) {
        promptMap.dispose();
        textures.delete(promptMap);
      }
      promptMap = texture(painter.prompt(prompt, chars));
      show(bar, promptMap);
    }

    ripple.visible = s.sent > 0 && s.sent < 1;
    ripple.scale.setScalar(0.6 + 1.4 * s.sent);
    ripple.material.opacity = 1 - s.sent;
    halo.material.opacity = 0.18 + 0.22 * s.panel;
    panel.material.opacity = s.panel;
    answer.material.opacity = s.content;
    particles.update(s, pixel);
  };

  // ── Clock ──
  let time = reducedMotion ? BEATS[0].still : OPENING;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let lastBeat = -1;

  const render = () => {
    apply(storyAt(time));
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
    draw();
    render();
  };
  document.fonts.addEventListener("loadingdone", onFonts);

  const seek = (t) => {
    time = t;
    last = 0;
    render();
  };

  draw();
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
      textures.forEach((map) => map.dispose());
      materials.forEach((item) => item.dispose());
      particles.dispose();
      plane.dispose();
      renderer.dispose();
    },
  };
}
