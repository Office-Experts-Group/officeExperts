// app/services/microsoft-word/document-rebranding-services/(heroScene)/documentRebrandingTimeline.js
// Story, timing, layout and camera for the Document Rebranding hero.
// Plain module: no three.js and no DOM, so the client component can import BEATS
// for the step labels without pulling three.js into the first bundle.
// Everything here is a pure function of time, which gives pause, seek, looping
// and reduced-motion stills for free.
//
// Story in three long scenes:
//   1. Off brand (0–7 s): five documents that should share one brand pop into a
//      messy pile. Each carries a slightly different logo, and some use the wrong
//      colours or fonts. The camera starts in macro on a stretched logo and pulls
//      out as red chips pile up faster and faster. Freeze: colour drains to grey.
//   2. Rebrand (7–17 s): the pile lines up in a row and the camera trucks along it.
//      A tracing sheet carrying the new brand slides over each page out of register,
//      its corner marks line up, it presses down and the page locks to the brand.
//      Colour returns only where a fix lands. One deliverable tile docks per page.
//   3. On brand (17–24 s): the rebranded set settles into a 3 + 2 arrangement flat
//      to camera with every tile readable, then everything switches off (CRT-off)
//      and the camera returns to the opening macro shot for a seamless loop.

// ── Timing (real seconds) ───────────────────────────────────────────────────
// Longer scenes than the playbook's 16–22 s guide, as requested: three beats with
// generous holds so each change is readable before the camera moves on.
export const LOOP = 24;
const FREEZE = 6.2; // tremble stops, colour drains
const FIX = 7.0; // pile starts lining up
const PAYOFF = 17.0; // row settles into the final set
const FOLD = 22.6; // CRT-off begins

export const FOV = 26;

// ── Sizes in world units (100 design px = 1 unit) ───────────────────────────
export const DOC_W = 1.6;
export const DOC_H = 2.26; // A4 proportions
export const TILE_W = 1.6;
export const TILE_H = 0.74;
export const DOC_COUNT = 5;

// When the tracing sheet locks onto each page (one every 1.55 s)
export const LOCKS = [9.2, 10.75, 12.3, 13.85, 15.4];

// When each page pops into the pile. Page 1 (the stretched logo) comes first
// because the opening macro shot sits on it.
const APPEAR = [0.5, 0.12, 1.0, 0.8, 1.25];

// Step buttons and captions. `jump` is just after the camera arrives (what a
// step button seeks to) and `still` is the frame shown with reduced motion.
export const BEATS = [
  { label: "Off brand", start: 0, end: FIX, jump: 0.3, still: 5.9 },
  { label: "Rebrand", start: FIX, end: PAYOFF, jump: 8.5, still: 11.4 },
  { label: "On brand", start: PAYOFF, end: LOOP, jump: 18.6, still: 20.5 },
];

// Problem chips: label, anchor in the pile, and which page it trembles with.
// Anchors sit in gaps around the pile, clear of the logos they describe.
export const CHIPS = [
  { label: "Logo stretched", x: -0.45, y: 1.93 },
  { label: "Old logo", x: -2.35, y: 1.86 },
  { label: "Wrong blue", x: 1.6, y: 1.62 },
  { label: "Off-brand colours", x: 2.95, y: 0.2 },
  { label: "Pixelated logo", x: -2.6, y: -0.2 },
  { label: "Wrong font", x: -1.0, y: -2.0 },
  { label: "Footer out of date", x: 1.05, y: -2.0 },
  { label: "Which version?", x: 2.8, y: -0.95 },
];

// Square-root spacing: chips arrive faster and faster ("generated accumulation")
const CHIP_TIMES = CHIPS.map((_, k) => 1.0 + 4.7 * Math.sqrt(k / CHIPS.length));

// Messy pile: centre, rotation and draw order (0 = back). Back pages show their
// tops above the front pages, so every logo stays visible.
const PILE = [
  { x: -1.6, y: 0.35, r: 0.1, order: 0 },
  { x: -0.2, y: 0.55, r: -0.06, order: 2 },
  { x: 1.45, y: 0.25, r: 0.12, order: 1 },
  { x: -0.9, y: -0.55, r: -0.14, order: 4 },
  { x: 0.85, y: -0.6, r: 0.05, order: 3 },
];

// ── Easing helpers (shared shape across heroes) ─────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => x * x * (3 - 2 * x);
export const easeInOut = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeIn = (x) => x * x * x;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
export const bump = (x) => Math.sin(Math.PI * clamp01(x));

// One small overshoot, then settle (ease-out-back)
export const snap = (x) => {
  const c = 1.2;
  const u = x - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

// Deterministic 0..1 noise used for the stepped tremble
export const hash = (n) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

// CRT-off: squash to a line, then to a point, with a brief flash
export const crtOff = (x) => {
  if (x <= 0) return { sx: 1, sy: 1, flash: 0, alpha: 1 };
  const sy = lerp(1, 0.03, easeIn(seg(x, 0, 0.55)));
  const sx = lerp(1, 0, easeIn(seg(x, 0.55, 1)));
  return { sx, sy, flash: bump(seg(x, 0.4, 0.8)) * 0.8, alpha: x >= 1 ? 0 : 1 };
};

// ── Beats ───────────────────────────────────────────────────────────────────
export const beatAt = (t) => {
  for (let i = BEATS.length - 1; i >= 0; i -= 1) {
    if (t >= BEATS[i].start) return i;
  }
  return 0;
};

// ── Layout ──────────────────────────────────────────────────────────────────
// n blends from 0 (roomy stage) to 1 (narrow phone stage). Narrow stages pull
// the pile and chips in, and shrink the pages in the final set so the tiles
// stay readable.
export const layout = (n) => {
  const pileScale = lerp(1, 0.86, n);
  const pile = PILE.map((p) => ({
    x: p.x * pileScale,
    y: p.y * pileScale,
    r: p.r,
    order: p.order,
    z: p.order * 0.04,
  }));
  const chips = CHIPS.map((c) => ({ x: c.x * lerp(1, 0.72, n), y: c.y * lerp(1, 0.92, n) }));

  // Row for the rebrand truck: each unit is a tile above its page
  const rowGap = 2.0;
  const rowUnitH = DOC_H + 0.2 + TILE_H;
  const row = Array.from({ length: DOC_COUNT }, (_, i) => ({ x: (i - 2) * rowGap }));
  const rowTileY = rowUnitH / 2 - TILE_H / 2;
  const rowDocY = rowUnitH / 2 - TILE_H - 0.2 - DOC_H / 2;

  // Final 3 + 2 set. Pages shrink on narrow stages; tiles keep their size.
  const finalScale = lerp(1, 0.56, n);
  const unitH = DOC_H * finalScale + 0.2 + TILE_H;
  const rowY = (unitH + 0.3) / 2;
  const spots = [
    [-1.9, rowY],
    [0, rowY],
    [1.9, rowY],
    [-0.95, -rowY],
    [0.95, -rowY],
  ];
  const final = spots.map(([x, uy]) => ({
    x,
    tileY: uy + unitH / 2 - TILE_H / 2,
    docY: uy + unitH / 2 - TILE_H - 0.2 - (DOC_H * finalScale) / 2,
  }));

  // Camera shots: boxes framed from a direction, so one list works at every width
  const shots = {
    // Extreme close-up on page 1's stretched logo and its chip
    macro: { c: [pile[1].x - 0.2, pile[1].y + 0.9, 0], w: 2.7, h: 1.85, yaw: 0.1, pitch: 0.04 },
    // The whole pile with every chip
    pile: { c: [0.25 * pileScale, 0, 0], w: 7.2 * lerp(1, 0.9, n), h: 4.5, yaw: -0.06, pitch: 0.08 },
    // Two units at a time while trucking along the row
    rowA: { c: [row[0].x + rowGap / 2, 0, 0], w: 3.8, h: rowUnitH + 0.25, yaw: 0.16, pitch: 0.03 },
    rowB: { c: [row[3].x + rowGap / 2, 0, 0], w: 3.8, h: rowUnitH + 0.25, yaw: -0.14, pitch: 0.03 },
    // The finished set, flat to camera
    final: { c: [0, 0, 0], w: 3 * TILE_W + 0.6, h: unitH * 2 + 0.3, yaw: 0, pitch: 0.02 },
  };

  return { n, pile, chips, row, rowTileY, rowDocY, final, finalScale, shots };
};

// ── Camera ──────────────────────────────────────────────────────────────────
// [time, shot, mode]. Two keys with the same shot are a hold (slow push-in).
// Different shots are a travel with a slight pull-back mid-way, except "truck",
// which glides sideways without pulling back. The last key matches the first.
const CAM = [
  [0, "macro"],
  [2.4, "macro"],
  [4.2, "pile"],
  [FIX, "pile"],
  [8.4, "rowA"],
  [15.6, "rowB", "truck"],
  [PAYOFF, "rowB"],
  [18.4, "final"],
  [FOLD, "final"],
  [LOOP, "macro"],
];

// Push factor at each key: a hold ends 3.5% closer than it started
const PUSH = CAM.map((key, i) => (i > 0 && CAM[i - 1][1] === key[1] ? 0.965 : 1));

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.08) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
};

const lerpShot = (a, b, k) => ({
  c: [lerp(a.c[0], b.c[0], k), lerp(a.c[1], b.c[1], k), lerp(a.c[2], b.c[2], k)],
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  yaw: lerp(a.yaw, b.yaw, k),
  pitch: lerp(a.pitch, b.pitch, k),
});

export const cameraAt = (t, L, aspect) => {
  let i = 0;
  while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i += 1;
  const [t0, s0] = CAM[i];
  const [t1, s1, mode] = CAM[i + 1];
  const raw = seg(t, t0, t1);
  const hold = s0 === s1;

  // Holds push in linearly; travels ease; trucks ease gently with no pull-back
  const k = hold ? raw : mode === "truck" ? smooth(raw) : easeInOut(raw);
  const shot = lerpShot(L.shots[s0], L.shots[s1], k);
  const push = lerp(PUSH[i], PUSH[i + 1], k);
  const pull = hold || mode === "truck" ? 1 : 1 + 0.16 * bump(raw);
  const dist = fitShot(shot, aspect) * push * pull;

  // Disorder tilt during the problem: eases in from the loop start (so the grid
  // never jumps at the seam) and straightens through the freeze
  const roll = -0.045 * smooth(seg(t, 0, 1.2)) * (1 - smooth(seg(t, FREEZE, FIX + 0.6)));

  const dir = [
    Math.sin(shot.yaw) * Math.cos(shot.pitch),
    Math.sin(shot.pitch),
    Math.cos(shot.yaw) * Math.cos(shot.pitch),
  ];
  return {
    pos: [shot.c[0] + dir[0] * dist, shot.c[1] + dir[1] * dist, shot.c[2] + dir[2] * dist],
    target: shot.c,
    roll,
  };
};

// ── Story state ─────────────────────────────────────────────────────────────

// Elements the camera isn't visiting fade back during the truck
const focusFor = (x, camX, t, floor) => {
  const near = 1 - smooth(clamp01((Math.abs(x - camX) - 2.0) / 1.0));
  const inTruck = smooth(seg(t, FIX + 1.0, FIX + 1.5)) * (1 - smooth(seg(t, PAYOFF, PAYOFF + 0.8)));
  return lerp(1, lerp(floor, 1, near), inTruck);
};

const docState = (i, t, L, camX) => {
  const p = L.pile[i];
  const a = seg(t, APPEAR[i], APPEAR[i] + 0.45);
  const pop = a <= 0 ? 0 : snap(a);

  let x = p.x;
  let y = p.y;
  let rot = p.r;
  let z = p.z;

  // Stepped tremble that grows with the chaos and stops dead at the freeze
  if (t < FREEZE) {
    const chaos = smooth(seg(t, 0.6, FREEZE));
    const step = Math.floor(t * 14);
    x += (hash(i * 31 + step) - 0.5) * 0.06 * chaos;
    y += (hash(i * 17 + step + 3) - 0.5) * 0.06 * chaos;
    rot += (hash(i * 7 + step + 11) - 0.5) * 0.05 * chaos;
  }

  // Pile → row, with a small lift towards camera on the way
  const kRow = easeInOut(seg(t, FIX + i * 0.08, FIX + 1.2 + i * 0.08));
  x = lerp(x, L.row[i].x, kRow);
  y = lerp(y, L.rowDocY, kRow);
  rot = lerp(rot, 0, kRow);
  z = lerp(z, 0, kRow) + 0.3 * bump(kRow);

  // Row → final set
  const kFin = easeInOut(seg(t, PAYOFF + i * 0.07, PAYOFF + 1.2 + i * 0.07));
  x = lerp(x, L.final[i].x, kFin);
  y = lerp(y, L.final[i].docY, kFin);
  z += 0.25 * bump(kFin);
  const scale = lerp(1, L.finalScale, kFin);

  const crt = crtOff(seg(t, FOLD + i * 0.1, FOLD + 0.55 + i * 0.1));
  const lock = smooth(seg(t, LOCKS[i], LOCKS[i] + 0.3));

  return {
    x,
    y,
    z,
    rot,
    sx: scale * pop * crt.sx,
    sy: scale * pop * crt.sy,
    visible: pop > 0 && crt.alpha > 0,
    opacity: focusFor(x, camX, t, 0.3),
    lock,
    // Brief flash as the page locks, plus the CRT-off flash
    flash: bump(seg(t, LOCKS[i], LOCKS[i] + 0.45)) * 0.35 + crt.flash,
    // Corner registration marks wait on every unfixed page in the row
    marks: smooth(seg(t, FIX + 0.6, FIX + 1.2)) * (1 - lock),
    order: kRow > 0.5 ? 5 + i : p.order,
    kFin,
  };
};

// The tracing sheet: one sheet that travels from page to page
const overlayState = (t, L) => {
  for (let j = 0; j < LOCKS.length; j += 1) {
    const u = t - LOCKS[j];
    if (u < -1.1 || u > 0.45) continue;
    const k = easeInOut(seg(u, -0.9, 0)); // slide into register
    const off = 1 - k;
    const sign = j % 2 ? -1 : 1;
    const press = smooth(seg(u, -0.15, 0.05)); // sheet presses onto the page
    return {
      visible: true,
      target: j,
      x: L.row[j].x + off * 0.38 * sign,
      y: L.rowDocY + off * 0.24,
      z: 0.22 * off + 0.05 * (1 - press) + 0.01,
      rot: off * -0.08 * sign,
      scale: 1 + off * 0.05,
      alpha: seg(u, -1.1, -0.85) * (1 - seg(u, 0.22, 0.45)),
      reg: k,
    };
  }
  return { visible: false };
};

const tileState = (i, t, L, doc, camX) => {
  const k = seg(t, LOCKS[i] + 0.05, LOCKS[i] + 0.8);
  if (k <= 0) return { visible: false };
  const dockX = lerp(L.row[i].x, L.final[i].x, doc.kFin);
  const dockY = lerp(L.rowTileY, L.final[i].tileY, doc.kFin);
  const sign = i % 2 ? -1 : 1;
  // Starts in front of the camera, slightly scaled up, and docks with one overshoot
  const s = snap(k);
  const crt = crtOff(seg(t, FOLD + i * 0.1, FOLD + 0.55 + i * 0.1));
  const grow = lerp(1.45, 1, easeOut(k));
  return {
    visible: crt.alpha > 0,
    x: lerp(dockX + 0.5 * sign, dockX, s),
    y: lerp(dockY + 0.9, dockY, s),
    z: lerp(2.6, 0.12, s),
    sx: grow * crt.sx,
    sy: grow * crt.sy,
    opacity: smooth(seg(k, 0, 0.35)) * focusFor(dockX, camX, t, 0.35),
    bright: bump(seg(t, LOCKS[i] + 0.65, LOCKS[i] + 1.05)),
    flash: crt.flash,
  };
};

const chipState = (k, t, L) => {
  const born = CHIP_TIMES[k];
  const a = seg(t, born, born + 0.3);
  if (a <= 0) return { visible: false };
  const crt = crtOff(seg(t, FIX - 0.1 + k * 0.05, FIX + 0.35 + k * 0.05));
  let { x, y } = L.chips[k];
  if (t < FREEZE) {
    const step = Math.floor(t * 14);
    x += (hash(k * 53 + step) - 0.5) * 0.05;
    y += (hash(k * 29 + step + 5) - 0.5) * 0.05;
  }
  const pop = snap(a);
  return {
    visible: crt.alpha > 0,
    x,
    y,
    z: 0.35 + k * 0.01,
    sx: pop * crt.sx,
    sy: pop * crt.sy,
    alpha: smooth(seg(a, 0, 0.4)),
    flash: crt.flash,
  };
};

// Full state of the hero at time t, for layout L on a stage of the given aspect
export const storyAt = (t, L, aspect) => {
  const cam = cameraAt(t, L, aspect);
  const camX = cam.target[0];
  const docs = Array.from({ length: DOC_COUNT }, (_, i) => docState(i, t, L, camX));
  return {
    cam,
    docs,
    overlay: overlayState(t, L),
    tiles: docs.map((doc, i) => tileState(i, t, L, doc, camX)),
    chips: CHIPS.map((_, k) => chipState(k, t, L)),
    // Freeze drains colour; unfixed pages stay grey until the sheet locks on
    grey: smooth(seg(t, FREEZE, FREEZE + 0.6)),
    beat: beatAt(t),
  };
};
