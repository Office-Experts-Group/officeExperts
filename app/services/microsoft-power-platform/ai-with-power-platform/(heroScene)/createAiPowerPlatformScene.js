// app/services/microsoft-power-platform/ai-with-power-platform/(heroScene)/createAiPowerPlatformScene.js
// three.js scene, loop and controls for the AI with Power Platform hero:
// a floating island under a glass dome (the client's tenant) with a Copilot
// Studio agent at its centre. Loaded lazily by AiPowerPlatformHeroScene.jsx
// once the page is idle, so three.js never delays the H1. Every frame comes
// from sceneAt(t), so play, pause, tab jumps and reduced-motion stills match.

// Only the three.js classes this scene uses
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  ColorManagement,
  CylinderGeometry,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  QuadraticBezierCurve3,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";

// Story, layout and camera (pure functions of time)
import {
  BI_HIGHLIGHT,
  BI_IDLE,
  CORE,
  FOV,
  ISLAND,
  LOOP,
  PROMPTS,
  PROMPT_LEN,
  STATIONS,
  STATION_KEYS,
  STILL_AT,
  beamCurve,
  cameraAt,
  clamp01,
  promptAt,
  sceneAt,
} from "./aiPowerPlatformTimeline";
// Canvas 2D drawing for labels, answer cards, the invoice and badges
import { DP, createPainter } from "./aiPowerPlatformTextures";
// GLSL for every material
import {
  backdropShader,
  beamShader,
  clayShader,
  domeShader,
  floorShader,
  glowLineShader,
  orbShader,
  shadowShader,
} from "./aiPowerPlatformShaders";

const COMPACT_BELOW = 767; // px: lower pixel ratio, bigger labels and card

// ── Palette ─────────────────────────────────────────────────────────────────
// Parses a CSS colour (#rgb, #rrggbb, #rrggbbaa or rgb[a]()) to [r, g, b, a]
const parseColour = (value) => {
  const v = value.trim();
  if (v.startsWith("#")) {
    let hex = v.slice(1);
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join("");
    const n = (i) => parseInt(hex.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), hex.length === 8 ? n(6) / 255 : 1];
  }
  const parts = v.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
};

// Reads the --ap-* custom properties set from globals.scss tokens
const readPalette = (root) => {
  const css = getComputedStyle(root);
  const get = (name) => parseColour(css.getPropertyValue(`--ap-${name}`) || "#000");
  return {
    bg: get("bg"),
    surface: get("surface"),
    mid: get("mid"),
    accent: get("accent"),
    accentDark: get("accent-dark"),
    accentOnDark: get("accent-on-dark"),
    white: get("white"),
    paper: get("paper"),
    line: get("line"),
    ink: get("ink"),
    muted: get("muted"),
  };
};
const vec3Of = ([r, g, b]) => new Vector3(r / 255, g / 255, b / 255);

// ── Fonts ───────────────────────────────────────────────────────────────────
// Canvas text uses the hero's own font. Waits for it (never more than 1.5 s)
// so canvas text doesn't fall back to a serif.
const loadFonts = async (root) => {
  const family = getComputedStyle(root).fontFamily || "sans-serif";
  if (document.fonts?.load) {
    const wait = Promise.all([
      document.fonts.load(`700 20px ${family}`),
      document.fonts.load(`400 20px ${family}`),
    ]).catch(() => {});
    await Promise.race([wait, new Promise((r) => setTimeout(r, 1500))]);
  }
  return {
    family: `${family}, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`,
  };
};

export async function createAiPowerPlatformScene({
  canvas,
  stage,
  root,
  reducedMotion = false,
  onPrompt,
  onProgress,
}) {
  // Canvas colours must match CSS exactly: no colour management
  ColorManagement.enabled = false;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const pal = readPalette(root);
  const fonts = await loadFonts(root);
  const painter = createPainter({ fonts, pal });
  const C = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, vec3Of(v)]));

  // Everything created here is disposed on unmount
  const disposables = new Set();
  const track = (thing) => {
    disposables.add(thing);
    return thing;
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  // ── Material helpers ──
  const shader = (src, uniforms, extra = {}) =>
    track(
      new ShaderMaterial({
        vertexShader: src.vertex,
        fragmentShader: src.fragment,
        uniforms,
        ...extra,
      }),
    );
  const fog = { uFogNear: { value: 10 }, uFogFar: { value: 20 } };
  const light = { value: new Vector3(-0.45, 1, 0.55).normalize() };
  // Lit solid in a token colour; glow lights it up in the accent
  const clay = (colour) =>
    shader(clayShader, {
      ...fog,
      uColour: { value: colour.clone() },
      uGlowCol: { value: C.accentOnDark },
      uRim: { value: C.accentOnDark },
      uBg: { value: C.bg },
      uLight: light,
      uGlow: { value: 0 },
    });
  const additive = {
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
  };
  const geo = (g) => track(g);
  const add = (parent, geometry, material, [x, y, z] = [0, 0, 0]) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const toTexture = (surface) => {
    const t = track(new CanvasTexture(surface.canvas));
    t.colorSpace = NoColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = maxAniso;
    return t;
  };
  // Sprite from a painted surface; size in world units follows its dp size
  const sprite = (surface, extra = {}) => {
    const mat = track(
      new SpriteMaterial({
        map: toTexture(surface),
        transparent: true,
        depthTest: false,
        depthWrite: false,
        ...extra,
      }),
    );
    const s = new Sprite(mat);
    s.userData.size = [surface.wDp / DP, surface.hDp / DP];
    return s;
  };

  // ── Backdrop (full canvas) ──
  const backdropU = {
    uLift: { value: new Vector2() },
    uLiftR: { value: 600 },
    uGlow: { value: new Vector2() },
    uGlowR: { value: 400 },
    uBg: { value: C.bg },
    uMid: { value: C.mid },
    uGlowCol: { value: C.accentOnDark },
  };
  const backdrop = new Mesh(
    geo(new PlaneGeometry(2, 2)),
    shader(backdropShader, backdropU, { depthTest: false, depthWrite: false }),
  );
  backdrop.renderOrder = -10;
  backdrop.frustumCulled = false;
  scene.add(backdrop);

  // ── The island ──
  const island = new Group();
  scene.add(island);

  const shadowU = { uA: { value: 0.55 } };
  const shadow = add(
    scene,
    geo(new PlaneGeometry(7, 7)),
    shader(shadowShader, shadowU, { transparent: true, depthWrite: false }),
    [0, -1.75, 0],
  );
  shadow.rotation.x = -Math.PI / 2;

  // Slab and tapered underside, like a floating piece of ground
  add(island, geo(new CylinderGeometry(ISLAND.r, ISLAND.r - 0.12, ISLAND.depth, 96)), clay(C.surface), [0, -ISLAND.depth / 2, 0]);
  add(island, geo(new CylinderGeometry(ISLAND.r - 0.12, 0.9, 1.1, 64)), clay(C.mid), [0, -ISLAND.depth - 0.55, 0]);

  const floorU = {
    ...fog,
    uSurface: { value: C.surface },
    uMid: { value: C.mid },
    uGlowCol: { value: C.accentOnDark },
    uDot: { value: C.white },
    uBg: { value: C.bg },
    uRadius: { value: ISLAND.r },
    uPools: { value: STATION_KEYS.map(() => new Vector4()) },
  };
  const floor = add(island, geo(new CircleGeometry(ISLAND.r - 0.01, 96)), shader(floorShader, floorU), [0, 0.002, 0]);
  floor.rotation.x = -Math.PI / 2;

  // ── The agent ──
  add(island, geo(new CylinderGeometry(0.3, 0.42, 0.44, 48)), clay(C.mid), [0, 0.22, 0]);
  const orbU = {
    uDeep: { value: C.accent },
    uBright: { value: C.accentOnDark },
    uHot: { value: C.white },
    uGlow: { value: 0 },
    uTime: { value: 0 },
  };
  const orb = add(island, geo(new SphereGeometry(CORE.r, 48, 32)), shader(orbShader, orbU), [0, CORE.y, 0]);
  const ringU = [0.55, 0.4].map((a) => ({ uColour: { value: C.accentOnDark }, uA: { value: a } }));
  const rings = [
    [0.66, 0.012],
    [0.8, 0.009],
  ].map(([r, tube], i) => add(island, geo(new TorusGeometry(r, tube, 8, 96)), shader(glowLineShader, ringU[i], additive), [0, CORE.y, 0]));

  const glowSurface = painter.glow();
  const halo = sprite(glowSurface, { blending: AdditiveBlending, depthTest: true });
  halo.position.set(0, CORE.y, 0);
  island.add(halo);

  // ── Stations ──
  // Each sits on its own plinth, turned to face the agent
  const station = (key) => {
    const g = new Group();
    const [x, , z] = STATIONS[key].pos;
    g.position.set(x, 0, z);
    g.rotation.y = Math.atan2(x, z);
    island.add(g);
    return g;
  };
  const parts = {};

  // SharePoint: a shelf of documents; one rises when it's cited
  {
    const g = station("sharepoint");
    add(g, geo(new BoxGeometry(0.95, 0.12, 0.58)), clay(C.mid), [0, 0.06, 0]);
    const slabGeo = geo(new BoxGeometry(0.075, 0.62, 0.46));
    parts.docs = [...Array(7)].map((_, k) => add(g, slabGeo, clay(C.line), [-0.33 + k * 0.11, 0.43, 0]));
  }
  // Payroll: a library this user can't open. Stays dark; its label carries
  // the padlock and pulses when the agent's beam is stopped.
  {
    const g = station("payroll");
    add(g, geo(new BoxGeometry(0.72, 0.12, 0.5)), clay(C.mid), [0, 0.06, 0]);
    const slabGeo = geo(new BoxGeometry(0.075, 0.5, 0.4));
    [...Array(5)].forEach((_, k) => add(g, slabGeo, clay(C.muted), [-0.22 + k * 0.11, 0.37, 0]));
  }
  // Dataverse: a stack of table discs; a new row drops in
  {
    const g = station("dataverse");
    const discGeo = geo(new CylinderGeometry(0.42, 0.42, 0.12, 48));
    [...Array(4)].forEach((_, k) => add(g, discGeo, clay(k === 3 ? C.accent : C.accentDark), [0, 0.08 + k * 0.16, 0]));
    parts.newRow = add(g, discGeo, clay(C.accentOnDark), [0, 0.72, 0]);
  }
  // Power Automate: a loop with three steps and a bead running round it
  {
    const g = station("automate");
    add(g, geo(new CylinderGeometry(0.56, 0.6, 0.1, 48)), clay(C.mid), [0, 0.05, 0]);
    const loop = add(g, geo(new TorusGeometry(0.4, 0.03, 12, 72)), clay(C.line), [0, 0.24, 0]);
    loop.rotation.x = Math.PI / 2;
    parts.loopMat = loop.material;
    const nodeGeo = geo(new BoxGeometry(0.13, 0.13, 0.13));
    [0, 1, 2].forEach((k) => {
      const a = (k / 3) * Math.PI * 2;
      add(g, nodeGeo, clay(C.accentDark), [Math.sin(a) * 0.4, 0.24, Math.cos(a) * 0.4]);
    });
    parts.bead = add(g, geo(new SphereGeometry(0.075, 20, 14)), clay(C.white), [0, 0.24, 0.4]);
  }
  // Power BI: five bars; Victoria lights up
  {
    const g = station("bi");
    add(g, geo(new BoxGeometry(1.0, 0.1, 0.42)), clay(C.mid), [0, 0.05, 0]);
    const barGeo = geo(new BoxGeometry(0.14, 1, 0.14));
    parts.bars = BI_IDLE.map((h, k) => add(g, barGeo, clay(k === BI_HIGHLIGHT ? C.accentOnDark : C.line), [-0.36 + k * 0.18, 0.1 + h / 2, 0]));
  }
  // People: the person asking and the approver
  const person = (key) => {
    const g = station(key);
    const body = add(g, geo(new CylinderGeometry(0.1, 0.19, 0.36, 24)), clay(C.paper), [0, 0.18, 0]);
    const head = add(g, geo(new SphereGeometry(0.12, 24, 16)), clay(C.paper), [0, 0.5, 0]);
    return [body, head];
  };
  parts.asker = person("asker");
  parts.approver = person("approver");
  parts.tick = sprite(painter.tick(2));
  parts.tick.position.set(...STATIONS.approver.pos);
  parts.tick.position.y = 1.0;
  island.add(parts.tick);

  // ── Beams from the agent to each station ──
  const beams = {};
  STATION_KEYS.forEach((key) => {
    const { a, c, b } = beamCurve(key);
    const curve = new QuadraticBezierCurve3(new Vector3(...a), new Vector3(...c), new Vector3(...b));
    const u = {
      uColour: { value: C.accentOnDark },
      uHot: { value: C.white },
      uP: { value: 0 },
      uA: { value: 0 },
      uFlow: { value: 0 },
      uTime: { value: 0 },
      uBlocked: { value: 0 },
    };
    const m = add(island, geo(new TubeGeometry(curve, 72, 0.028, 8, false)), shader(beamShader, u, additive));
    m.renderOrder = 2;
    beams[key] = m;
  });

  // ── Dome: the tenant boundary ──
  const domeU = {
    uColour: { value: C.accentOnDark },
    uEdge: { value: C.white },
    uRipple: { value: new Vector4(1, 1, 1, 0) },
  };
  const dome = add(island, geo(new SphereGeometry(ISLAND.dome, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2)), shader(domeShader, domeU, additive));
  dome.renderOrder = 3;
  const rim = add(island, geo(new TorusGeometry(ISLAND.dome, 0.012, 6, 160)), shader(glowLineShader, { uColour: { value: C.white }, uA: { value: 0.3 } }, additive));
  rim.rotation.x = Math.PI / 2;

  // ── Moving pieces ──
  const mote = sprite(glowSurface, { blending: AdditiveBlending, depthTest: true });
  island.add(mote);

  const invoiceMat = track(
    new MeshBasicMaterial({ map: toTexture(painter.invoice(2.5)), transparent: true, side: DoubleSide, depthWrite: false }),
  );
  const invoice = add(island, geo(new PlaneGeometry(0.5, 0.66)), invoiceMat);
  invoice.renderOrder = 4;

  // ── Labels and answer cards (rebuilt when the compact breakpoint changes) ──
  let labels = {};
  let cards = [];
  let compact = null;
  const labelY = (key) => STATIONS[key].top + (key === "asker" || key === "approver" ? 0.42 : 0.5);
  const buildText = () => {
    [...Object.values(labels), ...cards].forEach((s) => {
      island.remove(s);
      s.material.map.dispose();
      s.material.dispose();
      disposables.delete(s.material.map);
      disposables.delete(s.material);
    });
    labels = {};
    STATION_KEYS.forEach((key) => {
      const s = sprite(painter.label(STATIONS[key].label, 2, key === "payroll"));
      s.position.set(STATIONS[key].pos[0], labelY(key), STATIONS[key].pos[2]);
      s.renderOrder = 6;
      island.add(s);
      labels[key] = s;
    });
    labels.core = sprite(painter.label("Copilot Studio agent", 2));
    labels.core.position.set(0, CORE.y + 0.8, 0);
    labels.core.renderOrder = 6;
    island.add(labels.core);
    cards = PROMPTS.map((_, i) => {
      const s = sprite(painter.card(i, 2.5));
      s.renderOrder = 7;
      island.add(s);
      return s;
    });
  };
  const repaint = () => {
    buildText();
    render();
  };

  // ── Layout and measuring ──
  // CSS owns the layout: the canvas covers the section and the camera's view
  // offset centres the island inside .stage
  let aspect = 1;
  let textScale = 1;
  let zoom = 0.9;
  const measure = () => {
    const r = root.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const W = Math.max(1, r.width);
    const H = Math.max(1, r.height);
    const sx = s.left - r.left;
    const sy = s.top - r.top;
    const sw = Math.max(1, s.width);
    const sh = Math.max(1, s.height);
    const vw = window.innerWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, vw < COMPACT_BELOW ? 1.75 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    aspect = sw / sh;
    camera.aspect = aspect;
    camera.setViewOffset(sw, sh, -sx, -sy, W, H);
    camera.updateProjectionMatrix();

    // Labels and the card grow on small stages so they stay readable
    const small = clamp01((640 - sw) / 260);
    textScale = 1 + 0.35 * small;
    zoom = 0.9 - 0.1 * small;

    // Fog range follows the camera distance
    const cam0 = cameraAt(0, aspect, [0, 0], zoom);
    const d = Math.hypot(...cam0.pos.map((v, i) => v - cam0.target[i]));
    fog.uFogNear.value = d - 2;
    fog.uFogFar.value = d + 5;

    backdropU.uLift.value.set((sx + sw / 2) * dpr, (H - (sy + sh / 2)) * dpr);
    backdropU.uLiftR.value = Math.max(sw, sh) * 0.75 * dpr;
    backdropU.uGlow.value.set((sx + sw * 0.25) * dpr, (H - (sy + sh * 0.2)) * dpr);
    backdropU.uGlowR.value = sw * 0.6 * dpr;

    const nowCompact = vw < COMPACT_BELOW;
    if (nowCompact !== compact) {
      compact = nowCompact;
      buildText();
    }
  };

  // ── Pointer parallax (a few degrees, eased; off with reduced motion) ──
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => {
    const r = root.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  if (!reducedMotion) root.addEventListener("pointermove", onPointer);

  // ── One frame from the story ──
  const setSprite = (s, scale, alpha) => {
    s.scale.set(s.userData.size[0] * scale, s.userData.size[1] * scale, 1);
    s.material.opacity = alpha;
    s.visible = alpha > 0.003;
  };

  const update = (time) => {
    const s = sceneAt(time);
    const cam = cameraAt(s.t, aspect, [pointer.sx * 4, -pointer.sy * 2.5], zoom);
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.target);

    island.position.y = s.bob;
    shadowU.uA.value = 0.5 - s.bob * 1.5;

    // Agent
    orbU.uGlow.value = s.core.glow;
    orbU.uTime.value = s.t;
    orb.scale.setScalar(1 + 0.06 * s.core.pulse);
    rings[0].rotation.set(Math.PI / 2 + 0.35 * Math.sin(s.core.spin), s.core.spin, 0);
    rings[1].rotation.set(Math.PI / 2 - 0.5, -s.core.spin * 0.7, 0.3);
    ringU[0].uA.value = 0.4 + 0.4 * s.core.glow;
    ringU[1].uA.value = 0.25 + 0.35 * s.core.glow;
    setSprite(halo, 1.9 + 1.1 * s.core.glow, 0.35 + 0.5 * s.core.glow);

    // Stations
    const st = s.stations;
    parts.docs.forEach((d, k) => {
      const cited = k === 3;
      d.position.y = 0.43 + (cited ? 0.34 * st.sharepoint.lift : 0);
      d.material.uniforms.uGlow.value = cited ? st.sharepoint.glow : 0;
    });

    const keep = st.dataverse.keep;
    parts.newRow.visible = keep > 0.001;
    parts.newRow.position.y = 0.72 + 1.1 * (1 - easeDrop(st.dataverse.drop));
    parts.newRow.scale.set(1, Math.max(keep, 0.001), 1);
    parts.newRow.material.uniforms.uGlow.value = st.dataverse.glow;

    const a = st.automate.angle;
    parts.bead.position.set(Math.sin(a) * 0.4, 0.24, Math.cos(a) * 0.4);
    parts.bead.material.uniforms.uGlow.value = 0.4 + 0.6 * st.automate.glow;
    parts.loopMat.uniforms.uGlow.value = st.automate.glow * 0.6;

    parts.bars.forEach((b, k) => {
      const h = st.bi.heights[k];
      b.scale.y = h;
      b.position.y = 0.1 + h / 2;
      b.material.uniforms.uGlow.value = k === BI_HIGHLIGHT ? 0.25 + 0.75 * st.bi.glow : 0;
    });

    parts.asker.forEach((m) => (m.material.uniforms.uGlow.value = st.asker.glow * 0.6));
    parts.approver.forEach((m) => (m.material.uniforms.uGlow.value = st.approver.glow * 0.6));
    setSprite(parts.tick, 0.7 * st.approver.tick, clamp01(st.approver.tick * 1.5));

    // Pools of light on the floor under busy stations
    const pool = {
      sharepoint: st.sharepoint.glow,
      payroll: st.payroll.flash * 0.4,
      asker: st.asker.glow,
      approver: st.approver.glow,
      automate: st.automate.glow,
      dataverse: st.dataverse.glow,
      bi: st.bi.glow,
    };
    STATION_KEYS.forEach((key, k) => {
      const [x, , z] = STATIONS[key].pos;
      floorU.uPools.value[k].set(x, z, 0.95, pool[key]);
    });

    // Beams
    STATION_KEYS.forEach((key) => {
      const b = s.beams[key];
      const u = beams[key].material.uniforms;
      u.uP.value = b.p;
      u.uA.value = b.a;
      u.uFlow.value = b.flow > 0 && b.flow < 1 ? 1 : 0;
      u.uTime.value = s.t;
      u.uBlocked.value = b.blocked;
      beams[key].visible = b.a > 0.003;
    });

    // Question mote, incoming invoice and the dome ripple
    mote.position.set(...s.mote.p);
    setSprite(mote, 0.5, s.mote.a);
    invoice.position.set(...s.invoice.p);
    invoice.scale.setScalar(s.invoice.s);
    invoice.rotation.set(-0.3, s.invoice.spin, 0.15);
    invoice.visible = s.invoice.a > 0.003;
    invoiceMat.opacity = s.invoice.a;
    domeU.uRipple.value.set(...s.ripple.p, s.ripple.k);

    // Labels: stations in play at full strength; idle ones quiet, and hidden
    // for the two people and on phones, where there's no room for them all
    STATION_KEYS.forEach((key) => {
      const quiet = compact || key === "asker" || key === "approver" ? 0 : 0.45;
      const k = clamp01((s.labels[key] - 0.55) / 0.45);
      const pulse = key === "payroll" ? 1 + 0.25 * st.payroll.flash : 1;
      setSprite(labels[key], 0.9 * textScale * pulse, quiet + (1 - quiet) * k);
    });
    // The agent's own label (desktop only: the answer card names it on phones)
    setSprite(labels.core, 0.9 * textScale, compact ? 0 : 0.9 * s.labels.core);
    cards.forEach((c, i) => {
      c.position.set(0, s.card.y, 0);
      setSprite(c, 0.95 * textScale, i === s.card.i ? s.card.a : 0);
    });
  };
  // Drop with one bounce for the new Dataverse row
  const easeDrop = (x) => {
    const k = clamp01(x);
    return k < 0.75 ? Math.pow(k / 0.75, 2) : 1 - 0.12 * Math.sin(((k - 0.75) / 0.25) * Math.PI);
  };

  // ── Loop ──
  // Runs only while playing, on screen and with the tab visible
  let t = reducedMotion ? STILL_AT : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let lastPrompt = -1;

  const report = () => {
    const i = promptAt(t);
    if (i !== lastPrompt) {
      lastPrompt = i;
      onPrompt?.(i);
    }
    onProgress?.(i, (t - i * PROMPT_LEN) / PROMPT_LEN);
  };
  const render = () => {
    update(t);
    renderer.render(scene, camera);
    report();
  };
  const canRun = () => playing && onScreen && !document.hidden;
  const frame = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t = (t + dt) % LOOP;
    const ease = 1 - Math.exp(-dt * 3);
    pointer.sx += (pointer.x - pointer.sx) * ease;
    pointer.sy += (pointer.y - pointer.sy) * ease;
    render();
    raf = canRun() ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => {
    if (raf || !canRun()) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const halt = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  // Observers and listeners
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) kick();
    else halt();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? halt() : kick());
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);
  document.fonts?.addEventListener?.("loadingdone", repaint);

  measure();
  render();
  kick();

  return {
    play() {
      playing = true;
      kick();
    },
    pause() {
      playing = false;
      halt();
    },
    isPlaying: () => playing,
    // Question tabs: start question i, or show its finished still with reduced motion
    jumpTo(i) {
      const k = Math.max(0, Math.min(PROMPTS.length - 1, i));
      t = k * PROMPT_LEN + (reducedMotion ? STILL_AT : 0);
      render();
    },
    // Exact time, for previews and visual checks
    seek(time) {
      t = ((time % LOOP) + LOOP) % LOOP;
      render();
    },
    dispose() {
      halt();
      io.disconnect();
      ro.disconnect();
      root.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", repaint);
      disposables.forEach((d) => d.dispose?.());
      disposables.clear();
      renderer.dispose();
    },
  };
}
