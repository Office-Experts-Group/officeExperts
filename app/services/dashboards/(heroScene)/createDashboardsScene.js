// app/services/dashboards/(heroScene)/createDashboardsScene.js
// three.js scene, loop and controls for the dashboards hero. Loaded lazily by
// DashboardsHeroScene.jsx once the page is idle, and never on phones. All the
// blocks are one InstancedMesh, and the words are HTML labels pinned to points
// in the scene, so they stay sharp and readable at every width.

// Only the three.js classes this scene uses
import {
  AmbientLight,
  BoxGeometry,
  Color,
  ColorManagement,
  DirectionalLight,
  InstancedMesh,
  LinearSRGBColorSpace,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

// Story, timing and layout: pure functions of time
import {
  BEATS, BLOCKS, COLUMNS, COLUMN_Z, CUBE, LOOP, PROBLEM, RING, SOURCES, SOURCE_Z, TREND,
  beatAt, blockAt, columnX, lerp, storyAt,
} from "./dashboardsTimeline";

const FOV = 24; // long lens, so the blocks keep their shape
const ELEVATION = 0.7; // radians above the table
// The box the camera always fits: [min, max] on each axis
const BOUNDS = [[-4.5, 4.5], [0, 2.9], [-2.9, 4.3]];

// Reads the --db-* colours set in dashboardsHero.module.scss
const readPalette = (root) => {
  const style = getComputedStyle(root);
  const names = ["soft", "white", "accent", "muted", "error", "plate"];
  return Object.fromEntries(
    names.map((name) => [name, new Color(style.getPropertyValue(`--db-${name}`).trim())]),
  );
};

export function createDashboardsScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  // Token colours go to the screen untouched
  ColorManagement.enabled = false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const pal = readPalette(root);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 120);

  // ── Lights ──
  scene.add(new AmbientLight(0xffffff, 1.9));
  const sun = new DirectionalLight(0xffffff, 1.7);
  sun.position.set(-5, 11, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(sun);

  // Everything that needs freeing when the visitor leaves the page
  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  // ── Table: a plate under each zone, and a floor that only catches shadows ──
  const flat = track(new PlaneGeometry(1, 1));
  const lay = (x, z, w, d, material, y) => {
    const mesh = new Mesh(flat, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.scale.set(w, d, 1);
    scene.add(mesh);
    return mesh;
  };
  const plate = () =>
    track(new MeshLambertMaterial({ color: pal.plate, transparent: true, opacity: 0.55, depthWrite: false }));
  const board = [
    lay(0, COLUMN_Z, 10, 1.3, plate(), -0.16),
    lay(RING.x, RING.z, 3.3, 3.2, plate(), -0.16),
    lay(TREND.x + 1.8, TREND.z, 4.6, 1.3, plate(), -0.16),
  ];
  SOURCES.forEach((source) => lay(source.x, SOURCE_Z, 1.7, 1.7, plate(), -0.16));
  const floor = lay(0, 0.4, 16, 13, track(new ShadowMaterial({ opacity: 0.35 })), -0.17);
  floor.receiveShadow = true;

  // ── Blocks: one draw call for the lot ──
  const geometry = track(new BoxGeometry(CUBE, CUBE, CUBE));
  const material = track(new MeshLambertMaterial());
  const mesh = new InstancedMesh(geometry, material, BLOCKS.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);

  const dummy = new Object3D();
  const colour = new Color();
  const drawBlocks = (t, s) => {
    BLOCKS.forEach((block, i) => {
      const at = blockAt(block, t);
      dummy.position.set(at.x, at.y + CUBE / 2, at.z);
      dummy.scale.setScalar(Math.max(0.0001, at.size));
      // Tumbles once on the way over
      dummy.rotation.set(0, at.p * Math.PI * 2, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Wears its source's colour until it lands on the dashboard
      const from = block.extra ? block.tone : SOURCES[block.source].tone;
      colour.copy(pal[from]).lerp(pal[block.tone], at.p);
      const troubled = block.kind === "column" && block.column === PROBLEM;
      if (troubled) colour.lerp(pal.error, s.problem);
      // Everything else steps back while the question is answered
      else colour.lerp(pal.plate, s.focus * 0.65 * at.p);
      mesh.setColorAt(i, colour);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  };

  // ── Camera: CSS sizes the stage, the camera frames whatever it is given ──
  const view = stage.querySelector("[data-view]");
  let aspect = 1;
  let box = { x: 0, y: 0, w: 1, h: 1 }; // the view box inside the stage
  const measure = () => {
    const outer = root.getBoundingClientRect();
    const inner = view.getBoundingClientRect();
    const staged = stage.getBoundingClientRect();
    const W = Math.max(1, outer.width);
    const H = Math.max(1, outer.height);
    const w = Math.max(1, inner.width);
    const h = Math.max(1, inner.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 1025 ? 1.5 : 2));
    renderer.setSize(W, H, false);
    box = { x: inner.left - staged.left, y: inner.top - staged.top, w, h };
    aspect = w / h;
    camera.aspect = aspect;
    camera.setViewOffset(w, h, -(inner.left - outer.left), -(inner.top - outer.top), W, H);
  };

  const corners = BOUNDS[0].flatMap((x) =>
    BOUNDS[1].flatMap((y) => BOUNDS[2].map((z) => new Vector3(x, y, z))),
  );
  const centre = new Vector3(...BOUNDS.map(([a, b]) => (a + b) / 2));
  const forward = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const offset = new Vector3();

  const aim = (t, focus) => {
    // A slow swing that returns to where it began
    const swing = -0.2 + 0.13 * Math.sin((t / LOOP) * Math.PI * 2);
    forward.set(
      -Math.sin(swing) * Math.cos(ELEVATION),
      -Math.sin(ELEVATION),
      -Math.cos(swing) * Math.cos(ELEVATION),
    );
    right.crossVectors(forward, camera.up).normalize();
    up.crossVectors(right, forward);
    // Nearest distance that keeps every corner of the box inside the view
    const tan = Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max(
      ...corners.map((corner) => {
        offset.subVectors(corner, centre);
        return Math.max(
          Math.abs(offset.dot(right)) / (tan * aspect),
          Math.abs(offset.dot(up)) / tan,
        ) - offset.dot(forward);
      }),
    );
    offset.set(columnX(PROBLEM), 1, COLUMN_Z).sub(centre).multiplyScalar(0.3 * focus).add(centre);
    camera.position.copy(offset).addScaledVector(forward, -distance * lerp(1, 0.9, focus));
    camera.lookAt(offset);
    camera.updateMatrixWorld();
  };

  // ── Labels: HTML pinned to points in the scene ──
  const label = (name) => stage.querySelector(`[data-label="${name}"]`);
  const anchors = [
    ...SOURCES.map((source, i) => ({ el: label(`source-${i}`), at: [source.x, 0, SOURCE_Z + 1], show: (s) => s.sources[i] * (1 - s.focus) * (1 - s.platforms) })),
    ...COLUMNS.map((column, i) => ({ el: label(`column-${i}`), at: [columnX(i), 0, COLUMN_Z + 0.85], show: (s) => s.board })),
    { el: label("ring"), at: [RING.x, 0, RING.z], show: (s) => s.board * (1 - s.focus) },
    { el: label("trend"), at: [TREND.x + 1.8, 0, TREND.z + 0.95], show: (s) => s.board * (1 - s.focus) },
    { el: label("alert"), at: [columnX(PROBLEM), 3.9, COLUMN_Z], show: (s) => s.alert },
  ];
  // Fixed places around the view box: only their opacity changes
  const panels = ["intro", "question", "answer", "platforms"].map((name) => ({ name, el: label(name) }));
  const kpis = [...stage.querySelectorAll("[data-kpi]")];

  const point = new Vector3();
  const fade = (el, value) => {
    el.style.opacity = value.toFixed(3);
  };
  const drawLabels = (s) => {
    anchors.forEach(({ el, at, show }) => {
      point.set(...at).project(camera);
      // project() already includes the view offset, so this is canvas space
      const x = ((point.x + 1) / 2) * canvas.clientWidth + canvas.offsetLeft - stage.offsetLeft;
      const y = ((1 - point.y) / 2) * canvas.clientHeight + canvas.offsetTop - stage.offsetTop;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      fade(el, show(s));
    });
    panels.forEach(({ name, el }) => fade(el, s[name]));
    kpis.forEach((el, i) => {
      fade(el, s.kpis[i]);
      el.dataset.fresh = s.fresh ? "true" : "false";
    });
    label("column-2").dataset.problem = s.problem > 0.5 ? "true" : "false";
    board.forEach((m) => (m.material.opacity = 0.2 + 0.4 * s.board));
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
    aim(time, s.focus);
    drawBlocks(time, s);
    drawLabels(s);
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
      mesh.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
