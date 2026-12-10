// app/services/business-process-automation/(heroScene)/bpaTimeline.js
// Story, timing, layout and camera for the business process automation hero.
// A plain module: no three.js and no DOM, so the client component can import
// BEATS for its step labels without pulling three.js into the first bundle.
//
// Story: one supplier invoice email meets three manual stations (shared
// inbox, invoice keying, PO approval) spread out in depth. A thread sews
// itself from station to station, and each stitch zips its station from
// broken to fixed. The stations then collapse into one tidy flow and a
// counter rolls up to 1,000+ processes automated.

// ── Loop and camera ─────────────────────────────────────────────────────────
// Every time in this file is in "story seconds" (one loop = STORY_LOOP).
// PACE stretches the whole story in real time: 1 = original speed, 1.5 =
// half as slow again. Raise it to give viewers longer to read each beat.
export const PACE = 1.5;
const STORY_LOOP = 21;
export const LOOP = STORY_LOOP * PACE; // real seconds
export const FOV = 26; // long-lens feel, shared by every hero

// ── Sizes (world units, 1 unit = 100 design px) ─────────────────────────────
export const ST_W = 3.0; // station card
export const ST_H = 1.9;
export const TILE_W = 1.5;
export const TILE_H = 0.66;
export const CHIP_H = 0.34;
export const COUNTER_W = 2.6;
export const COUNTER_H = 1.3;
export const TOKEN_W = 0.3; // the little envelopes that ride the thread
export const TOKEN_H = 0.21;
export const TOKENS = 14;

// ── Content ─────────────────────────────────────────────────────────────────
// Three stations, in the order the invoice passes through them
export const STATIONS = ["inbox", "invoice", "approval"];

// Two deliverable tiles per station (names wrap onto two lines in the tile)
export const TILES = [
  { id: "triage", name: "Email triage", glyph: "envelope", station: 0 },
  { id: "routing", name: "Smart routing", glyph: "fork", station: 0 },
  { id: "capture", name: "Invoice capture", glyph: "invoice", station: 1 },
  { id: "matching", name: "PO matching", glyph: "match", station: 1 },
  { id: "approvals", name: "Teams approvals", glyph: "approve", station: 2 },
  { id: "audit", name: "Audit trail", glyph: "audit", station: 2 },
];

// Problem chips. `y` is the chip's height on its card (card units from the
// centre). They sit in the card's empty right-hand area, clear of the
// lines that explain the problem, and pop as the stitch passes them.
export const CHIPS = [
  { label: "Lost in inbox", station: 0, y: 0.22 },
  { label: "Who's got this?", station: 0, y: -0.2 },
  { label: "Forwarded by hand", station: 0, y: -0.62 },
  { label: "Re-keyed by hand", station: 1, y: 0.22 },
  { label: "Wrong GST", station: 1, y: -0.2 },
  { label: "Missing ABN", station: 1, y: -0.62 },
  { label: "Chasing sign-off", station: 2, y: 0.22 },
  { label: "No audit trail", station: 2, y: -0.2 },
  { label: "Waiting 3 days", station: 2, y: -0.62 },
];

// Chip arrival order: shuffled across stations so the pile grows everywhere
const CHIP_ORDER = [0, 3, 6, 1, 4, 7, 2, 5, 8];

// ── Beats ───────────────────────────────────────────────────────────────────
// Written in story seconds, exported in real seconds (scaled by PACE) because
// the scene's clock, step buttons and progress tracks run in real time.
export const BEATS = [
  { label: "Manual", start: 0, end: 4.2, jump: 0.2, still: 3.3 },
  { label: "Inbox", start: 4.2, end: 8.0, jump: 5.0, still: 7.4 },
  { label: "Invoices", start: 8.0, end: 11.8, jump: 8.8, still: 11.2 },
  { label: "Approvals", start: 11.8, end: 15.6, jump: 12.6, still: 15.0 },
  { label: "Live", start: 15.6, end: STORY_LOOP, jump: 16.9, still: 18.9 },
].map((b) => ({
  ...b,
  start: b.start * PACE,
  end: b.end * PACE,
  jump: b.jump * PACE,
  still: b.still * PACE,
}));

// Beat index for a real time (used by the scene for steps and captions)
export const beatAt = (tReal) => {
  const t = ((tReal % LOOP) + LOOP) % LOOP;
  for (let i = BEATS.length - 1; i >= 0; i--) if (t >= BEATS[i].start) return i;
  return 0;
};

// Story start of each station's fix beat (story seconds)
const FIX_AT = [4.2, 8.0, 11.8];

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a)); // 0→1 across a..b
export const lerp = (a, b, f) => a + (b - a) * f;
export const smooth = (x) => x * x * (3 - 2 * x);
export const easeInOut = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);
export const bump = (x) => Math.sin(Math.PI * clamp01(x)); // 0→1→0
// One small overshoot, settling on 1
export const snap = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
// CRT-off: squash to a line (0→0.55), then to a point, with a flash midway
export const crtOff = (p) => ({
  sx: p < 0.55 ? 1 : lerp(1, 0, smooth(seg(p, 0.55, 1))),
  sy: lerp(1, 0.02, smooth(seg(p, 0, 0.55))),
  flash: bump(seg(p, 0.35, 0.75)),
});
// Deterministic pseudo-random 0..1 (used for the stepped tremble)
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const lerp3 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
const deg = (d) => (d * Math.PI) / 180;

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.08) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
};

// ── Layout ──────────────────────────────────────────────────────────────────
// Two arrangements blended by n (0 = wide stage, 1 = tall or narrow stage).
// "spread": stations zigzag down and away in depth (problem and fix beats).
// "live": stations collapse forward into one column for the payoff.
const tileDocks = (st, n, scale = 1) => {
  // Wide: two tiles stacked beside the card, on the side facing the centre.
  // Tall: two tiles side by side under the card.
  const side = st[0] < 0 ? 1 : -1;
  const wide = [
    [st[0] + side * ((ST_W * scale) / 2 + 0.16 + TILE_W / 2), st[1] + (TILE_H / 2 + 0.06), st[2]],
    [st[0] + side * ((ST_W * scale) / 2 + 0.16 + TILE_W / 2), st[1] - (TILE_H / 2 + 0.06), st[2]],
  ];
  const tall = [
    [st[0] - (TILE_W / 2 + 0.06), st[1] - ((ST_H * scale) / 2 + 0.16 + TILE_H / 2), st[2]],
    [st[0] + (TILE_W / 2 + 0.06), st[1] - ((ST_H * scale) / 2 + 0.16 + TILE_H / 2), st[2]],
  ];
  return [lerp3(wide[0], tall[0], n), lerp3(wide[1], tall[1], n)];
};

// Bounding box of a list of [x, y, w, h] rects, as a camera shot
const boxShot = (rects, z, extra) => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y, w, h] of rects) {
    x0 = Math.min(x0, x - w / 2);
    x1 = Math.max(x1, x + w / 2);
    y0 = Math.min(y0, y - h / 2);
    y1 = Math.max(y1, y + h / 2);
  }
  return { c: [(x0 + x1) / 2, (y0 + y1) / 2, z], w: x1 - x0, h: y1 - y0, ...extra };
};

export const layout = (n, aspect) => {
  // Spread stations (zigzag in x, stepping down in y and back in z)
  const sx = lerp(1.55, 0.85, n);
  const sy = lerp(2.6, 3.5, n);
  const spread = [
    [-sx, sy, 0],
    [sx, 0, -3.6],
    [-sx, -sy, -7.2],
  ];
  // Tiles for the spread stations. Wide puts station 1's tiles on its left,
  // which keeps them in the gap between the zigzag.
  const spreadTiles = spread.flatMap((st) => tileDocks(st, n));

  // Live column: stations shrink a little, tiles stack to their right and
  // the counter sits in the right-hand column
  const ls = lerp(0.72, 0.62, n); // live station scale
  const rowGap = lerp(1.85, 1.65, n);
  const lx = lerp(-1.95, -1.75, n);
  const live = [
    [lx, rowGap, 0],
    [lx, 0, 0],
    [lx, -rowGap, 0],
  ];
  const tileX = lx + (ST_W * ls) / 2 + 0.14 + TILE_W / 2;
  const liveTiles = live.flatMap((st) => [
    [tileX, st[1] + (TILE_H / 2 + 0.05), 0],
    [tileX, st[1] - (TILE_H / 2 + 0.05), 0],
  ]);
  const counterScale = lerp(1, 0.86, n);
  const counter = [tileX + TILE_W / 2 + 0.3 + (COUNTER_W * counterScale) / 2, 0, 0];

  // ── Shots: boxes framed from a direction, worked out from this layout ────
  const shots = {};
  // Macro: extreme close-up on the first station's chip area
  shots.macro = {
    c: [spread[0][0] + 0.78, spread[0][1] - 0.15, 0],
    w: 2.1,
    h: 1.45,
    yaw: 7,
    elev: -3,
    roll: 0,
  };
  // Wide: every spread station, projected onto the middle station's plane
  // so the nearer card's extra size (and the farther card's smaller size)
  // is counted. A few passes settle the camera distance.
  const zc = spread[1][2];
  const cx = (spread[0][0] + spread[1][0] + spread[2][0]) / 3;
  const cy = (spread[0][1] + spread[1][1] + spread[2][1]) / 3;
  let dist = 20;
  for (let pass = 0; pass < 4; pass++) {
    const rects = spread.map((s) => {
      const f = dist / (dist + zc - s[2]); // >1 for the nearer card
      return [cx + (s[0] + 0.1 - cx) * f, cy + (s[1] - cy) * f, (ST_W + 0.3) * f, (ST_H + 0.1) * f];
    });
    shots.wide = boxShot(rects, zc, { yaw: -6, elev: 6, roll: 0, margin: 1.12 });
    dist = fitShot(shots.wide, aspect, 1.12);
  }
  // One close-up per station: the card, its two docked tiles and the chips
  const stopAngles = [
    { yaw: -8, elev: 3, margin: 1.22 },
    { yaw: 9, elev: -3, margin: 1.22 },
    { yaw: -6, elev: -6, margin: 1.22 },
  ];
  spread.forEach((s, i) => {
    const docks = spreadTiles.slice(i * 2, i * 2 + 2);
    shots[`s${i}`] = boxShot(
      [[s[0] + 0.06, s[1], ST_W + 0.3, ST_H + 0.1], ...docks.map((d) => [d[0], d[1], TILE_W, TILE_H])],
      s[2],
      { ...stopAngles[i], roll: 0 },
    );
  });
  // Live: the whole collapsed column, tiles and counter
  shots.live = boxShot(
    [
      ...live.map((s) => [s[0], s[1], ST_W * ls, ST_H * ls]),
      ...liveTiles.map((d) => [d[0], d[1], TILE_W, TILE_H]),
      [counter[0], counter[1], COUNTER_W * counterScale, COUNTER_H * counterScale],
    ],
    0,
    { yaw: 0, elev: 3, roll: 0 },
  );

  return { n, aspect, spread, spreadTiles, live, liveTiles, ls, counter, counterScale, shots };
};

// ── Camera ──────────────────────────────────────────────────────────────────
// [story time, shot]. Two keys with the same shot hold (with a slow push-in);
// different shots travel (eased, with a small pull-back mid-way).
const CAM_KEYS = [
  [0, "macro"],
  [0.7, "macro"],
  [3.0, "wide"], // macro-to-wide reveal of the whole broken process
  [4.3, "wide"],
  [5.0, "s0"],
  [8.0, "s0"],
  [8.8, "s1"], // each stop is deeper: a z-dolly through the process
  [11.8, "s1"],
  [12.6, "s2"],
  [15.6, "s2"],
  [16.9, "live"],
  [20.1, "live"],
  [STORY_LOOP, "macro"], // arrives exactly on the first frame
];
const PUSH = 0.035; // slow push-in while holding

// Camera position for a shot at a distance multiplier
const shotCam = (shot, aspect, mult = 1) => ({
  target: shot.c,
  yaw: deg(shot.yaw),
  elev: deg(shot.elev),
  roll: deg(shot.roll),
  dist: fitShot(shot, aspect, shot.margin) * mult,
});

const cameraAt = (t, L) => {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i++;
  const [t0, a] = CAM_KEYS[i];
  const [t1, b] = CAM_KEYS[i + 1];
  const f = seg(t, t0, t1);
  const A = L.shots[a];
  const B = L.shots[b];
  let cam;
  if (a === b) {
    // Hold: slow push-in
    cam = shotCam(A, L.aspect, 1 - PUSH * smooth(f));
  } else {
    // Travel: start where the previous hold left off
    const prevHold = i > 0 && CAM_KEYS[i - 1][1] === a;
    const ca = shotCam(A, L.aspect, prevHold ? 1 - PUSH : 1);
    const cb = shotCam(B, L.aspect, 1);
    const e = easeInOut(f);
    const similar = Math.abs(Math.log(cb.dist / ca.dist)) < 0.6;
    cam = {
      target: lerp3(ca.target, cb.target, e),
      yaw: lerp(ca.yaw, cb.yaw, e),
      elev: lerp(ca.elev, cb.elev, e),
      roll: lerp(ca.roll, cb.roll, e),
      dist:
        Math.exp(lerp(Math.log(ca.dist), Math.log(cb.dist), e)) *
        (1 + (similar ? 0.12 : 0) * bump(f)),
    };
  }
  // Disorder tilt: present while broken, straightens through the freeze,
  // and creeps back in over the empty stage so the loop joins up
  const tilt = deg(2.6) * (1 - smooth(seg(t, 3.6, 4.8)) + smooth(seg(t, 20.1, STORY_LOOP)));
  const ce = Math.cos(cam.elev);
  const pos = [
    cam.target[0] + cam.dist * Math.sin(cam.yaw) * ce,
    cam.target[1] + cam.dist * Math.sin(cam.elev),
    cam.target[2] + cam.dist * Math.cos(cam.yaw) * ce,
  ];
  return { pos, target: cam.target, roll: cam.roll + tilt };
};

// ── Focus ───────────────────────────────────────────────────────────────────
// Per-station opacity: the station being fixed is 1, the rest drop back
const FOCUS_KEYS = [
  [0, [1, 1, 1]],
  [4.3, [1, 1, 1]],
  [4.9, [1, 0.3, 0.3]],
  [8.0, [1, 0.3, 0.3]],
  [8.7, [0.3, 1, 0.3]],
  [11.8, [0.3, 1, 0.3]],
  [12.5, [0.3, 0.3, 1]],
  [15.6, [0.3, 0.3, 1]],
  [16.5, [1, 1, 1]],
  [STORY_LOOP, [1, 1, 1]],
];
const focusAt = (t) => {
  let i = 0;
  while (i < FOCUS_KEYS.length - 2 && t >= FOCUS_KEYS[i + 1][0]) i++;
  const [t0, a] = FOCUS_KEYS[i];
  const [t1, b] = FOCUS_KEYS[i + 1];
  const f = smooth(seg(t, t0, t1));
  return a.map((v, k) => lerp(v, b[k], f));
};

// ── Thread ──────────────────────────────────────────────────────────────────
// Control points for the thread, from the stations' current positions. It
// enters each card at its top centre and leaves at its bottom centre, so the
// part inside a card is hidden behind it and reads as stitched through.
// KNOTS are the indices of the points the sewing schedule refers to:
// start, st1 top, st1 bottom, st2 top, st2 bottom, st3 top, st3 bottom, end.
export const KNOTS = [0, 2, 3, 6, 7, 10, 11, 13];
export const threadPoints = (stations) => {
  const pts = [];
  stations.forEach((s, i) => {
    const h = (ST_H * s.s) / 2;
    const top = [s.x, s.y + h, s.z];
    const bot = [s.x, s.y - h, s.z];
    if (i === 0) pts.push([s.x - 0.7, s.y + h + 2.6, s.z + 0.6]); // inlet, off frame
    pts.push([s.x, s.y + h + 0.55, s.z], top, bot, [s.x, s.y - h - 0.55, s.z]);
    if (i === 2) pts.push([s.x + 0.5, s.y - h - 2.4, s.z]); // outlet
  });
  return pts;
};

// ── Story state ─────────────────────────────────────────────────────────────
// Everything the scene needs at one moment, as a pure function of time
export const storyAt = (tRaw, L) => {
  // Real seconds in, story seconds out
  const t = (((tRaw % LOOP) + LOOP) % LOOP) / PACE;

  const tremble = t < 3.6 ? 1 : 0; // stepped tremble stops at the freeze
  const grey = smooth(seg(t, 3.6, 4.1)); // colour drains during the freeze
  const collapse = easeInOut(seg(t, 15.8, 16.9));
  const focus = focusAt(t);
  const step = Math.floor(t * 14);

  // ── Stations ──
  const stations = L.spread.map((sp, k) => {
    const lv = L.live[k];
    const on = snap(seg(t, 0.15 * k, 0.45 + 0.15 * k)); // pops in at loop start
    const off = crtOff(seg(t, 19.4 + 0.06 * k, 19.95 + 0.06 * k));
    const jx = (hash(step + k * 7.3) - 0.5) * 0.06 * tremble;
    const jy = (hash(step + k * 3.1 + 50) - 0.5) * 0.04 * tremble;
    const s = lerp(1, L.ls, collapse);
    const fix = seg(t, FIX_AT[k] + 1.6, FIX_AT[k] + 2.4); // zip progress
    return {
      x: lerp(sp[0], lv[0], collapse) + jx,
      y: lerp(sp[1], lv[1], collapse) + jy,
      z: lerp(sp[2], lv[2], collapse),
      s,
      sx: on * off.sx,
      sy: on * off.sy,
      flash: off.flash,
      alpha: focus[k] * (t < 20.2 ? 1 : 0),
      fix,
      grey: grey * (1 - fix),
    };
  });

  // ── Camera ──
  const cam = cameraAt(t, L);

  // ── Tiles: fly in from in front of the camera and dock with one overshoot
  const fwd = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]];
  const fl = Math.hypot(...fwd);
  const tiles = L.spreadTiles.map((dock, i) => {
    const k = TILES[i].station;
    const st = stations[k];
    const p = seg(t, FIX_AT[k] + 0.6 + (i % 2) * 0.15, FIX_AT[k] + 1.3 + (i % 2) * 0.15);
    // Start point: 2.6 units in front of the camera, a little off centre
    const start = [
      cam.pos[0] + (fwd[0] / fl) * 2.6 + (i % 2 ? 0.35 : -0.35),
      cam.pos[1] + (fwd[1] / fl) * 2.6 - 0.15,
      cam.pos[2] + (fwd[2] / fl) * 2.6,
    ];
    const lv = L.liveTiles[i];
    const docked = lerp3(dock, lv, collapse);
    const sn = snap(p);
    const pos = p >= 1 ? docked : lerp3(start, docked, sn);
    // Docked tiles follow their station's tremble-free position
    const off = crtOff(seg(t, 19.45 + 0.06 * k, 20.0 + 0.06 * k));
    const visible = p > 0 ? 1 : 0;
    return {
      x: pos[0],
      y: pos[1],
      z: pos[2],
      s: lerp(1.35, 1, smooth(p)),
      sx: off.sx * visible,
      sy: off.sy * visible,
      flash: off.flash,
      alpha: clamp01(p * 4) * lerp(1, 0.35, (1 - focus[k]) / 0.7) * (t < 20.2 ? 1 : 0),
      glow: bump(seg(p, 0.7, 1.0)) + 0.6 * bump(seg(t, 17.2 + k * 0.25, 17.8 + k * 0.25)),
      dim: st.alpha,
    };
  });

  // ── Chips: pile up faster and faster, pop as the stitch reaches them
  const chips = CHIPS.map((c, i) => {
    const st = stations[c.station];
    const order = CHIP_ORDER.indexOf(i);
    const at = 0.45 + 2.95 * Math.sqrt(order / CHIPS.length); // sqrt spacing
    const pin = snap(seg(t, at, at + 0.32));
    const frac = (ST_H / 2 - c.y) / ST_H; // where the seam passes this chip
    const pop = seg(st.fix, frac - 0.04, frac + 0.06);
    const off = crtOff(pop);
    return {
      // Chips ride on their card (local y, right-hand area)
      y: c.y,
      station: c.station,
      sx: pin * off.sx * st.sx,
      sy: pin * off.sy * st.sy,
      flash: off.flash,
      alpha: (pop >= 1 ? 0 : 1) * st.alpha,
      grey,
    };
  });

  // ── Thread: sewing schedule in knot space (0..7, see KNOTS) ──
  let draw = 0;
  let sewing = 0;
  FIX_AT.forEach((f, k) => {
    // Approach: previous knot to this card's top, then through the card
    // in step with the zip
    const a = seg(t, f + 1.0, f + 1.6);
    const b = seg(t, f + 1.6, f + 2.4);
    if (t >= f + 1.0) draw = 2 * k + smooth(a) + b;
    if (t > f + 1.0 && t < f + 2.4) sewing = 1;
  });
  const out = seg(t, 16.5, 17.2);
  if (t >= 16.5) draw = 6 + smooth(out);
  if (t > 16.5 && t < 17.2) sewing = 1;
  const threadOff = seg(t, 19.4, 19.95);
  const thread = {
    draw: t < 20.2 ? draw : 0,
    sewing,
    march: t > 17.2 ? (t - 17.2) * 0.9 : 0, // stitches march once it all runs
    alpha: 1 - smooth(threadOff),
    flash: bump(seg(threadOff, 0.2, 0.7)),
  };

  // ── Tokens: one rides in at each fix, then a steady stream in the payoff
  const tokens = [];
  FIX_AT.forEach((f, k) => {
    const p = seg(t, f + 2.4, f + 3.4);
    if (p > 0 && p < 1) tokens.push({ knot: lerp(2 * k, 2 * k + 1.15, easeInOut(p)), alpha: bump(p) * 1.4 });
  });
  if (t > 17.0 && t < 19.7) {
    const a = smooth(seg(t, 17.0, 17.4)) * (1 - smooth(seg(t, 19.2, 19.6)));
    for (let i = 0; i < TOKENS - 1; i++) {
      tokens.push({ frac: (i / (TOKENS - 1) + (t - 17.0) * 0.085) % 1, alpha: a });
    }
  }

  // ── Counter: rolls up to 1,000, then gains its "+"
  const cOn = snap(seg(t, 16.8, 17.25));
  const cOff = crtOff(seg(t, 19.55, 20.05));
  const counter = {
    x: L.counter[0],
    y: L.counter[1],
    z: L.counter[2],
    s: L.counterScale,
    sx: cOn * cOff.sx,
    sy: cOn * cOff.sy,
    flash: cOff.flash,
    alpha: t > 16.6 && t < 20.2 ? 1 : 0,
    value: Math.round(easeOut(seg(t, 17.0, 18.6)) * 1000),
    plus: t >= 18.6,
  };

  return { t, cam, grey, stations, tiles, chips, thread, tokens, counter };
};
