// utils/heroScene/createHeroScene.js
// Builds the three.js hero and runs it. Usage:
//   const hero = await createHeroScene({ canvas, stage, root, reducedMotion, onBeat, onProgress });
//   hero.setPlaying(false); hero.seek(2); hero.dispose();
//
//  - canvas: fills the whole hero (100vw), so the grid and glows run edge to edge
//  - stage:  an empty element whose box is where the illustration should sit;
//            the camera is fitted to it on every resize (CSS owns the layout)
//  - root:   the hero section. Its --hs-accent and --hs-bg custom properties
//            (set from globals.scss) colour the scene; it is also watched for
//            visibility and pointer movement.
//
// Every element is a pure function of story time t (see heroTimeline.js).
// The loop only advances t while the hero is on screen, the tab is visible and
// the visitor has not paused it. React never re-renders per frame.

import * as THREE from "three";
import {
  BEATS,
  CAMERA,
  CARDS,
  CHAOS_COUNT,
  ENQUIRIES,
  FLIGHT,
  LOOP,
  PACE,
  REDUCED_BEAT,
  T,
  USE_LOGOS,
  back,
  beatAt,
  clamp,
  eio,
  eo,
  flash,
  hash,
  lerp,
  seg,
  squash,
} from "./heroTimeline";
import { CHAOS_CELL, CHIP_ART, PAL, paintTextures } from "./heroTextures";
import * as S from "./heroShaders";

const FOV = 26;
// Platform tiles: 1.25 world units square (name inside), three per card in a
// row resting on the card's top edge. The row is a little wider than the card.
const TILE = 1.25;
const TILE_PITCH = 1.36;
const TILE_RISE = 0.47; // card top edge to tile centre
const TILE_REACH = TILE_RISE + TILE / 2; // card top edge to the top of the tiles
const TILE_OVERHANG = Math.max(0, (2 * TILE_PITCH + TILE - 3.4) / 2);
const HUB_SIZE = 1.05;
const HUB_R = HUB_SIZE * 0.48; // outer hairline of the orb
const TOAST_H = 0.36;
const CHIP = [1.9, (1.9 * CHIP_ART.h) / CHIP_ART.w];
const STACK_H = 2 * HUB_R + 0.06 + CHIP[1]; // orb above chip
// Boxes the close-ups are framed on (world units)
const CARD_SHOT = [
  (3.4 + 2 * 0.32) * 1.14,
  (2.3 + TILE_REACH + TOAST_H / 2) * 1.14,
];
const HUB_SHOT = [6.2, 5];
const CHAOS_SIZE = [0.84, 0.3];
const TRAIL_POINTS = 16;
const MONO =
  "ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace";
const SANS =
  "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// Draw order (everything is a flat layer, so order is explicit, not depth sorted)
const ORDER = {
  grid: 0,
  motes: 1,
  links: 5,
  chaosBack: 10,
  shadow: 20,
  cardGlow: 25,
  card: 30,
  chaosFront: 38,
  badge: 40,
  label: 41,
  trail: 45,
  tileGlow: 46,
  tile: 47,
  hubShadow: 50,
  hubGlow: 51,
  hub: 52,
  chip: 54,
  envelopeGlow: 55,
  envelope: 56,
  sweep: 60,
};

// Normalises any CSS colour to #rrggbb (fallback if it can't)
const toHex = (value, fallback) => {
  if (!value || !value.trim()) return fallback;
  const g = document.createElement("canvas").getContext("2d");
  g.fillStyle = "#000000";
  g.fillStyle = value.trim();
  return g.fillStyle.startsWith("#") ? g.fillStyle : fallback;
};

const mixHex = (a, b, k) => {
  const ca = new THREE.Color(a);
  return `#${ca.lerp(new THREE.Color(b), k).getHexString()}`;
};

const fontsReady = () =>
  Promise.race([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]);

// Quadratic Bézier in 3D
const bez2 = (out, a, c, b, u) => {
  const k = 1 - u;
  return out.set(
    k * k * a.x + 2 * k * u * c.x + u * u * b.x,
    k * k * a.y + 2 * k * u * c.y + u * u * b.y,
    k * k * a.z + 2 * k * u * c.z + u * u * b.z,
  );
};

// Cubic Bézier in 3D
const bez3 = (out, a, b, c, d, u) => {
  const k = 1 - u;
  const w0 = k * k * k,
    w1 = 3 * k * k * u,
    w2 = 3 * k * u * u,
    w3 = u * u * u;
  return out.set(
    w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x,
    w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y,
    w0 * a.z + w1 * b.z + w2 * c.z + w3 * d.z,
  );
};

// Index buffer for a ribbon of n points (two vertices per point)
const ribbonIndex = (n) => {
  const index = [];
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return index;
};

// Fills a ribbon's positions from a list of points, width tapering by w(i)
const writeRibbon = (positions, points, width) => {
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x;
    let ty = b.y - a.y;
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const w = width(i);
    positions[i * 6] = p.x - ty * w;
    positions[i * 6 + 1] = p.y + tx * w;
    positions[i * 6 + 2] = p.z;
    positions[i * 6 + 3] = p.x + ty * w;
    positions[i * 6 + 4] = p.y - tx * w;
    positions[i * 6 + 5] = p.z;
  }
};

export const createHeroScene = async ({
  canvas,
  stage,
  root,
  reducedMotion = false,
  onBeat,
  onProgress,
}) => {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  // Work in display space like the canvas textures (no sRGB conversions)
  THREE.ColorManagement.enabled = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;

  const css = getComputedStyle(root);
  const accentHex = toHex(css.getPropertyValue("--hs-accent"), "#4DA3FF");
  const bgHex = toHex(css.getPropertyValue("--hs-bg"), PAL.bg0);
  const accent = new THREE.Color(accentHex);

  // The site font for canvas text. Load it explicitly (a font not yet used on
  // the page is not "ready" yet) and always end on a sans-serif fallback, or
  // the canvas drops to the browser default serif.
  const family = (css.fontFamily || "").trim();
  const uiFont = family ? `${family}, ${SANS}` : SANS;
  if (family && document.fonts?.load)
    await Promise.race([
      Promise.all(
        ["500", "600", "700"].map((w) =>
          document.fonts.load(`${w} 16px ${family}`).catch(() => null),
        ),
      ),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  await fontsReady();
  const compact = Math.min(window.innerWidth, window.innerHeight) < 700;
  const art = await paintTextures({
    accent: accentHex,
    uiFont,
    monoFont: MONO,
    px: compact ? 2.6 : 3.4,
    useLogos: USE_LOGOS,
  });

  const textures = [];
  const tex = (source) => {
    const t = new THREE.CanvasTexture(source);
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.push(t);
    return t;
  };

  // ── Materials ────────────────────────────────────────────────────────────
  const PLANE = new THREE.PlaneGeometry(1, 1);
  const flat = { transparent: true, depthTest: false, depthWrite: false };

  const uiMat = (map) =>
    new THREE.ShaderMaterial({
      ...flat,
      vertexShader: S.quadVert,
      fragmentShader: S.uiFrag,
      uniforms: {
        uMap: { value: map },
        uAlpha: { value: 1 },
        uFlash: { value: 0 },
        uFreeze: { value: 0 },
      },
    });

  // Glow (additive) or contact shadow around a rounded box of size w × h
  const soft = (
    w,
    h,
    {
      radius = 0.12,
      blur = 0.3,
      pad = 1,
      color = accent,
      shadow = false,
      alpha = 0,
    } = {},
  ) => {
    const mesh = new THREE.Mesh(
      PLANE,
      new THREE.ShaderMaterial({
        ...flat,
        defines: shadow ? { SHADOW: "" } : {},
        blending: shadow ? THREE.NormalBlending : THREE.AdditiveBlending,
        vertexShader: S.quadVert,
        fragmentShader: S.softFrag,
        uniforms: {
          uHalf: { value: new THREE.Vector2(w / 2, h / 2) },
          uPlane: { value: new THREE.Vector2(w + pad * 2, h + pad * 2) },
          uRadius: { value: radius },
          uBlur: { value: blur },
          uAlpha: { value: alpha },
          uColor: { value: new THREE.Color(color) },
        },
      }),
    );
    mesh.scale.set(w + pad * 2, h + pad * 2, 1);
    mesh.userData.size = [w + pad * 2, h + pad * 2];
    mesh.frustumCulled = false;
    return mesh;
  };

  const quad = (w, h, material, order) => {
    const mesh = new THREE.Mesh(PLANE, material);
    mesh.scale.set(w, h, 1);
    mesh.userData.size = [w, h];
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    return mesh;
  };

  // Scales a quad from its base size
  const size = (mesh, sx, sy = sx) => {
    const [w, h] = mesh.userData.size;
    mesh.scale.set(Math.max(w * sx, 1e-4), Math.max(h * sy, 1e-4), 1);
    mesh.visible = sx > 0.002 && sy > 0.002;
  };

  // ── Scenes ───────────────────────────────────────────────────────────────
  const backScene = new THREE.Scene();
  const backCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      vertexShader: S.backdropVert,
      fragmentShader: S.backdropFrag,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) },
        uFocus: { value: new THREE.Vector2(0.5, 0.5) },
        uBg0: { value: new THREE.Color(bgHex) },
        uBg1: { value: new THREE.Color(mixHex(bgHex, "#2A3040", 0.42)) },
        uCool: { value: new THREE.Color("#3B4CCA") },
        uRed: { value: new THREE.Color(PAL.red) },
        uAccent: { value: accent },
        uProblem: { value: 0 },
        uCalm: { value: 0 },
        uSeed: { value: 0 },
      },
    }),
  );
  backdrop.frustumCulled = false;
  backScene.add(backdrop);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  const pivot = new THREE.Group(); // yaw, pitch and pointer parallax
  const world = new THREE.Group(); // shifted so the stage's centre sits on the pivot
  pivot.add(world);
  scene.add(pivot);

  // Hairline grid
  const grid = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 44),
    new THREE.ShaderMaterial({
      ...flat,
      vertexShader: S.gridVert,
      fragmentShader: S.gridFrag,
      uniforms: {
        uModule: { value: 0.48 },
        uSweepX: { value: -99 },
        uSweepOn: { value: 0 },
        uAlpha: { value: 1 },
        uCentre: { value: new THREE.Vector2() },
        uReach: { value: new THREE.Vector2(10, 7) },
        uAccent: { value: accent },
      },
    }),
  );
  grid.position.z = -1.4;
  grid.renderOrder = ORDER.grid;
  grid.frustumCulled = false;
  world.add(grid);

  // Dust motes for depth: fixed in space, so only the camera moves them
  const moteCount = compact ? 140 : 260;
  const motePos = new Float32Array(moteCount * 3);
  const moteSize = new Float32Array(moteCount);
  const moteSeed = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (hash(i * 3.1) - 0.5) * 28;
    motePos[i * 3 + 1] = (hash(i * 5.7) - 0.5) * 17;
    motePos[i * 3 + 2] = -5 + hash(i * 9.3) * 7.5;
    moteSize[i] = 1.1 + hash(i * 2.2) * 2.2;
    moteSeed[i] = hash(i * 7.7);
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute("aSize", new THREE.BufferAttribute(moteSize, 1));
  moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(moteSeed, 1));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.ShaderMaterial({
      ...flat,
      blending: THREE.AdditiveBlending,
      vertexShader: S.motesVert,
      fragmentShader: S.motesFrag,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 20 },
        uAlpha: { value: 0.42 },
        uColor: { value: new THREE.Color(mixHex("#C9D3EA", accentHex, 0.25)) },
      },
    }),
  );
  motes.renderOrder = ORDER.motes;
  motes.frustumCulled = false;
  world.add(motes);

  // ── Chaos chips (two instanced draws: behind and in front of the cards) ──
  const chaosTex = tex(art.chaos);
  const makeChaos = (count, offset, order) => {
    const base = new THREE.PlaneGeometry(...CHAOS_SIZE);
    const geo = new THREE.InstancedBufferGeometry().copy(base);
    base.dispose();
    geo.instanceCount = count;
    const data = new Float32Array(count * 4);
    const seeds = new Float32Array(count);
    const rand = [];
    for (let i = 0; i < count; i++) {
      const k = i + offset;
      const n = k / CHAOS_COUNT;
      rand.push([hash(k * 1.31), hash(k * 2.77), hash(k * 4.19)]);
      data[i * 4] = Math.floor(hash(k * 6.11) * 16);
      data[i * 4 + 1] = 0.45 + 2.85 * n ** 0.62; // denser and denser
      data[i * 4 + 3] = (hash(k * 8.3) - 0.5) * 0.26;
      seeds[i] = hash(k * 3.3);
    }
    geo.setAttribute(
      "aOffset",
      new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3),
    );
    geo.setAttribute("aData", new THREE.InstancedBufferAttribute(data, 4));
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        ...flat,
        vertexShader: S.chaosVert,
        fragmentShader: S.chaosFrag,
        uniforms: {
          uMap: { value: chaosTex },
          uClock: { value: 0 },
          uTime: { value: 0 },
          uShake: { value: 0 },
          uFreeze: { value: 0 },
          uAlpha: { value: 1 },
          uGrid: { value: new THREE.Vector2(CHAOS_CELL.cols, CHAOS_CELL.rows) },
        },
      }),
    );
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.userData.rand = rand;
    world.add(mesh);
    return mesh;
  };
  const frontCount = Math.round(CHAOS_COUNT * 0.35);
  const chaos = [
    makeChaos(CHAOS_COUNT - frontCount, 0, ORDER.chaosBack),
    makeChaos(frontCount, CHAOS_COUNT - frontCount, ORDER.chaosFront),
  ];

  // ── Cards ────────────────────────────────────────────────────────────────
  const zOrder = [...CARDS].sort((a, b) => a.z - b.z).map((c) => c.id);
  const cards = CARDS.map((card) => {
    const a = art.cards[card.id];
    const group = new THREE.Group();
    world.add(group);

    const shadow = soft(card.w, card.h, {
      shadow: true,
      color: "#000000",
      blur: 0.28,
      pad: 0.7,
      radius: 0.12,
      alpha: 0.6,
    });
    shadow.position.set(0.04, -0.14, -0.02);
    shadow.renderOrder = ORDER.shadow;
    const glow = soft(card.w, card.h, { blur: 0.32, pad: 1.1, radius: 0.12 });
    glow.renderOrder = ORDER.cardGlow;

    const body = new THREE.Mesh(
      PLANE,
      new THREE.ShaderMaterial({
        ...flat,
        vertexShader: S.quadVert,
        fragmentShader: S.cardFrag,
        uniforms: {
          uBad: { value: tex(a.bad) },
          uGood: { value: tex(a.good) },
          uReveal: { value: 0 },
          uGlitch: { value: 0 },
          uFreeze: { value: 0 },
          uFlash: { value: 0 },
          uAlpha: { value: 1 },
          uTime: { value: 0 },
          uAccent: { value: accent },
        },
      }),
    );
    body.scale.set(card.w, card.h, 1);
    body.renderOrder = ORDER.card + zOrder.indexOf(card.id);
    body.frustumCulled = false;

    // Toasts straddle the bottom edge on the outer side (tiles have the top
    // edge); badges sit on the inner bottom corner
    const toastW = (c) => TOAST_H * c.aspect;
    const toastX = (c) => card.side * (card.w / 2 - toastW(c) / 2 - 0.14);
    const toastBad = quad(
      toastW(a.toastBad),
      TOAST_H,
      uiMat(tex(a.toastBad.canvas)),
      ORDER.badge,
    );
    toastBad.position.set(toastX(a.toastBad), -card.h / 2, 0.02);
    const toastGood = quad(
      toastW(a.toastGood),
      TOAST_H,
      uiMat(tex(a.toastGood.canvas)),
      ORDER.badge,
    );
    toastGood.position.set(toastX(a.toastGood), -card.h / 2, 0.02);
    const badgeBad = quad(0.32, 0.32, uiMat(tex(art.badgeBad)), ORDER.badge);
    const badgeGood = quad(0.32, 0.32, uiMat(tex(art.badgeGood)), ORDER.badge);
    badgeBad.position.set(
      -card.side * (card.w / 2 - 0.05),
      -card.h / 2 + 0.05,
      0.03,
    );
    badgeGood.position.copy(badgeBad.position);

    group.add(shadow, glow, body, toastBad, toastGood, badgeBad, badgeGood);
    return {
      card,
      group,
      shadow,
      glow,
      body,
      toastBad,
      toastGood,
      badgeBad,
      badgeGood,
    };
  });

  // ── Platform tiles, their glows and flight trails ────────────────────────
  const tiles = [];
  CARDS.forEach((card, ci) => {
    card.tiles.forEach((id, j) => {
      const mesh = quad(TILE, TILE, uiMat(tex(art.tiles[id])), ORDER.tile);
      const glow = soft(TILE, TILE, { radius: 0.27, blur: 0.2, pad: 0.8 });
      glow.renderOrder = ORDER.tileGlow;
      const trailGeo = new THREE.BufferGeometry();
      const trailPos = new Float32Array(TRAIL_POINTS * 6);
      const aU = new Float32Array(TRAIL_POINTS * 2);
      const aV = new Float32Array(TRAIL_POINTS * 2);
      for (let i = 0; i < TRAIL_POINTS; i++) {
        aU[i * 2] = aU[i * 2 + 1] = i / (TRAIL_POINTS - 1);
        aV[i * 2] = -1;
        aV[i * 2 + 1] = 1;
      }
      trailGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(trailPos, 3).setUsage(THREE.DynamicDrawUsage),
      );
      trailGeo.setAttribute("aU", new THREE.BufferAttribute(aU, 1));
      trailGeo.setAttribute("aV", new THREE.BufferAttribute(aV, 1));
      trailGeo.setIndex(ribbonIndex(TRAIL_POINTS));
      const trail = new THREE.Mesh(
        trailGeo,
        new THREE.ShaderMaterial({
          ...flat,
          blending: THREE.AdditiveBlending,
          vertexShader: S.ribbonVert,
          fragmentShader: S.trailFrag,
          uniforms: { uAlpha: { value: 0 }, uAccent: { value: accent } },
        }),
      );
      trail.renderOrder = ORDER.trail;
      trail.frustumCulled = false;
      world.add(trail, glow, mesh);
      tiles.push({
        ci,
        j,
        mesh,
        glow,
        trail,
        launch: card.fix - 0.55 + j * 0.06,
        start: new THREE.Vector3(),
        ctrl: new THREE.Vector3(),
        dock: new THREE.Vector3(),
        samples: Array.from(
          { length: TRAIL_POINTS },
          () => new THREE.Vector3(),
        ),
      });
    });
  });

  // ── Hub: the connected platform, its label and the AI agent chip ─────────
  const hub = new THREE.Group();
  hub.position.z = 0.5;
  world.add(hub);
  const hubShadow = soft(HUB_SIZE * 0.6, HUB_SIZE * 0.6, {
    shadow: true,
    color: bgHex,
    radius: HUB_SIZE * 0.3,
    blur: 0.18,
    pad: 0.4,
    alpha: 0.85,
  });
  hubShadow.renderOrder = ORDER.hubShadow;
  const hubGlow = soft(0.5, 0.5, { radius: 0.25, blur: 0.45, pad: 1.5 });
  hubGlow.renderOrder = ORDER.hubGlow;
  const orb = new THREE.Mesh(
    PLANE,
    new THREE.ShaderMaterial({
      ...flat,
      blending: THREE.AdditiveBlending,
      vertexShader: S.quadVert,
      fragmentShader: S.hubFrag,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uPulse: { value: 0 },
        uFlash: { value: 0 },
        uAccent: { value: accent },
      },
    }),
  );
  orb.scale.set(HUB_SIZE, HUB_SIZE, 1);
  orb.renderOrder = ORDER.hub;
  orb.frustumCulled = false;
  const chipMaps = art.chips.map((c) => tex(c));
  const chip = quad(CHIP[0], CHIP[1], uiMat(chipMaps[0]), ORDER.chip);
  hub.add(hubShadow, hubGlow, orb, chip);

  // Enquiry envelopes the agent receives
  const envelopeMap = tex(art.envelope);
  const envelopes = ENQUIRIES.map((enquiry, k) => {
    const mesh = quad(0.34, 0.34, uiMat(envelopeMap), ORDER.envelope);
    const glow = soft(0.34, 0.34, { radius: 0.17, blur: 0.12, pad: 0.45 });
    glow.renderOrder = ORDER.envelopeGlow;
    world.add(glow, mesh);
    const angle = [1.95, 0.7, 2.55, 0.3, 1.3][k];
    return {
      enquiry,
      mesh,
      glow,
      angle,
      start: new THREE.Vector3(),
      ctrl: new THREE.Vector3(),
      end: new THREE.Vector3(),
    };
  });

  // Links from the hub to each card (geometry rebuilt on resize)
  const LINK_POINTS = 56;
  const links = CARDS.map(() => {
    const geo = new THREE.BufferGeometry();
    const aU = new Float32Array(LINK_POINTS * 2);
    const aV = new Float32Array(LINK_POINTS * 2);
    for (let i = 0; i < LINK_POINTS; i++) {
      aU[i * 2] = aU[i * 2 + 1] = i / (LINK_POINTS - 1);
      aV[i * 2] = -1;
      aV[i * 2 + 1] = 1;
    }
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(LINK_POINTS * 6), 3),
    );
    geo.setAttribute("aU", new THREE.BufferAttribute(aU, 1));
    geo.setAttribute("aV", new THREE.BufferAttribute(aV, 1));
    geo.setIndex(ribbonIndex(LINK_POINTS));
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        ...flat,
        blending: THREE.AdditiveBlending,
        vertexShader: S.ribbonVert,
        fragmentShader: S.linkFrag,
        uniforms: {
          uDraw: { value: 0 },
          uTime: { value: 0 },
          uFlow: { value: 0 },
          uRoute: { value: -1 },
          uAlpha: { value: 1 },
          uAccent: { value: accent },
        },
      }),
    );
    mesh.renderOrder = ORDER.links;
    mesh.frustumCulled = false;
    world.add(mesh);
    return mesh;
  });

  // The light band that sweeps the stage after the freeze
  const sweep = soft(0.04, 14, {
    radius: 0.02,
    blur: 0.55,
    pad: 1.6,
    color: mixHex("#FFFFFF", accentHex, 0.5),
  });
  sweep.renderOrder = ORDER.sweep;
  sweep.position.z = 0.6;
  world.add(sweep);

  // ── Layout: positions for the current stage shape ────────────────────────
  // Four cards in a tight 2 × 2 grid with a small platform (orb above the AI
  // agent chip) between them. k = 0 for a landscape stage: the orb and chip
  // sit in a narrow middle column. As the stage turns portrait the rows open
  // first (k 0–0.5) to make a band for them, then the columns close (k 0.5–1).
  const L = {
    cards: [],
    bbox: null,
    hubY: 0,
    stackY: 0,
    dim: CARDS.map(() => 0),
    centre: new THREE.Vector2(),
  };

  const layout = (k) => {
    const open = eio(seg(k, 0, 0.5));
    const close = eio(seg(k, 0.5, 1));
    const rowGap = lerp(1.45, 3.1, open);
    const inner = lerp(
      CHIP[0] / 2 + TILE_OVERHANG + 0.08,
      TILE_OVERHANG + 0.06,
      close,
    );
    // Centre of the band between the top cards' toasts and the bottom tiles
    L.stackY = lerp(0, (TILE_REACH - TOAST_H / 2) / 2, close);
    L.hubY = L.stackY + STACK_H / 2 - HUB_R;
    const chipY = L.stackY - STACK_H / 2 + CHIP[1] / 2;

    L.cards = CARDS.map((card) => ({
      x: card.side * (inner + card.w / 2),
      y: card.row * (rowGap / 2 + card.h / 2),
      z: card.z,
    }));

    const box = {
      minX: -CHIP[0] / 2,
      maxX: CHIP[0] / 2,
      minY: L.stackY - STACK_H / 2,
      maxY: L.stackY + STACK_H / 2,
    };
    const grow = (x0, y0, x1, y1) => {
      box.minX = Math.min(box.minX, x0);
      box.minY = Math.min(box.minY, y0);
      box.maxX = Math.max(box.maxX, x1);
      box.maxY = Math.max(box.maxY, y1);
    };
    CARDS.forEach((card, i) => {
      const { x, y } = L.cards[i];
      const half = card.w / 2 + TILE_OVERHANG;
      grow(
        x - half,
        y - card.h / 2 - TOAST_H / 2,
        x + half,
        y + card.h / 2 + TILE_REACH,
      );
    });
    L.bbox = box;
    L.centre.set((box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2);

    // Apply static positions
    cards.forEach((o, i) =>
      o.group.position.set(L.cards[i].x, L.cards[i].y, L.cards[i].z),
    );
    hub.position.set(0, L.hubY, 0.5);
    chip.position.y = chipY - L.hubY;
    world.position.set(-L.centre.x, -L.centre.y, 0);
    grid.material.uniforms.uCentre.value.copy(L.centre);
    grid.material.uniforms.uReach.value.set(
      (box.maxX - box.minX) * 0.95,
      (box.maxY - box.minY) * 1.05,
    );

    // Tile docks and flight paths: they come from beyond the frame, near the
    // lens, and all bend the same way
    tiles.forEach((tile) => {
      const card = CARDS[tile.ci];
      const p = L.cards[tile.ci];
      // A centred row of three resting on the card's top edge
      tile.dock.set(
        p.x + (tile.j - 1) * TILE_PITCH,
        p.y + card.h / 2 + TILE_RISE,
        p.z + 0.06,
      );
      tile.start.set(
        tile.dock.x + card.side * 6.5 + tile.j * 0.5,
        tile.dock.y + card.row * 3 + 2.2,
        5.5,
      );
      const mx = (tile.start.x + tile.dock.x) / 2;
      const my = (tile.start.y + tile.dock.y) / 2;
      const ex = tile.dock.x - tile.start.x;
      const ey = tile.dock.y - tile.start.y;
      const el = Math.hypot(ex, ey) || 1;
      tile.ctrl.set(mx - (ey / el) * 1.8, my + (ex / el) * 1.8, 2.4);
    });

    // Links: from the hub's rim to the hub-facing edge of each card
    const p0 = new THREE.Vector3();
    const c1 = new THREE.Vector3();
    const c2 = new THREE.Vector3();
    const p3 = new THREE.Vector3();
    const pts = Array.from({ length: LINK_POINTS }, () => new THREE.Vector3());
    CARDS.forEach((card, i) => {
      const { x, y, z } = L.cards[i];
      const sx = card.side;
      p3.set(x - (sx * card.w) / 2, y - card.row * card.h * 0.22, z);
      const dx = p3.x;
      const dy = p3.y - L.hubY;
      const len = Math.hypot(dx, dy) || 1;
      const rim = HUB_R * 0.92;
      p0.set((dx / len) * rim, L.hubY + (dy / len) * rim, hub.position.z);
      c1.set(
        (dx / len) * rim * 1.7,
        L.hubY + (dy / len) * rim * 1.7,
        hub.position.z,
      );
      c2.set(p3.x - sx * 0.7, p3.y, z);
      pts.forEach((pt, n) => bez3(pt, p0, c1, c2, p3, n / (LINK_POINTS - 1)));
      const attr = links[i].geometry.attributes.position;
      writeRibbon(attr.array, pts, () => 0.045);
      attr.needsUpdate = true;
    });

    // Chaos chips fill the stage, exiting as the light sweep reaches them
    const w = box.maxX - box.minX;
    const h = box.maxY - box.minY;
    chaos.forEach((mesh, layer) => {
      const offsets = mesh.geometry.attributes.aOffset;
      const data = mesh.geometry.attributes.aData;
      mesh.userData.rand.forEach(([rx, ry, rz], i) => {
        const x = box.minX + 0.5 + rx * (w - 1);
        const y = box.minY + 0.4 + ry * (h - 0.8);
        offsets.setXYZ(i, x, y, layer ? 0.35 + rz * 0.4 : -0.7 + rz * 0.9);
        const across = (x - (box.minX - 1.5)) / (w + 3);
        data.setZ(
          i,
          T.sweep + (T.sweepEnd - T.sweep) * across + hash(i * 9.1) * 0.04,
        );
      });
      offsets.needsUpdate = true;
      data.needsUpdate = true;
    });

    envelopes.forEach((e) => {
      e.end.set(0, L.hubY, hub.position.z);
      e.start.set(Math.cos(e.angle) * 7, Math.sin(e.angle) * 4.6 + 1, 4);
      e.ctrl.set(e.start.x * 0.45, e.start.y * 0.45 + 1.4, 2);
    });
  };

  // ── Fit the camera to the stage element ─────────────────────────────────
  const view = {
    w: 1,
    h: 1,
    dpr: 1,
    dist: 20,
    cardZoom: 2,
    hubZoom: 2,
    clip: null,
  };

  const fit = () => {
    const w = Math.max(1, root.clientWidth);
    const h = Math.max(1, root.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);

    const rootBox = root.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const rect = {
      x: box.left - rootBox.left,
      y: box.top - rootBox.top,
      w: Math.max(80, box.width),
      h: Math.max(80, box.height),
    };
    layout(clamp((1.37 - rect.w / rect.h) / (1.37 - 0.9)));

    // World units per CSS pixel to fit a box into the stage
    const fitUnits = (bw, bh) => Math.max(bw / rect.w, bh / rect.h);
    // Wide shot: the whole stage, padded for the small push-ins
    const unitsPerPx = fitUnits(
      (L.bbox.maxX - L.bbox.minX) * 1.05,
      (L.bbox.maxY - L.bbox.minY) * 1.05,
    );
    view.dist = (unitsPerPx * h) / (2 * Math.tan((FOV * Math.PI) / 360));
    // Close-ups, as zoom factors on top of the wide shot
    view.cardZoom = unitsPerPx / fitUnits(...CARD_SHOT);
    // Stacked layouts (stage under the copy): keep the 3D inside the stage's
    // band so close-ups never run over the H1 or captions. The backdrop and
    // grid still fill the whole width.
    const stacked = rect.x < w * 0.2;
    view.clip = stacked
      ? { x: 0, y: h - (rect.y + rect.h) - 12, w, h: rect.h + 24 }
      : null;
    view.hubZoom = unitsPerPx / fitUnits(...HUB_SHOT);
    view.w = w;
    view.h = h;
    view.dpr = dpr;

    camera.aspect = w / h;
    camera.setViewOffset(
      w,
      h,
      w / 2 - (rect.x + rect.w / 2),
      h / 2 - (rect.y + rect.h / 2),
      w,
      h,
    );
    camera.updateProjectionMatrix();

    const u = backdrop.material.uniforms;
    u.uRes.value.set(w * dpr, h * dpr);
    u.uFocus.value.set(
      (rect.x + rect.w / 2) * dpr,
      (h - (rect.y + rect.h / 2)) * dpr,
    );
    motes.material.uniforms.uScale.value = view.dist * dpr;
  };

  // ── Pointer parallax (desktop only, eased) ──────────────────────────────
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (event) => {
    if (event.pointerType !== "mouse") return;
    const box = root.getBoundingClientRect();
    parallax.tx = ((event.clientX - box.left) / box.width - 0.5) * 0.07;
    parallax.ty = ((event.clientY - box.top) / box.height - 0.5) * 0.045;
  };
  const onLeave = () => {
    parallax.tx = 0;
    parallax.ty = 0;
  };
  root.addEventListener("pointermove", onPointer);
  root.addEventListener("pointerleave", onLeave);

  // ── One frame of the story at time t ────────────────────────────────────
  const tmp = new THREE.Vector3();
  const tan = new THREE.Vector3();

  // Where a tile is at time t (flight in, docked, or folding into the hub)
  const tilePos = (out, tile, t, settle = true) => {
    const land = tile.launch + FLIGHT;
    const k = seg(t, tile.launch, land);
    bez2(out, tile.start, tile.ctrl, tile.dock, eo(k));
    if (settle) {
      // Small overshoot along the final tangent, then settle
      tan.subVectors(tile.dock, tile.ctrl).normalize();
      out.addScaledVector(
        tan,
        0.1 * Math.sin(Math.PI * seg(t, land - 0.1, land + 0.16)),
      );
    }
    const order = tile.ci * 3 + tile.j;
    const away = eio(
      seg(t, T.away + 0.05 + order * 0.012, T.away + 0.4 + order * 0.012),
    );
    if (away > 0) {
      out.lerp(tmp.copy(hub.position), away);
      out.y += Math.sin(Math.PI * away) * 0.4;
    }
    return { k, away };
  };

  // ── Camera: eases between the shots in CAMERA ─────────────────────────
  const shotA = { focus: new THREE.Vector3(), zoom: 1 };
  const shotB = { focus: new THREE.Vector3(), zoom: 1 };
  const focus = new THREE.Vector3();

  // Where a shot looks (in stage coordinates) and how far it zooms in
  const resolveShot = (key, out) => {
    if (key.at === "wide") {
      out.focus.set(L.centre.x, L.centre.y, 0);
      out.zoom = 1;
    } else if (key.at === "hub") {
      out.focus.set(0, L.stackY, 0.5);
      out.zoom = view.hubZoom;
    } else {
      const p = L.cards[key.at];
      out.focus.set(p.x, p.y + (TILE_REACH - TOAST_H / 2) / 2, p.z);
      out.zoom = view.cardZoom;
    }
    out.zoom *= key.zoom;
    return out;
  };

  const placeCamera = (t) => {
    let i = 0;
    while (i < CAMERA.length - 2 && t >= CAMERA[i + 1].t) i++;
    const a = CAMERA[i];
    const b = CAMERA[i + 1];
    const u = eio(seg(t, a.t, b.t));
    resolveShot(a, shotA);
    resolveShot(b, shotB);
    focus.lerpVectors(shotA.focus, shotB.focus, u);
    // Ease the distance, not the zoom, so moves read as a steady dolly
    let distance = lerp(view.dist / shotA.zoom, view.dist / shotB.zoom, u);
    // Card to card: pull back a little mid-flight, like travelling between stops
    if (typeof a.at === "number" && typeof b.at === "number" && a.at !== b.at)
      distance *= 1 + 0.22 * Math.sin(Math.PI * u);
    // On the tour, the cards the camera isn't visiting step back so the one
    // in focus (and the copy beside it) stays clear
    const tour =
      (typeof a.at === "number" ? 1 - u : 0) +
      (typeof b.at === "number" ? u : 0);
    const onHub = (a.at === "hub" ? 1 - u : 0) + (b.at === "hub" ? u : 0);
    CARDS.forEach((_, n) => {
      const focused = (a.at === n ? 1 - u : 0) + (b.at === n ? u : 0);
      L.dim[n] = Math.max(tour * (1 - focused), onHub * 0.5);
    });
    const broken = seg(t, 0, 0.7) * (1 - seg(t, 3.8, 4.4));
    const roll = 0.028 * eio(broken) + lerp(a.roll ?? 0, b.roll ?? 0, u);

    parallax.x += (parallax.tx - parallax.x) * 0.06;
    parallax.y += (parallax.ty - parallax.y) * 0.06;
    pivot.rotation.set(
      -0.11 + lerp(a.pitch, b.pitch, u) + parallax.y,
      lerp(a.yaw, b.yaw, u) + parallax.x,
      0,
    );
    pivot.updateMatrixWorld(true);
    focus.applyMatrix4(world.matrixWorld);
    camera.position.set(focus.x, focus.y, focus.z + distance);
    camera.rotation.set(0, 0, roll);
  };

  const draw = (t, clock) => {
    const chaosClock = Math.min(t, T.freeze);
    const shake = seg(t, 0.5, 1.4) * (t < T.freeze ? 1 : 0);
    const frozen = eo(seg(t, T.freeze, T.freeze + 0.12));

    placeCamera(t);

    // Backdrop and grid
    const bu = backdrop.material.uniforms;
    bu.uProblem.value = eio(seg(t, 0.4, 2.2)) * (1 - eio(seg(t, 3.5, 4.6)));
    bu.uCalm.value = eio(seg(t, 4.1, 8.2)) * (1 - eio(seg(t, 11.35, 11.95)));
    bu.uSeed.value = clock % 7;
    const sk = seg(t, T.sweep, T.sweepEnd);
    const sweepX = lerp(L.bbox.minX - 1.5, L.bbox.maxX + 1.5, sk);
    const sweepOn = Math.sin(Math.PI * sk);
    grid.material.uniforms.uSweepX.value = sweepX;
    grid.material.uniforms.uSweepOn.value = sweepOn;
    sweep.position.x = sweepX;
    sweep.position.y = L.centre.y;
    sweep.material.uniforms.uAlpha.value = sweepOn * 0.16;
    sweep.visible = sweepOn > 0.001;
    motes.material.uniforms.uTime.value = clock;

    // Chaos
    chaos.forEach((mesh) => {
      const u = mesh.material.uniforms;
      u.uClock.value = chaosClock;
      u.uTime.value = t;
      u.uShake.value = shake;
      u.uFreeze.value = frozen;
      mesh.visible = t > 0.4 && t < T.sweepEnd + 0.4;
    });

    // Enquiry routing: which link carries a pulse, which card flashes
    const routes = CARDS.map(() => -1);
    const routedFlash = CARDS.map(() => 0);
    let arrivals = 0;
    ENQUIRIES.forEach((e) => {
      const r = seg(t, e.at + 0.05, e.at + 0.5);
      if (r > 0 && r < 1) routes[e.card] = r;
      routedFlash[e.card] += flash(t, e.at + 0.5, 4);
      arrivals += flash(t, e.at, 5);
    });

    // Cards
    cards.forEach((o, i) => {
      const card = o.card;
      const p = L.cards[i];
      const k = seg(t, card.enter, card.enter + 0.34);
      const pop = back(k);
      const [sx, sy, glowOut] = squash(t, T.away + 0.2 + i * 0.04);
      let jx = 0;
      let jy = 0;
      if (t < T.freeze && t > card.issue) {
        const step = Math.floor(t * 24);
        jx = (hash(step * 1.7 + i * 13) - 0.5) * 0.024 * shake;
        jy = (hash(step * 2.3 + i * 29) - 0.5) * 0.024 * shake;
      }
      o.group.position.set(p.x + jx, p.y + jy + (1 - eo(k)) * 0.4, p.z);
      const s = 0.9 + 0.1 * pop;
      o.group.scale.set(Math.max(s * sx, 1e-4), Math.max(s * sy, 1e-4), 1);
      o.group.visible = k > 0 && sx > 0.002;

      const u = o.body.material.uniforms;
      const fade = 1 - 0.72 * L.dim[i];
      u.uAlpha.value = clamp(k * 3) * fade;
      u.uReveal.value = eio(seg(t, card.fix, card.fix + 0.45));
      u.uFreeze.value = frozen * (1 - seg(t, card.fix, card.fix + 0.4));
      u.uFlash.value = glowOut;
      u.uTime.value = clock;
      let glitch = 0;
      if (card.id === "system" && t < T.freeze && t > card.issue)
        glitch = hash(Math.floor(clock * 6)) > 0.6 ? 1 : 0.12;
      u.uGlitch.value = glitch;

      o.shadow.material.uniforms.uAlpha.value = 0.6 * clamp(k * 2) * fade;
      for (const m of [o.toastBad, o.badgeBad, o.toastGood, o.badgeGood])
        m.material.uniforms.uAlpha.value = fade;
      o.glow.material.uniforms.uAlpha.value =
        (0.14 * seg(t, card.fix, card.fix + 0.45) +
          0.5 * flash(t, card.fix + 0.25, 2.6) +
          0.55 * routedFlash[i]) *
        sy *
        (1 - L.dim[i]);

      // Problem badge and toast: pop in when the issue appears, CRT-off at the fix
      const badIn = back(seg(t, card.issue, card.issue + 0.22));
      const [bx, by, bf] = squash(t, card.fix - 0.08);
      const badFreeze = frozen;
      for (const m of [o.toastBad, o.badgeBad]) {
        size(m, badIn * bx, badIn * by);
        m.material.uniforms.uFreeze.value = badFreeze;
        m.material.uniforms.uFlash.value = bf;
      }
      // Fixed badge and toast
      const goodIn = back(seg(t, card.fix + 0.38, card.fix + 0.6));
      size(o.toastGood, goodIn);
      size(o.badgeGood, goodIn);
    });

    // Tiles
    tiles.forEach((tile) => {
      const land = tile.launch + FLIGHT;
      const { k, away } = tilePos(tile.mesh.position, tile, t);
      const shown = t >= tile.launch && away < 1;
      tile.mesh.visible = shown;
      tile.glow.visible = shown;
      if (!shown) {
        tile.trail.visible = false;
        return;
      }
      // A highlight runs across all twelve platforms once everything is connected
      const order = tile.ci * 3 + tile.j;
      const wave = Math.exp(-(((t - (T.wave + order * 0.08)) / 0.12) ** 2));
      const settle = 0.08 * Math.sin(Math.PI * seg(t, land - 0.04, land + 0.3));
      const sc =
        (lerp(1.6, 1, eo(k)) + settle + 0.07 * wave) * (1 - 0.8 * away);
      size(tile.mesh, sc);
      const dim = 1 - 0.72 * L.dim[tile.ci];
      tile.mesh.material.uniforms.uAlpha.value =
        clamp(k * 6) * (1 - away) * dim;
      tile.mesh.material.uniforms.uFlash.value = 0.12 * wave;
      tile.glow.position.copy(tile.mesh.position);
      tile.glow.position.z -= 0.01;
      size(tile.glow, sc);
      tile.glow.material.uniforms.uAlpha.value =
        (0.95 * flash(t, land, 3.5) +
          0.2 * seg(t, land, land + 0.2) +
          0.75 * wave) *
        (1 - away) *
        dim;

      // Trail: the same flight sampled a little into the past
      const fade = 1 - seg(t, land, land + 0.3);
      tile.trail.visible = fade > 0.001;
      if (tile.trail.visible) {
        tile.samples.forEach((pt, n) =>
          tilePos(pt, tile, Math.max(tile.launch, t - n * 0.017), false),
        );
        const attr = tile.trail.geometry.attributes.position;
        writeRibbon(
          attr.array,
          tile.samples,
          (n) => 0.12 * (1 - n / TRAIL_POINTS),
        );
        attr.needsUpdate = true;
        tile.trail.material.uniforms.uAlpha.value = fade * 0.85;
      }
    });

    // Hub
    const hk = seg(t, T.hubIn, T.hubIn + 0.38);
    const hpop = back(hk);
    const [hx, hy, hFlash] = squash(t, T.away + 0.48);
    hub.scale.set(Math.max(hpop * hx, 1e-4), Math.max(hpop * hy, 1e-4), 1);
    hub.visible = hk > 0 && hx > 0.002;
    const ou = orb.material.uniforms;
    ou.uTime.value = clock;
    ou.uPulse.value = seg(t, T.hubIn + 0.3, T.hubIn + 1.25);
    ou.uFlash.value = arrivals * 0.6 + hFlash * 2;
    hubGlow.material.uniforms.uAlpha.value = 0.3 + arrivals * 0.35 + hFlash;
    hubShadow.material.uniforms.uAlpha.value = 0.85;

    // AI agent chip: idle, then the latest enquiry it routed
    const chipIn = back(seg(t, T.agentIn, T.agentIn + 0.26));
    const [cx, cy] = squash(t, T.away);
    size(chip, chipIn * cx, chipIn * cy);
    const latest = ENQUIRIES.filter((e) => t >= e.at).length;
    chip.material.uniforms.uMap.value = chipMaps[latest] ?? chipMaps[0];

    // Envelopes flying into the hub
    envelopes.forEach((e) => {
      const at = e.enquiry.at;
      const k = seg(t, at - 0.55, at);
      const shown = k > 0 && t < at;
      e.mesh.visible = shown;
      e.glow.visible = shown;
      if (!shown) return;
      bez2(e.mesh.position, e.start, e.ctrl, e.end, eo(k));
      size(e.mesh, lerp(1.4, 0.3, eio(seg(t, at - 0.16, at))));
      e.glow.position.copy(e.mesh.position);
      e.glow.material.uniforms.uAlpha.value = 0.5;
    });

    // Links
    links.forEach((mesh, i) => {
      const u = mesh.material.uniforms;
      const draw =
        eo(seg(t, T.linksIn + i * 0.08, T.linksIn + 0.5 + i * 0.08)) *
        (1 - eio(seg(t, T.away, T.away + 0.25)));
      u.uDraw.value = draw;
      u.uTime.value = clock;
      u.uFlow.value = seg(t, T.linksIn + 0.5, T.linksIn + 0.9);
      u.uRoute.value = routes[i];
      mesh.visible = draw > 0.001;
    });

    renderer.clear();
    renderer.render(backScene, backCam);
    if (view.clip) {
      renderer.setScissorTest(true);
      renderer.setScissor(view.clip.x, view.clip.y, view.clip.w, view.clip.h);
    }
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
  };

  // ── Loop and controls ────────────────────────────────────────────────────
  let t = reducedMotion ? BEATS[REDUCED_BEAT].still : 0;
  let playing = !reducedMotion;
  let visible = true;
  let raf = 0;
  let last = 0;
  let beat = -1;
  let disposed = false;
  const clock0 = performance.now();

  const report = () => {
    const b = beatAt(t);
    if (b !== beat) {
      beat = b;
      onBeat?.(b);
    }
    onProgress?.(b, reducedMotion ? 1 : seg(t, BEATS[b].start, BEATS[b].end));
  };

  const frame = () => {
    if (disposed) return;
    draw(t, (performance.now() - clock0) / 1000);
    report();
  };

  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.1); // never jumps after a stall
    last = now;
    // Story time runs slower after the issues scene (see PACE in heroTimeline)
    t = (t + dt / (t < PACE.from ? 1 : PACE.slow)) % LOOP;
    frame();
    raf = requestAnimationFrame(tick);
  };

  const run = () => {
    if (raf || !playing || !visible || disposed) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && !document.hidden;
    visible ? run() : halt();
  });
  io.observe(root);

  const onVisibility = () => {
    if (document.hidden) halt();
    else run();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    fit();
    if (!raf) frame();
  });
  ro.observe(root);
  ro.observe(stage);

  fit();
  frame();
  run();

  return {
    // Pause freezes everything; play resumes from the same moment
    setPlaying(next) {
      playing = next && !reducedMotion;
      playing ? run() : halt();
    },
    // Jump to the start of a beat (its still when motion is reduced)
    seek(index) {
      const b = BEATS[clamp(index, 0, BEATS.length - 1)];
      t = reducedMotion ? b.still : b.start + 0.001;
      frame();
    },
    // Jump to any moment of the loop (handy for checking a single frame)
    setTime(value) {
      t = clamp(value, 0, LOOP - 0.001);
      frame();
    },
    dispose() {
      disposed = true;
      halt();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointermove", onPointer);
      root.removeEventListener("pointerleave", onLeave);
      const geometries = new Set();
      const materials = new Set();
      [scene, backScene].forEach((s) =>
        s.traverse((obj) => {
          if (obj.geometry) geometries.add(obj.geometry);
          if (obj.material) materials.add(obj.material);
        }),
      );
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
};
