// /utils/excelScene/excelTimeline.js
// All timing, layout and story data for the Excel hub hero.
// Plain module (no three.js import) so the server hero can read BEATS and the
// client scene can call storyAt(t) every frame.
//
// Story (28 s loop, real time):
//   0–4.0      Issues: four broken workbooks on a staircase. Red chips pile up
//              faster and faster, then everything freezes and drains to grey.
//   4.0–21.6   The climb: the camera cranes up the staircase, one step per fix.
//              Two service tiles dock on each workbook, then the signature
//              "cell flip" turns the broken sheet into the fixed one, cell by
//              cell, like a split-flap board.
//   21.6–28    Future-proof: links rise from every workbook to a small
//              Microsoft 365 chip, the eight tiles gather into a ribbon panel
//              in front, then everything switches off and the loop restarts.
//
// Units: 1 world unit = 100 design px in the canvas textures.

// ── Sizes ──────────────────────────────────────────────────────────────────
export const CARD = { w: 3.6, h: 2.7 };
export const TILE = { w: 1.5, h: 1.2 };
export const CHIP = { w: 1.8, h: 0.34 }; // red error chips
export const HUB = { w: 2.1, h: 0.7 }; // Microsoft 365 chip
const DOCK_GAP = 0.12;
const RIBBON_GAP = 0.18;
export const FOV = 26;

// ── Timing ─────────────────────────────────────────────────────────────────
export const LOOP = 28;
export const T = {
  freeze: 3.4, // chips stop, colour drains
  tour: 4.0, // first camera move
  stop: 4.4, // seconds per staircase step
  connected: 21.6,
  links: [22.0, 22.9],
  wideHold: [22.8, 23.6],
  ribbon: [23.6, 24.5],
  fold: [26.8, 27.6],
};
const stopStart = (i) => T.tour + i * T.stop;

// One caption and one step button per beat (read by the server hero too)
export const BEATS = [
  { label: "Issues", start: 0, end: 4.0 },
  { label: "Upgrade", start: 4.0, end: 8.4 },
  { label: "Migrate", start: 8.4, end: 12.8 },
  { label: "Connect", start: 12.8, end: 17.2 },
  { label: "Secure", start: 17.2, end: 21.6 },
  { label: "Future-proof", start: 21.6, end: LOOP },
];

// Where each step button jumps to (just after the camera arrives)
export const BEAT_JUMP = [0.9, 4.8, 9.2, 13.6, 18.0, 22.6];

// One still per beat when the visitor prefers reduced motion
export const STILLS = [3.2, 8.2, 12.6, 17.0, 21.4, 25.6];

export const beatAt = (t) => {
  const i = BEATS.findIndex((b) => t >= b.start && t < b.end);
  return i < 0 ? BEATS.length - 1 : i;
};

// ── Story content drawn into the canvas (see excelTextures.js) ─────────────
export const GROUPS = ["Upgrade", "Migrate", "Connect", "Secure"];

// Two service tiles per workbook, in staircase order
export const TILES = [
  { card: 0, name: "Workbook upgrade", glyph: "upgrade" },
  { card: 0, name: "64-bit VBA", glyph: "code" },
  { card: 1, name: "OneDrive", glyph: "cloud" },
  { card: 1, name: "SharePoint", glyph: "sites" },
  { card: 2, name: "Power Query", glyph: "funnel" },
  { card: 2, name: "Azure SQL", glyph: "database" },
  { card: 3, name: "Entra ID", glyph: "key" },
  { card: 3, name: "Sensitivity labels", glyph: "tag" },
];

// Red chips that pile up on each broken workbook
export const CHIP_LABELS = [
  ["Compatibility Mode", "Compile error", "Row limit reached"],
  ["Locked for editing", "Read-only", "Which copy?"],
  ["#REF!", "Link broken", "Password in file"],
  ["Anyone can edit", "No audit trail", "Saved on a laptop"],
];

// ── Small maths helpers ────────────────────────────────────────────────────
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lin = (t, a, b) => clamp01((t - a) / (b - a));
export const mix = (a, b, p) => a + (b - a) * p;
export const ease = (p) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
export const prog = (t, a, b) => ease(lin(t, a, b));
// Snap in with one small overshoot
export const snap = (p) => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};
// Repeatable pseudo-random number in 0..1
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (a, b, v) => {
  const p = clamp01((v - a) / (b - a));
  return p * p * (3 - 2 * p);
};

// "CRT-off": squash to a line, then to a point, with a brief flash
export const crt = (p) => {
  if (p <= 0) return { sx: 1, sy: 1, flash: 0, on: 1 };
  if (p >= 1) return { sx: 0, sy: 0, flash: 0, on: 0 };
  if (p < 0.55) {
    const q = ease(p / 0.55);
    return { sx: 1, sy: mix(1, 0.025, q), flash: q * 0.7, on: 1 };
  }
  const q = ease((p - 0.55) / 0.45);
  return { sx: mix(1, 0, q), sy: 0.025, flash: 0.7 * (1 - q), on: 1 };
};

// ── Layout ─────────────────────────────────────────────────────────────────
// 0 = landscape staircase rising up and to the right, receding into depth
//     (wide tablet stages).
// 1 = portrait tower zigzagging upwards (the tall desktop stage beside the
//     copy, square stages and phones).
// Blends on the stage's aspect and its width, so a square 350 px phone stage
// still gets the tall layout. The blend band is narrow on purpose: halfway
// layouts would dock tiles over their own card.
export const portraitness = (aspect, width) =>
  clamp01(Math.max(smooth(1.34, 1.2, aspect), smooth(560, 470, width)));

// Rotate an (x, y) offset about the y axis by yaw, returning [x, z]
const yawOffset = (x, yaw) => [x * Math.cos(yaw), -x * Math.sin(yaw)];

// Bounds helper for camera boxes
const bounds = (rects) => {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let z = 0;
  rects.forEach((r) => {
    x0 = Math.min(x0, r.x - r.w / 2);
    x1 = Math.max(x1, r.x + r.w / 2);
    y0 = Math.min(y0, r.y - r.h / 2);
    y1 = Math.max(y1, r.y + r.h / 2);
    z += r.z;
  });
  return {
    c: [(x0 + x1) / 2, (y0 + y1) / 2, z / rects.length],
    w: x1 - x0,
    h: y1 - y0,
  };
};

export const layout = (k) => {
  // Cards
  const cards = [0, 1, 2, 3].map((i) => {
    const land = { x: (i - 1.5) * 5.4, y: (i - 1.5) * 2.1, z: (1.5 - i) * 1.6, yaw: -0.12 };
    const side = i % 2 === 0 ? -1 : 1;
    const port = { x: side * 0.5, y: (i - 1.5) * 4.55, z: (1.5 - i) * 1.0, yaw: -side * 0.1 };
    return {
      x: mix(land.x, port.x, k),
      y: mix(land.y, port.y, k),
      z: mix(land.z, port.z, k),
      yaw: mix(land.yaw, port.yaw, k),
    };
  });

  // Docks: beside the card on wide stages, below it on narrow ones
  const dockOffset = (j) => {
    const land = [CARD.w / 2 + DOCK_GAP + TILE.w / 2, (0.5 - j) * (TILE.h + 0.1)];
    const port = [(j - 0.5) * (TILE.w + 0.1), -(CARD.h / 2 + DOCK_GAP + TILE.h / 2)];
    return [mix(land[0], port[0], k), mix(land[1], port[1], k)];
  };
  const docks = TILES.map((tile, n) => {
    const card = cards[tile.card];
    const [ox, oy] = dockOffset(n % 2);
    const [dx, dz] = yawOffset(ox, card.yaw);
    return { x: card.x + dx, y: card.y + oy, z: card.z + dz + 0.04, yaw: card.yaw };
  });

  // Microsoft 365 chip above the top step
  const top = cards[3];
  const hub = { x: top.x, y: top.y + CARD.h / 2 + 1.25, z: top.z };

  // Ribbon panel in front: 4 × 2 on wide stages, 2 × 4 on narrow ones
  const cols = k < 0.5 ? 4 : 2;
  const rows = 8 / cols;
  const ribbonCentre = { x: mix(0, 0, k), y: mix(0.2, 0.3, k), z: mix(4.2, 3.4, k) };
  const ribbon = TILES.map((tile, n) => {
    const col = cols === 4 ? tile.card : n % 2;
    const row = cols === 4 ? n % 2 : tile.card;
    return {
      x: ribbonCentre.x + (col - (cols - 1) / 2) * (TILE.w + RIBBON_GAP),
      y: ribbonCentre.y - (row - (rows - 1) / 2) * (TILE.h + RIBBON_GAP),
      z: ribbonCentre.z,
      yaw: 0,
    };
  });
  const gridW = cols * TILE.w + (cols - 1) * RIBBON_GAP;
  const gridH = rows * TILE.h + (rows - 1) * RIBBON_GAP;
  const hubRibbon = {
    x: ribbonCentre.x,
    y: ribbonCentre.y + gridH / 2 + 0.24 + HUB.h / 2,
    z: ribbonCentre.z + 0.02,
  };
  const panel = {
    x: ribbonCentre.x,
    y: ribbonCentre.y + (0.24 + HUB.h) / 2,
    z: ribbonCentre.z - 0.06,
    w: gridW + 0.5,
    h: gridH + 0.24 + HUB.h + 0.5,
  };

  // Link end points: top centre of each card up to the hub's base
  const links = cards.map((card) => ({
    from: [card.x, card.y + CARD.h / 2, card.z - 0.02],
    to: [hub.x, hub.y - HUB.h / 2, hub.z - 0.02],
  }));

  // ── Camera boxes ──
  const cardRect = (c) => ({ x: c.x, y: c.y, z: c.z, w: CARD.w, h: CARD.h });
  const tileRect = (d) => ({ x: d.x, y: d.y, z: d.z, w: TILE.w, h: TILE.h });

  // Opening shot. Landscape: the whole staircase. Portrait: a low angle on the
  // lower steps with the upper ones receding above, so the first cards read big.
  const estAll = bounds(cards.map(cardRect));
  const estLow = {
    c: [estAll.c[0], mix(cards[0].y, cards[3].y, 0.36), mix(cards[0].z, cards[3].z, 0.36)],
    w: CARD.w + 1.2,
    h: 9.4,
  };
  // (the landscape target sits a little low so the near, lower steps don't
  // crowd the bottom edge of the stage)
  const estWide = [estAll.c[0], estAll.c[1] - 1.1, estAll.c[2]];
  const est = {
    c: estWide.map((v, i) => mix(v, estLow.c[i], k)),
    w: mix(estAll.w * 0.88, estLow.w, k),
    h: mix(estAll.h, estLow.h, k),
  };
  // Connected shot. Landscape: everything. Portrait: the whole tower would be
  // tiny, so frame the top two steps and the chip, links rising from below.
  const hubRect = { ...hub, w: HUB.w, h: HUB.h };
  const wideAll = bounds([...cards.map(cardRect), ...docks.map(tileRect), hubRect]);
  const wideTop = bounds([
    cardRect(cards[2]),
    cardRect(cards[3]),
    ...docks.slice(4).map(tileRect),
    hubRect,
  ]);
  const wide = {
    c: wideAll.c.map((v, i) => mix(v, wideTop.c[i], k)),
    w: mix(wideAll.w, wideTop.w, k),
    h: mix(wideAll.h, wideTop.h, k),
  };
  const cardShots = cards.map((card, i) =>
    bounds([cardRect(card), tileRect(docks[i * 2]), tileRect(docks[i * 2 + 1])]),
  );
  const ribbonBox = bounds([{ ...panel, w: panel.w, h: panel.h }]);

  // Each staircase step gets its own angle; the tilt straightens as we climb
  const stopAngles = [
    { yaw: -0.2, pitch: -0.09, roll: 0.02 },
    { yaw: 0.16, pitch: 0.05, roll: 0.012 },
    { yaw: -0.1, pitch: -0.03, roll: 0.005 },
    { yaw: 0.18, pitch: 0.07, roll: 0 },
  ];

  const shots = {
    est: { ...est, yaw: mix(-0.16, -0.12, k), pitch: mix(-0.11, -0.3, k), roll: 0.035, margin: 1.06 },
    cards: cardShots.map((box, i) => ({ ...box, ...stopAngles[i], margin: 1.08 })),
    wide: { ...wide, yaw: 0.1, pitch: 0.08, roll: 0, margin: 1.05 },
    ribbon: { ...ribbonBox, yaw: 0, pitch: 0.03, roll: 0, margin: 1.06 },
  };

  return { k, cards, docks, hub, hubRibbon, panel, ribbon, links, shots, cols };
};

// Blend two shots; `lift` pulls the camera back mid-move so it reads as travel
const blendShot = (a, b, p, lift = 0) => {
  const out = {
    c: [mix(a.c[0], b.c[0], p), mix(a.c[1], b.c[1], p), mix(a.c[2], b.c[2], p)],
    w: mix(a.w, b.w, p),
    h: mix(a.h, b.h, p),
    yaw: mix(a.yaw, b.yaw, p),
    pitch: mix(a.pitch, b.pitch, p),
    roll: mix(a.roll, b.roll, p),
    margin: mix(a.margin, b.margin, p),
  };
  const bump = 1 + lift * Math.sin(Math.PI * p);
  out.w *= bump;
  out.h *= bump;
  return out;
};

// ── Story state at time t ──────────────────────────────────────────────────
// Pure function of t and the layout, so pause, seek, looping and still frames
// all come for free.
export const storyAt = (rawT, L) => {
  const t = ((rawT % LOOP) + LOOP) % LOOP;
  const { shots } = L;

  // Camera and which cards are in focus
  let shot = shots.est;
  let focus = [1, 1, 1, 1];
  const tourEnd = stopStart(4);

  if (t >= T.tour && t < tourEnd) {
    const i = Math.min(3, Math.floor((t - T.tour) / T.stop));
    const p = prog(t, stopStart(i), stopStart(i) + 1.0);
    const from = i === 0 ? shots.est : shots.cards[i - 1];
    shot = blendShot(from, shots.cards[i], p, 0.26);
    focus = [0, 1, 2, 3].map((c) => {
      if (c === i) return 1;
      if (i === 0) return 1 - p; // leaving the establishing shot
      return c === i - 1 ? 1 - p : 0;
    });
  } else if (t >= tourEnd && t < T.ribbon[0]) {
    const p = prog(t, T.connected, T.wideHold[0]);
    shot = blendShot(shots.cards[3], shots.wide, p);
    focus = [0, 1, 2, 3].map((c) => (c === 3 ? 1 : p));
  } else if (t >= T.ribbon[0] && t < T.fold[0]) {
    const p = prog(t, T.ribbon[0], T.ribbon[1]);
    shot = blendShot(shots.wide, shots.ribbon, p);
    focus = [1, 1, 1, 1].map(() => 1 - p);
  } else if (t >= T.fold[0]) {
    const p = prog(t, T.fold[0], LOOP);
    shot = blendShot(shots.ribbon, shots.est, p);
    focus = [0, 0, 0, 0];
  }

  const frozen = t >= T.freeze;
  const grey = prog(t, T.freeze, T.freeze + 0.5);

  // Cards
  const cards = L.cards.map((card, c) => {
    const s = stopStart(c);
    const appear = snap(lin(t, 0.05 + c * 0.12, 0.5 + c * 0.12));
    const off = crt(lin(t, T.fold[0] + c * 0.05, T.fold[0] + 0.45 + c * 0.05));
    // Stepped tremble while broken, never a smooth drift; stops at the freeze
    const step = Math.floor(t * 14);
    const tremble = frozen ? 0 : 0.016;
    return {
      x: card.x + (hash(step + c * 17) - 0.5) * tremble,
      y: card.y + (hash(step * 1.3 + c * 31) - 0.5) * tremble,
      z: card.z,
      yaw: card.yaw,
      sx: appear * off.sx,
      sy: appear * off.sy,
      flash: off.flash,
      flip: prog(t, s + 1.45, s + 2.45),
      alpha: off.on * (0.3 + 0.7 * focus[c]),
      visible: appear > 0 && off.on > 0,
    };
  });

  // Tiles: fly in and dock, then gather into the ribbon
  const gather = (n) => prog(t, T.ribbon[0] + n * 0.05, T.ribbon[1] + n * 0.05);
  const tiles = TILES.map((tile, n) => {
    const s = stopStart(tile.card) + 0.6 + (n % 2) * 0.15;
    const inP = lin(t, s, s + 0.65);
    const fly = snap(inP);
    const dock = L.docks[n];
    const rib = L.ribbon[n];
    const g = gather(n);
    // Arrive from below and in front of the dock
    const fromY = dock.y - 2.2;
    const fromZ = dock.z + 2.4;
    let x = dock.x;
    let y = mix(fromY, dock.y, ease(inP));
    let z = mix(fromZ, dock.z, ease(inP));
    let yaw = dock.yaw;
    if (g > 0) {
      x = mix(dock.x, rib.x, g);
      y = mix(dock.y, rib.y, g);
      z = mix(dock.z, rib.z, g) + Math.sin(Math.PI * g) * 0.9;
      yaw = mix(dock.yaw, 0, g);
    }
    const off = crt(lin(t, T.fold[0] + 0.1 + n * 0.03, T.fold[0] + 0.5 + n * 0.03));
    const wideOrRibbon = t >= T.connected;
    const dim = wideOrRibbon ? 1 : 0.35 + 0.65 * focus[tile.card];
    return {
      x,
      y,
      z,
      yaw,
      sx: fly * off.sx,
      sy: fly * off.sy,
      flash: off.flash,
      alpha: off.on * dim,
      visible: fly > 0 && off.on > 0,
    };
  });

  // Microsoft 365 chip: appears above the top step, then heads the ribbon
  const hubIn = snap(lin(t, 22.0, 22.45));
  const hubMove = prog(t, T.ribbon[0] + 0.1, T.ribbon[1] + 0.1);
  const hubOff = crt(lin(t, T.fold[0] + 0.2, T.fold[0] + 0.6));
  const hub = {
    x: mix(L.hub.x, L.hubRibbon.x, hubMove),
    y: mix(L.hub.y, L.hubRibbon.y, hubMove),
    z: mix(L.hub.z, L.hubRibbon.z, hubMove) + Math.sin(Math.PI * hubMove) * 0.6,
    sx: hubIn * hubOff.sx,
    sy: hubIn * hubOff.sy,
    flash: hubOff.flash,
    alpha: hubOff.on,
    visible: hubIn > 0 && hubOff.on > 0,
  };

  // Ribbon backing panel
  const panelIn = snap(lin(t, T.ribbon[1] - 0.3, T.ribbon[1] + 0.2));
  const panelOff = crt(lin(t, T.fold[0] + 0.25, T.fold[0] + 0.7));
  const panel = {
    sx: panelIn * panelOff.sx,
    sy: panelIn * panelOff.sy,
    flash: panelOff.flash,
    alpha: panelOff.on,
    visible: panelIn > 0 && panelOff.on > 0,
  };

  // Links up to the chip, with data pulses rising along them
  const linkDraw = prog(t, T.links[0], T.links[1]);
  const linkAlpha =
    (t < T.ribbon[0] ? 1 : mix(1, 0.25, prog(t, T.ribbon[0], T.ribbon[1]))) *
    (1 - prog(t, T.fold[0], T.fold[0] + 0.4));

  return {
    t,
    beat: beatAt(t),
    shot,
    grey,
    frozen,
    cards,
    tiles,
    hub,
    panel,
    links: { draw: linkDraw, alpha: linkAlpha, pulse: prog(t, 22.5, 22.9) },
  };
};

// ── Red chips (instanced) ──────────────────────────────────────────────────
// Built once per layout: positions scattered over each card, birth times that
// bunch up (sqrt) so chips pile on faster and faster, and a switch-off time
// just before that card's fix.
export const CHIPS_PER_CARD = 7;
export const chipInstances = (L) => {
  const total = CHIPS_PER_CARD * 4;
  return Array.from({ length: total }, (_, n) => {
    const c = n % 4;
    const card = L.cards[c];
    const k = Math.floor(n / 4);
    const rx = (hash(n * 3.1 + 1) - 0.5) * (CARD.w - CHIP.w * 0.7);
    const ry = (hash(n * 7.7 + 2) - 0.5) * (CARD.h - 0.5);
    const [dx, dz] = yawOffset(rx, card.yaw);
    return {
      card: c,
      x: card.x + dx,
      y: card.y + ry,
      z: card.z + dz + 0.08 + k * 0.004,
      yaw: card.yaw,
      label: c * 3 + (k % 3),
      birth: 0.7 + 2.55 * Math.sqrt(n / (total - 1)),
      death: stopStart(c) + 1.15 + hash(n) * 0.2,
      seed: hash(n * 11.3),
    };
  });
};

// ── Camera fitting ─────────────────────────────────────────────────────────
// Distance that frames a w × h box in a stage of the given aspect
export const fitDistance = (shot, aspect) => {
  const tanHalf = Math.tan(((FOV / 2) * Math.PI) / 180);
  const byH = shot.h / 2 / tanHalf;
  const byW = shot.w / 2 / (tanHalf * aspect);
  return Math.max(byH, byW) * shot.margin;
};
