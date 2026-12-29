// app/services/online-solutions/(heroScene)/createOnlineSolutionsScene.js
// three.js scene, loop and controls for the online solutions hero. Loaded
// lazily by OnlineSolutionsHeroScene.jsx once the page is idle, and never on
// phones.

// Only the three.js classes this scene uses
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ColorManagement,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

// Story, timing and camera: pure functions of time
import { BEATS, LOOP, beatAt, storyAt } from "./onlineSolutionsTimeline";
// Canvas drawings of the screens
import { DP, PANELS, drawPanel } from "./onlineSolutionsTextures";
// Blueprint-to-build and pulse shaders
import { PANEL_FRAGMENT, PANEL_VERTEX, PULSE_FRAGMENT, PULSE_VERTEX } from "./onlineSolutionsShaders";

const FOV = 28;
const PULSES_PER_PATH = 4;
// Pulses run along: payment to page, page to code, code to database and code
// to each of the three confirmations
const PATH_COUNT = 6;
// Reads the --os-* colours set in onlineSolutionsHero.module.scss
const readPalette = (root) => {
  const style = getComputedStyle(root);
  const names = ["white", "soft", "accent", "accentDark", "ink", "body", "muted", "panel", "surface", "dim", "success", "wire", "wireInk"];
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--os-${name}`).trim()]));
};

export async function createOnlineSolutionsScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Read from a paragraph: the section itself can compute to a serif
  const font = `${getComputedStyle(root.querySelector("p")).fontFamily}, sans-serif`;
  // Never hold the scene up for more than 1.5 s waiting for fonts
  await Promise.race([
    Promise.all([400, 700].map((w) => document.fonts.load(`${w} 20px ${font}`))).catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]);

  // Token colours go to the screen untouched
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const pal = readPalette(root);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 80);

  // Everything that needs freeing when the visitor leaves the page
  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  const texture = (name, wire) => {
    const map = track(new CanvasTexture(drawPanel(name, { wire, pal, font, scale: 2 })));
    map.premultiplyAlpha = true;
    map.minFilter = LinearFilter;
    map.generateMipmaps = false;
    map.anisotropy = 4;
    return map;
  };

  // One screen: its blueprint, its finished face and (optionally) a second face
  const panel = (name, next, order) => {
    const [w, h] = PANELS[name];
    const fill = texture(name, false);
    const material = track(
      new ShaderMaterial({
        vertexShader: PANEL_VERTEX,
        fragmentShader: PANEL_FRAGMENT,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
        uniforms: {
          uWire: { value: texture(name, true) },
          uFill: { value: fill },
          uNext: { value: next ? texture(next, false) : fill },
          uLines: { value: 1 },
          uBuild: { value: 1 },
          uSwap: { value: 0 },
          uAlpha: { value: 1 },
          uEdge: { value: new Color(pal.soft) },
        },
      }),
    );
    const mesh = new Mesh(track(new PlaneGeometry(w / DP, h / DP)), material);
    mesh.renderOrder = order;
    scene.add(mesh);
    return { mesh, u: material.uniforms };
  };

  const database = panel("database", null, 1);
  const api = panel("api", null, 2);
  const page = panel("website", "portal", 3);
  const chips = ["receipt", "accounts", "crm"].map((name, i) => panel(name, null, 5 + i));
  const pay = panel("payForm", "paid", 8);
  const phone = panel("phone", null, 9);

  // ── Data pulses ──
  const pulseGeometry = track(new BufferGeometry());
  pulseGeometry.setAttribute("position", new BufferAttribute(new Float32Array(PATH_COUNT * PULSES_PER_PATH * 3), 3));
  const pulseMaterial = track(
    new ShaderMaterial({
      vertexShader: PULSE_VERTEX,
      fragmentShader: PULSE_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      uniforms: { uColour: { value: new Color(pal.soft) }, uAlpha: { value: 0 }, uSize: { value: 100 } },
    }),
  );
  const pulses = new Points(pulseGeometry, pulseMaterial);
  pulses.renderOrder = 4;
  pulses.frustumCulled = false;
  scene.add(pulses);
  // Paths follow the panels, wherever the current beat has put them
  const drawPulses = (t, amount) => {
    const at = pulseGeometry.attributes.position;
    const paths = [
      [pay, page],
      [page, api],
      [api, database],
      ...chips.map((chip) => [api, chip]),
    ];
    paths.forEach(([start, end], p) => {
      const from = start.mesh.position;
      const to = end.mesh.position;
      for (let i = 0; i < PULSES_PER_PATH; i += 1) {
        const q = (t * 0.55 + i / PULSES_PER_PATH) % 1;
        at.setXYZ(
          p * PULSES_PER_PATH + i,
          from.x + (to.x - from.x) * q,
          from.y + (to.y - from.y) * q + Math.sin(q * Math.PI) * 0.35,
          from.z + (to.z - from.z) * q + 0.1,
        );
      }
    });
    at.needsUpdate = true;
    pulseMaterial.uniforms.uAlpha.value = amount;
  };

  const place = (s) => {
    const { explode: x, drift } = s;
    // Layers sit on top of each other until they open out: the page steps back
    // to the top left, the database to the top right, and the code comes forward
    page.mesh.position.set(-2.2 * x, 1.35 * x, -0.6 * x);
    page.mesh.scale.setScalar(1 - 0.45 * x);
    api.mesh.position.set(1.3 * x, -0.55 * x, 1.1 * x - 0.01);
    api.mesh.scale.setScalar(1 - 0.04 * x);
    database.mesh.position.set(2 * x, 1.75 * x, -1.2 * x - 0.02);
    database.mesh.scale.setScalar(1 - 0.4 * x);
    // Panels don't write depth, so the one in front has to be drawn last
    page.mesh.renderOrder = x > 0.3 ? 2 : 3;
    api.mesh.renderOrder = x > 0.3 ? 3 : 2;
    page.u.uLines.value = s.lines;
    page.u.uBuild.value = s.build;
    page.u.uSwap.value = s.portal;
    [api, database].forEach((layer) => {
      layer.u.uAlpha.value = Math.min(1, x * 2.5);
      layer.u.uBuild.value = x;
      layer.mesh.visible = x > 0.001;
    });

    // Payment card slides up in front of the portal
    pay.mesh.visible = s.pay > 0.001;
    pay.mesh.position.set(2.35, -0.75 - (1 - s.pay) * 0.8, 1.2 + drift * 0.05);
    pay.mesh.scale.setScalar(1 - 0.04 * s.press);
    pay.u.uAlpha.value = s.pay;
    pay.u.uSwap.value = s.paid;

    // Confirmations stack up in the lower left, clear of the card and the code
    chips.forEach((chip, i) => {
      const show = s.chips[i];
      chip.mesh.visible = show > 0.001;
      chip.mesh.position.set(-1.6 - 1.55 * x, -0.45 - i * 0.7, 1 + 0.4 * x + (1 - show) * 0.6);
      chip.u.uAlpha.value = show;
    });

    phone.mesh.visible = s.phone > 0.001;
    phone.mesh.position.set(3.1 + (1 - s.phone) * 1.2, -0.75 + drift * 0.08, 1.3);
    phone.mesh.rotation.y = -0.22;
    phone.u.uAlpha.value = s.phone;
  };

  // ── Camera: CSS sizes the stage, the camera frames whatever it is given ──
  let aspect = 1;
  const measure = () => {
    const outer = root.getBoundingClientRect();
    const inner = stage.getBoundingClientRect();
    const W = Math.max(1, outer.width);
    const H = Math.max(1, outer.height);
    const w = Math.max(1, inner.width);
    const h = Math.max(1, inner.height);
    const ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 1025 ? 1.5 : 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    pulseMaterial.uniforms.uSize.value = h * ratio * 0.22;
    aspect = w / h;
    camera.aspect = aspect;
    camera.setViewOffset(w, h, -(inner.left - outer.left), -(inner.top - outer.top), W, H);
  };

  const target = new Vector3();
  const aim = ({ yaw, pitch, x, y, z, w, h }, drift) => {
    const tan = Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max(h / 2 / tan, w / 2 / (tan * aspect));
    const turn = yaw + drift * 0.03;
    target.set(x, y, z);
    camera.position.set(
      x + Math.sin(turn) * Math.cos(pitch) * distance,
      y + Math.sin(pitch) * distance,
      z + Math.cos(turn) * Math.cos(pitch) * distance,
    );
    camera.lookAt(target);
  };

  // ── Clock ──
  let time = reducedMotion ? BEATS[0].still : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let lastBeat = -1;

  const render = () => {
    const s = storyAt(time);
    place(s);
    drawPulses(time, s.flow);
    aim(s.camera, s.drift);
    renderer.render(scene, camera);
    const beat = beatAt(time);
    if (beat !== lastBeat) {
      lastBeat = beat;
      onBeat(beat);
    }
    const { start, end } = BEATS[beat];
    onProgress(beat, (time - start) / (end - start));
  };

  const frame = (now) => {
    // Capped, so a stalled tab doesn't jump ahead
    time = (time + Math.min(0.05, (now - last) / 1000)) % LOOP;
    last = now;
    render();
    raf = requestAnimationFrame(frame);
  };

  // Runs only while playing, on screen and with the tab visible
  const sync = () => {
    cancelAnimationFrame(raf);
    if (playing && onScreen && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const resize = new ResizeObserver(() => {
    measure();
    render();
  });
  resize.observe(root);
  resize.observe(stage);
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  seen.observe(root);
  document.addEventListener("visibilitychange", sync);

  measure();
  render();
  sync();

  const seek = (t) => {
    time = t % LOOP;
    render();
  };

  return {
    play: () => {
      playing = true;
      sync();
    },
    pause: () => {
      playing = false;
      sync();
    },
    isPlaying: () => playing,
    jumpTo: (beat) => seek(playing ? BEATS[beat].jump : BEATS[beat].still),
    seek,
    dispose: () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      disposables.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
