// /utils/pphScene/createPphScene.js
// Builds and runs the three.js scene for the Power Platform hub hero.
//
// - CSS owns the layout: the scene measures the `.stage` element and fits the camera
//   to it (camera.setViewOffset), while the canvas covers the whole hero so the grid
//   and glow run edge to edge. Close-ups are clipped to the stage band (setScissor).
// - Every element is computed from story time t (pphTimeline.js), so pausing, seeking
//   to an act, looping and reduced-motion stills are all free.
// - Flat layers: depth testing is off and draw order comes from renderOrder; z offsets
//   still give parallax. Colour management is off so colours match the canvases.
// - The loop only runs while the hero is on screen and the tab is visible.
//
// Usage (from PphHeroScene.jsx):
//   const scene = await createPphScene({ canvas, stage, root, palette, font, onTick });
//   scene.play(); scene.pause(); scene.seek(t); scene.dispose();

import {
  CatmullRomCurve3,
  ColorManagement,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  CanvasTexture,
  BufferGeometry,
  Float32BufferAttribute,
  Color,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";

import * as SH from "./pphShaders";
import * as TX from "./pphTextures";
import {
  ACTS,
  CAMERA,
  CHAOS,
  CHAOS_MARGIN,
  CHAOS_SCALE,
  CHIP_COUNT,
  CHIP_SIZE,
  LOOP,
  POPOUTS,
  SIZE,
  TILES,
  clamp01,
  flowUi,
  hash,
  inOut,
  layoutAt,
  layoutK,
  lerp,
  phoneUi,
  popUi,
  popoutAt,
  portalUi,
  reportUi,
  shotBox,
  span,
  stepY,
  storyAt,
  tableUi,
  tileDock,
  tileGridAt,
} from "./pphTimeline";

const FOV = 26; // long-lens feel
const DPU = 100; // design px per world unit

// Draw order (depth testing is off)
const ORDER = {
  grid: 0,
  river: 1,
  shadow: 2,
  station: 10,
  packet: 18,
  popout: 20,
  tile: 30,
  chaos: 40,
  chips: 45,
};

export async function createPphScene({
  canvas,
  stage,
  root,
  palette: P,
  font,
  onTick,
  compact = false,
}) {
  ColorManagement.enabled = false;

  // ── Font: wait for the site font so canvas text never falls back to a serif ──
  // The computed font-family can end in a generic family (`serif`) or a next/font
  // "Fallback" face (metric-matched to a serif font such as Times New Roman). Either
  // wins in a canvas if the real face is not ready, so keep only the real families
  // and put our own sans-serif chain after them.
  const GENERIC =
    /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+)$/i;
  const families = font
    .split(",")
    .map((f) => f.trim())
    .filter(
      (f) => f && !GENERIC.test(f.replace(/["']/g, "")) && !/fallback/i.test(f),
    );
  const F = [
    ...families,
    '"Segoe UI"',
    '"Helvetica Neue"',
    "Arial",
    "sans-serif",
  ].join(", ");
  // Wait for each weight the textures use (a missing weight just falls through)
  await Promise.allSettled(
    families.flatMap((f) => [
      document.fonts.load(`700 18px ${f}`),
      document.fonts.load(`400 16px ${f}`),
    ]),
  );

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(new Color(P.bg), 1);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const scale = compact ? 1.5 : 2; // texture px per design px

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  const screenCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bgScene = new Scene();
  const gridScene = new Scene();
  const scene = new Scene();

  // Shared by every material: the stage band and its soft edge, in device px
  const CLIP = {
    uClip: { value: new Vector4(-1e5, -1e5, 1e5, 1e5) },
    uFeather: { value: 48 },
  };

  const disposables = [];
  const keep = (x) => (disposables.push(x), x);
  const rgb = (hex) => new Color(hex);

  // ── Surfaces: a canvas, its texture and a card mesh ──────────────────────────

  const makeTexture = (canvasEl) => {
    const tex = keep(new CanvasTexture(canvasEl));
    tex.colorSpace = NoColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = maxAniso;
    return tex;
  };

  const cardMaterial = (map) =>
    keep(
      new ShaderMaterial({
        ...SH.card,
        uniforms: {
          map: { value: map },
          uOpacity: { value: 0 },
          uGrey: { value: 0 },
          uSweep: { value: -1 },
          uFlash: { value: 0 },
          ...CLIP,
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );

  // Shared soft contact shadow
  const shadowCanvas = TX.makeCanvas(128, 128, 1);
  TX.begin(shadowCanvas);
  TX.drawShadow(shadowCanvas.ctx);
  const shadowTex = makeTexture(shadowCanvas.canvas);

  // A surface: { group, mesh, shadow, mat, draw(ui), redraw() }
  const surface = (wPx, hPx, paint, order, { shadow = true } = {}) => {
    const cv = TX.makeCanvas(wPx, hPx, scale);
    const tex = makeTexture(cv.canvas);
    const mat = cardMaterial(tex);
    const mesh = new Mesh(keep(new PlaneGeometry(wPx / DPU, hPx / DPU)), mat);
    mesh.renderOrder = order;
    const group = new Group();
    let sMat = null;
    if (shadow) {
      sMat = cardMaterial(shadowTex);
      const s = new Mesh(
        keep(new PlaneGeometry(wPx / DPU + 0.6, hPx / DPU + 0.5)),
        sMat,
      );
      s.position.set(0, -0.16, -0.08);
      s.renderOrder = order - 0.5;
      group.add(s);
    }
    group.add(mesh);
    scene.add(group);
    let key = null;
    const api = {
      group,
      mat,
      // Repaint only when the screen state actually changes
      draw(ui) {
        const next = ui === undefined ? "static" : JSON.stringify(ui);
        if (next === key) return;
        key = next;
        TX.begin(cv);
        paint(cv.ctx, ui);
        tex.needsUpdate = true;
      },
      invalidate() {
        key = null;
      },
      // Opacity, flash, sweep and grey on the card and its shadow
      look(o, flash = 0, sweep = -1, grey = 0) {
        mat.uniforms.uOpacity.value = o;
        mat.uniforms.uFlash.value = flash;
        mat.uniforms.uSweep.value = sweep;
        mat.uniforms.uGrey.value = grey;
        if (sMat) sMat.uniforms.uOpacity.value = o * 0.7;
        group.visible = o > 0.003;
      },
    };
    return api;
  };

  // Stations
  const S = {
    phone: surface(
      230,
      460,
      (c, ui) => TX.drawPhone(c, P, F, ui),
      ORDER.station,
    ),
    portal: surface(
      260,
      380,
      (c, ui) => TX.drawPortal(c, P, F, ui),
      ORDER.station + 1,
    ),
    table: surface(
      300,
      300,
      (c, ui) => TX.drawTable(c, P, F, ui),
      ORDER.station,
    ),
    flow: surface(320, 460, (c, ui) => TX.drawFlow(c, P, F, ui), ORDER.station),
    report: surface(
      320,
      360,
      (c, ui) => TX.drawReport(c, P, F, ui),
      ORDER.station,
    ),
  };
  const UI = {
    phone: phoneUi,
    portal: portalUi,
    table: tableUi,
    flow: flowUi,
    report: reportUi,
  };

  // Popouts
  const POP = Object.fromEntries(
    Object.entries(POPOUTS).map(([id, p], i) => [
      id,
      surface(
        p.w,
        p.h,
        (c, ui) => TX.drawPop[id](c, P, F, ui),
        ORDER.popout + i,
      ),
    ]),
  );

  // Chaos cards (static art with a margin for the badge)
  const CH = CHAOS.map((ch, i) => {
    const s = surface(
      ch.w + CHAOS_MARGIN * 2,
      ch.h + CHAOS_MARGIN * 2,
      (c) => TX.drawChaos[ch.id](c, P, F),
      ORDER.chaos + i,
    );
    return s;
  });

  // Platform tiles
  const TL = TILES.map((tile, i) =>
    surface(125, 125, (c) => TX.drawTile(c, P, F, tile), ORDER.tile + i),
  );

  // The job record that rides the river
  const PK = surface(80, 46, (c) => TX.drawPacket(c, P), ORDER.packet);

  const drawStatics = () => {
    [...CH, ...TL, PK].forEach((s) => {
      s.invalidate();
      s.draw();
    });
    [...Object.values(S), ...Object.values(POP)].forEach((s) => s.invalidate());
    drawChipAtlas();
  };

  // ── Red chips: one instanced draw ───────────────────────────────────────────

  const chipCanvas = TX.makeCanvas(
    TX.CHIP_CELL.w * TX.CHIP_CELL.cols,
    TX.CHIP_CELL.h * TX.CHIP_CELL.rows,
    scale,
  );
  const chipTex = makeTexture(chipCanvas.canvas);
  const drawChipAtlas = () => {
    TX.begin(chipCanvas);
    TX.drawChipAtlas(chipCanvas.ctx, P, F);
    chipTex.needsUpdate = true;
  };
  const plane = keep(new PlaneGeometry(1, 1));
  const chipGeo = keep(new InstancedBufferGeometry());
  chipGeo.index = plane.index;
  chipGeo.setAttribute("position", plane.attributes.position);
  chipGeo.setAttribute("uv", plane.attributes.uv);
  chipGeo.instanceCount = CHIP_COUNT;
  const chipPos = new InstancedBufferAttribute(
    new Float32Array(CHIP_COUNT * 3),
    3,
  );
  const chipBorn = new Float32Array(CHIP_COUNT);
  const chipDie = new Float32Array(CHIP_COUNT);
  const chipCell = new Float32Array(CHIP_COUNT);
  const chipRot = new Float32Array(CHIP_COUNT);
  for (let i = 0; i < CHIP_COUNT; i++) {
    // Faster and faster: the gaps between chips shrink (square-root spacing)
    chipBorn[i] = 0.5 + 1.85 * Math.sqrt(i / CHIP_COUNT);
    chipDie[i] = 2.82 + hash(i * 5.3) * 0.25;
    chipCell[i] = i % 8;
    chipRot[i] = (hash(i * 9.7) - 0.5) * 0.3;
  }
  chipGeo.setAttribute("aPos", chipPos);
  chipGeo.setAttribute("aBorn", new InstancedBufferAttribute(chipBorn, 1));
  chipGeo.setAttribute("aDie", new InstancedBufferAttribute(chipDie, 1));
  chipGeo.setAttribute("aCell", new InstancedBufferAttribute(chipCell, 1));
  chipGeo.setAttribute("aRot", new InstancedBufferAttribute(chipRot, 1));
  const chipMat = keep(
    new ShaderMaterial({
      ...SH.chips,
      uniforms: {
        map: { value: chipTex },
        uTime: { value: 0 },
        uGrey: { value: 0 },
        uSize: { value: [CHIP_SIZE.w, CHIP_SIZE.h] },
        uGridCells: { value: [TX.CHIP_CELL.cols, TX.CHIP_CELL.rows] },
        ...CLIP,
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const chipMesh = new Mesh(chipGeo, chipMat);
  chipMesh.frustumCulled = false;
  chipMesh.renderOrder = ORDER.chips;
  scene.add(chipMesh);

  // ── Backdrop and grid ───────────────────────────────────────────────────────

  const backdropMat = keep(
    new ShaderMaterial({
      ...SH.backdrop,
      uniforms: {
        uBg: { value: rgb(P.bg) },
        uAccent: { value: rgb(P.bright) },
        uRes: { value: [1, 1] },
        uStage: { value: [0, 0, 1, 1] },
      },
      depthTest: false,
      depthWrite: false,
    }),
  );
  const backdrop = new Mesh(keep(new PlaneGeometry(2, 2)), backdropMat);
  backdrop.frustumCulled = false;
  bgScene.add(backdrop);

  const gridMat = keep(
    new ShaderMaterial({
      ...SH.grid,
      uniforms: {
        uLine: { value: rgb(P.white) },
        uAccent: { value: rgb(P.bright) },
        uFocus: { value: new Vector3() },
        uSweep: { value: 0 },
        uSweepOn: { value: 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const gridMesh = new Mesh(keep(new PlaneGeometry(140, 100)), gridMat);
  gridMesh.position.z = -2.6;
  gridMesh.renderOrder = ORDER.grid;
  gridScene.add(gridMesh);

  // ── The river (rebuilt when the layout changes) ─────────────────────────────

  const riverMat = keep(
    new ShaderMaterial({
      ...SH.river,
      uniforms: {
        uAccent: { value: rgb(P.bright) },
        uWhite: { value: rgb(P.white) },
        uTrack: { value: 0 },
        uLit: { value: 0 },
        uHead: { value: 0 },
        uHeadOn: { value: 0 },
        uFlow: { value: 0 },
        uTime: { value: 0 },
        uLen: { value: 1 },
        ...CLIP,
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const riverMesh = new Mesh(new BufferGeometry(), riverMat);
  riverMesh.renderOrder = ORDER.river;
  riverMesh.frustumCulled = false;
  scene.add(riverMesh);
  let riverCurve = null;
  let riverFrac = [0, 0.33, 0.66, 1]; // arc-length fraction at each station anchor

  // Anchor under each station; the river snakes between them
  const anchors = (L) =>
    ["left", "table", "flow", "report"].map((id) => {
      const h = id === "left" ? SIZE.phone.h : SIZE[id].h;
      const [x, y] = L[id];
      return new Vector3(x, y - h / 2 - 0.35, -0.5);
    });

  const buildRiver = (L) => {
    const a = anchors(L);
    const pts = [a[0]];
    for (let i = 1; i < a.length; i++) {
      const m = a[i - 1].clone().lerp(a[i], 0.5);
      m.y -= 0.45 * (1 - L.k) + 0.2;
      pts.push(m, a[i]);
    }
    riverCurve = new CatmullRomCurve3(pts, false, "centripetal");
    const N = 240;
    const width = 0.24;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = riverCurve.getPointAt(u);
      const tg = riverCurve.getTangentAt(u);
      const nx = -tg.y;
      const ny = tg.x;
      const len = Math.hypot(nx, ny) || 1;
      pos.push(
        p.x + (nx / len) * width * 0.5,
        p.y + (ny / len) * width * 0.5,
        p.z,
      );
      pos.push(
        p.x - (nx / len) * width * 0.5,
        p.y - (ny / len) * width * 0.5,
        p.z,
      );
      uv.push(u, 1, u, 0);
      if (i < N)
        idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    riverMesh.geometry.dispose();
    riverMesh.geometry = g;
    riverMat.uniforms.uLen.value = riverCurve.getLength();
    // Fraction at each anchor: nearest sample along the curve
    riverFrac = a.map((anchor) => {
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i <= 400; i++) {
        const d = riverCurve.getPointAt(i / 400).distanceToSquared(anchor);
        if (d < bestD) {
          bestD = d;
          best = i / 400;
        }
      }
      return best;
    });
  };

  // ── Layout, camera fitting and the shot cache ───────────────────────────────

  let L = layoutAt(0);
  let view = { W: 1, H: 1, x: 0, y: 0, w: 1, h: 1, stacked: false };
  let shots = [];

  // Chips go in the gaps around the chaos cards so the cards stay readable
  const placeChips = () => {
    const b = shotBox(CAMERA[0], L);
    const cards = CHAOS.map((ch, i) => ({
      x: L.chaos[i][0],
      y: L.chaos[i][1],
      w: (ch.w / 100) * CHAOS_SCALE * 0.5 + 0.55,
      h: (ch.h / 100) * CHAOS_SCALE * 0.5 + 0.12,
    }));
    for (let i = 0; i < CHIP_COUNT; i++) {
      let x = 0;
      let y = 0;
      for (let j = 0; j < 24; j++) {
        x = b.c[0] + (hash(i * 3.1 + j * 17.3) - 0.5) * (b.w - 1.4);
        y = b.c[1] + (hash(i * 7.7 + j * 5.9) - 0.5) * (b.h - 0.5);
        if (
          !cards.some((r) => Math.abs(x - r.x) < r.w && Math.abs(y - r.y) < r.h)
        )
          break;
      }
      chipPos.setXYZ(i, x, y, 0.5 + hash(i * 1.3) * 0.6);
    }
    chipPos.needsUpdate = true;
  };

  const measure = () => {
    const cr = canvas.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const W = Math.max(1, cr.width);
    const H = Math.max(1, cr.height);
    view = {
      W,
      H,
      x: sr.left - cr.left,
      y: sr.top - cr.top,
      w: Math.max(1, sr.width),
      h: Math.max(1, sr.height),
    };
    // Stacked (tablet and phone) when the stage spans most of the width
    view.stacked = view.w > W * 0.7;
    const dpr = Math.min(window.devicePixelRatio || 1, W < 767 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    // The stage is the camera's "real" view; the canvas extends past it
    camera.setViewOffset(view.w, view.h, -view.x, -view.y, W, H);
    camera.updateProjectionMatrix();
    // Stage band for the soft edge: full width when stacked, otherwise from the
    // stage's left edge to the canvas's right edge (the right side needs no fade)
    const bandX = view.stacked ? -1e5 : view.x * dpr;
    CLIP.uClip.value.set(
      bandX,
      (H - view.y - view.h) * dpr,
      1e5,
      (H - view.y) * dpr,
    );
    CLIP.uFeather.value = 44 * dpr;
    backdropMat.uniforms.uRes.value = [W, H];
    backdropMat.uniforms.uStage.value = [view.x, view.y, view.w, view.h];

    L = layoutAt(layoutK(view.w / view.h, view.w));
    buildRiver(L);
    placeChips();
    shots = CAMERA.map((key) => {
      const box = shotBox(key, L);
      const dir = new Vector3(...key.dir).normalize();
      return { key, box, dir, roll: key.roll || 0, dist: fitDistance(box) };
    });
  };

  // Distance at which a box fills the stage (with a little breathing room)
  const fitDistance = (box) => {
    const tanH = Math.tan((FOV * Math.PI) / 360);
    const aspect = view.w / view.h;
    return (Math.max(box.h / 2, box.w / 2 / aspect) / tanH) * 1.04;
  };

  const target = new Vector3();
  const camDir = new Vector3();
  // Camera tour: hold on each shot with a slow push-in, then travel to the next
  // with a slight pull-back, which reads as moving between stops
  const placeCamera = (t) => {
    let j = 0;
    for (let i = 0; i < shots.length; i++) if (t >= shots[i].key.t0) j = i;
    const cur = shots[j];
    const prev = shots[Math.max(0, j - 1)];
    const PUSH = 0.035;
    let c;
    let dist;
    let roll;
    if (t < cur.key.t && j > 0) {
      const p = inOut(span(t, cur.key.t0, cur.key.t));
      c = prev.box.c.map((v, i) => lerp(v, cur.box.c[i], p));
      dist =
        lerp(prev.dist * (1 - PUSH), cur.dist, p) *
        (1 + 0.16 * Math.sin(p * Math.PI));
      camDir.copy(prev.dir).lerp(cur.dir, p).normalize();
      roll = lerp(prev.roll, cur.roll, p);
    } else {
      const next = shots[j + 1];
      const hold = next ? span(t, cur.key.t, next.key.t0) : 0;
      c = cur.box.c;
      dist = cur.dist * (1 - PUSH * hold);
      camDir.copy(cur.dir);
      roll = cur.roll;
    }
    target.set(c[0], c[1], c[2]);
    camera.position.copy(target).addScaledVector(camDir, dist);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.rotateZ(roll);
    gridMat.uniforms.uFocus.value.copy(target);
  };

  // ── Drawing one frame ───────────────────────────────────────────────────────

  const place = (s, p, rotY = 0, sx = 1, sy = 1, rotZ = 0) => {
    s.group.position.set(p[0], p[1], p[2]);
    s.group.rotation.set(0, rotY, rotZ);
    s.group.scale.set(Math.max(1e-4, sx), Math.max(1e-4, sy), 1);
  };

  const render = (t) => {
    const st = storyAt(t);
    placeCamera(t);

    // Grid sweep during the freeze and the fold
    const sweepP =
      st.gridSweep > 0 && st.gridSweep < 1 ? st.gridSweep : st.finaleSweep;
    gridMat.uniforms.uSweepOn.value =
      sweepP > 0 && sweepP < 1 ? Math.sin(sweepP * Math.PI) : 0;
    gridMat.uniforms.uSweep.value = target.x + lerp(-9, 9, sweepP);

    // Chaos cards gather into the left slot as they collapse
    CHAOS.forEach((ch, i) => {
      const s = CH[i];
      const c = st.chaos[i];
      const base = L.chaos[i];
      const tremble = st.tremble ? 0.045 : 0;
      const step = Math.floor(t * 12);
      const p = [
        lerp(base[0], L.left[0], inOut(c.gather)) +
          (hash(step + i * 7) - 0.5) * tremble,
        lerp(base[1], L.left[1], inOut(c.gather)) +
          (hash(step * 1.3 + i * 3) - 0.5) * tremble,
        base[2],
      ];
      const k = lerp(CHAOS_SCALE, 0.3, c.gather);
      place(s, p, 0, c.s * c.sx * k, c.s * c.sy * k, ch.rot * (1 - c.gather));
      s.look(c.o, c.flash, -1, st.grey);
    });
    chipMat.uniforms.uTime.value = t;
    chipMat.uniforms.uGrey.value = st.grey;
    chipMesh.visible = t < 3.3;

    // Stations
    const station = (id, pos, rotY) => {
      const s = S[id];
      const v = st[id];
      place(s, pos, rotY, v.s * v.sx, v.s * v.sy);
      s.look(v.o, v.flash, v.sweep);
      if (v.o > 0.003) s.draw(UI[id](t));
    };
    station("phone", L.left, L.rot.left);
    station("portal", L.left, L.rot.left);
    station("table", L.table, L.rot.table);
    station("flow", L.flow, L.rot.flow);
    station("report", L.report, L.rot.report);

    // Popouts beside (or above / below) the running step
    Object.entries(POPOUTS).forEach(([id, p]) => {
      const s = POP[id];
      const v = st.pop[id];
      const size = { w: p.w / DPU, h: p.h / DPU };
      const a = popoutAt(L, p.step, size);
      let pos = [a[0], a[1] - v.rise, a[2]];
      let sc = v.s;
      if (id === "doc" && v.fly > 0) {
        const into = [
          L.flow[0] - SIZE.flow.w / 2 + 0.5,
          stepY(L, 2),
          L.flow[2] + 0.1,
        ];
        pos = pos.map((x, i) => lerp(x, into[i], inOut(v.fly)));
        sc = lerp(1, 0.18, inOut(v.fly));
      }
      place(s, pos, L.rot.flow, sc, sc);
      s.look(v.o);
      if (v.o > 0.003) s.draw(popUi[id](t));
    });

    // River
    const f = riverFrac;
    const [s0, s1, s2] = st.river.seg;
    riverMat.uniforms.uTrack.value = st.river.track;
    // Lit up to the furthest segment reached so far (-1 = nothing lit yet)
    riverMat.uniforms.uLit.value =
      s0 <= 0
        ? -1
        : s0 < 1
          ? lerp(f[0], f[1], s0)
          : s1 < 1
            ? lerp(f[1], f[2], s1)
            : lerp(f[2], f[3], s2);
    const head = st.river.head;
    riverMat.uniforms.uHeadOn.value = head
      ? Math.min(1, head.p * 8, (1 - head.p) * 8)
      : 0;
    riverMat.uniforms.uHead.value = head
      ? lerp(f[head.seg], f[head.seg + 1], head.p)
      : 0;
    riverMat.uniforms.uFlow.value = st.river.flow;
    riverMat.uniforms.uTime.value = t;

    // The saved job rides the river from the phone to the table
    if (riverCurve && st.packet.o > 0) {
      const p = st.packet.p;
      const pt = riverCurve.getPointAt(clamp01(lerp(f[0], f[1], p)));
      const arc = Math.sin(p * Math.PI);
      const sc = lerp(0.7, 1.1, arc * 0.6 + p * 0.4);
      place(PK, [pt.x, pt.y + 0.28 + arc * 0.3, 0.6 + arc * 0.8], 0, sc, sc);
    }
    PK.look(st.packet.o);

    // Tiles fly in, land on their station corner, then gather into the finale grid
    TILES.forEach((tile, i) => {
      const s = TL[i];
      const v = st.tiles[i];
      const dock = tileDock(L, tile, t);
      const side = tile.corner === "tr" ? 1 : -1;
      const from = [dock[0] + side * 0.8, dock[1] + 2.6, dock[2] + 2.2];
      let pos = from.map((x, j) => lerp(x, dock[j], v.land));
      pos[1] += v.bump;
      if (v.toGrid > 0) {
        const g = tileGridAt(L, i);
        pos = pos.map((x, j) => lerp(x, g[j], v.toGrid));
        pos[2] += Math.sin(v.toGrid * Math.PI) * 0.7;
      }
      const host =
        tile.station === "left"
          ? t < 25.2
            ? st.phone
            : st.portal
          : st[tile.station];
      // Tiles dim with their station (but less), so a close-up is not cluttered by
      // the neighbouring station's tiles
      const focus = v.toGrid > 0 ? 1 : Math.max(0.35, host.o);
      place(s, pos, 0, v.sx, v.sy, (1 - v.fly) * 0.5 * side);
      s.look(v.o * focus, v.flash, v.sweep);
    });

    // ── Render: backdrop and grid fill the canvas, the 3D is clipped to the stage band
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.render(bgScene, screenCam);
    renderer.render(gridScene, camera);
    const band = view.stacked
      ? { x: 0, y: view.y, w: view.W, h: view.h }
      : { x: view.x, y: view.y, w: view.W - view.x, h: view.h };
    renderer.setScissorTest(true);
    renderer.setScissor(band.x, view.H - band.y - band.h, band.w, band.h);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
  };

  // ── Clock, visibility and the public API ────────────────────────────────────

  let t = 0;
  let hold = null;
  let playing = false;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (playing) {
      t += dt;
      // While someone is reading or tabbing through a frame, replay its act
      // instead of moving on (so links never switch under the pointer)
      if (hold !== null && t >= ACTS[hold].end) t = ACTS[hold].start;
      t %= LOOP;
    }
    render(t);
    onTick?.(t);
    if (playing && onScreen && !document.hidden)
      raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && playing && onScreen && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  const once = () => {
    if (!raf)
      requestAnimationFrame((now) => {
        render(t);
        onTick?.(t);
      });
  };

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    kick();
  });
  io.observe(canvas);
  const onVis = () => kick();
  document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(() => {
    measure();
    once();
  });
  ro.observe(canvas);
  ro.observe(stage);
  // Repaint the canvases if the site font finishes loading later
  const onFonts = () => {
    drawStatics();
    once();
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);

  measure();
  drawStatics();

  return {
    play() {
      playing = true;
      kick();
    },
    pause() {
      playing = false;
    },
    seek(next) {
      t = ((next % LOOP) + LOOP) % LOOP;
      once();
    },
    // Keep replaying one act (index), or null to carry on through the loop
    setHold(act) {
      hold = act;
    },
    get time() {
      return t;
    },
    get playing() {
      return playing;
    },
    dispose() {
      playing = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      riverMesh.geometry.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
