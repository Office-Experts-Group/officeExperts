// /utils/accessScene/accessTimeline.js
// Story, timing and layout for the Microsoft Access hub hero ("the lift").
//
// Three stations sit in a vertical column: the Access database on the ground
// floor, Azure SQL in the middle and secure Microsoft 365 connections on top.
// The camera cranes upwards from problem to fix. The signature effect is the
// lift: table rows peel out of the Access file and rise up a light shaft into
// the cloud.
//
// Everything here is plain data or a pure function of story time `t`, so the
// scene can pause, seek, loop and show reduced-motion stills for free. Edit
// this file to change the story; the engine only draws what storyAt() returns.
//
// World units: 100 design px = 1 unit.

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => x * x * (3 - 2 * x);
export const easeIn = (x) => x * x * x;
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// Sine bump: 0 → 1 → 0
export const bump = (x) => Math.sin(Math.PI * clamp01(x));

// Snap in with one small overshoot, then settle
export const snap = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// CRT-off exit: squash to a line, then to a point, with a brief flash
export const crtOff = (k) => {
  if (k <= 0) return { sx: 1, sy: 1, alpha: 1, flash: 0 };
  if (k >= 1) return { sx: 0, sy: 0, alpha: 0, flash: 0 };
  if (k < 0.5) {
    const p = easeIn(k / 0.5);
    return { sx: 1 + 0.06 * p, sy: 1 - 0.96 * p, alpha: 1, flash: 0.7 * p };
  }
  const p = easeIn((k - 0.5) / 0.5);
  return { sx: 1.06 * (1 - p), sy: 0.04, alpha: 1 - 0.3 * p, flash: 0.7 * (1 - p) };
};

// Small deterministic hash (-1..1) for the stepped tremble and digit scramble
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};

// ── Loop and steps ──────────────────────────────────────────────────────────
// Real seconds. `still` is the frame shown for that step with reduced motion.
export const LOOP = 26;
export const STEPS = [
  { id: "legacy", start: 0, end: 4.6, still: 3.35 },
  { id: "upgrade", start: 4.6, end: 9.6, still: 9.2 },
  { id: "migrate", start: 9.6, end: 15.6, still: 15.2 },
  { id: "connect", start: 15.6, end: 21.0, still: 20.6 },
  { id: "ready", start: 21.0, end: LOOP, still: 24.8 },
];

export const stepIndexAt = (t) => {
  const i = STEPS.findIndex((s) => t < s.end);
  return i === -1 ? STEPS.length - 1 : i;
};

// ── Sizes and positions ─────────────────────────────────────────────────────
export const FOV = 26;
export const CARD = { w: 3.2, h: 2.1 };
export const TILE = { w: 1.5, h: 1.1 };
export const GATE = { w: 2.0, h: 0.54 };
// The fold-away point the whole column collapses into
export const CENTRE = [0, -0.1, 0];

// side: which side holds two of the three tiles in the wide layout
// narrowDock: on narrow stages tiles sit in a row below (-1) or above (1)
export const STATIONS = [
  { id: "access", x: 0, y: -3.2, z: 0.35, side: -1, narrowDock: -1 },
  { id: "cloud", x: 0, y: 0, z: 0, side: 1, narrowDock: -1 },
  { id: "secure", x: 0, y: 3.0, z: -0.35, side: -1, narrowDock: 1 },
];

// The lift shaft between the Access file and Azure SQL
export const SHAFT = { x: 0, y: -1.6, z: 0.12, w: 1.7, h: 1.9 };
// Secure links between Azure SQL and the Microsoft 365 station
export const LINKS = [-1.0, 0, 1.0].map((x) => ({ x, y: 1.5, z: -0.17, h: 1.1 }));
export const GATE_POS = [0, 1.5, -0.08];

// Nine services, three per station. Access services only: every other
// Microsoft platform has its own pages.
export const TILES = [
  { station: 0, name: "Version upgrade", glyph: "upgrade" },
  { station: 0, name: "64-bit conversion", glyph: "chip" },
  { station: 0, name: "VBA code repair", glyph: "code" },
  { station: 1, name: "Database splitting", glyph: "split" },
  { station: 1, name: "Azure SQL migration", glyph: "cloudUp" },
  { station: 1, name: "SQL Server upsizing", glyph: "cylinder" },
  { station: 2, name: "Entra ID sign-in", glyph: "person" },
  { station: 2, name: "Encrypted connections", glyph: "lock" },
  { station: 2, name: "Microsoft 365 links", glyph: "link" },
];

// Red chips that pile up while things are broken. Offsets are from the
// station centre; the order is the order they appear in. They sit in the
// gaps between stations or over empty parts of a card, never over the line
// that explains the problem, and clear of where the tiles dock.
export const CHIPS = [
  { station: 0, label: "Not responding", at: [-1.0, 1.22] },
  { station: 2, label: "No sign-in", at: [1.35, 0.82] },
  { station: 1, label: "Backup drive missing", at: [0.6, 1.22] },
  { station: 0, label: "Unrecognised format", at: [1.55, 0.62] },
  { station: 2, label: "Who changed this?", at: [1.55, -0.55] },
  { station: 0, label: "Compile error", at: [1.15, 1.22] },
  { station: 1, label: "Data loss risk", at: [-1.85, -0.35] },
  { station: 2, label: "No MFA", at: [-1.85, -0.5] },
];

// ── Story timing (seconds) ──────────────────────────────────────────────────
const T = {
  unfold: 0.7,
  chips: [0.8, 3.4],
  freeze: [3.6, 4.2],
  thaw: [4.7, 5.5],
  // When each station's fix lands (its red goes for good)
  fixed: [6.8, 10.4, 17.7],
  // First tile of each station starts flying in
  tiles: [5.6, 12.7, 16.5],
  tileGap: 0.3,
  tileFlight: 0.55,
  // The lift
  slabs: 8,
  slabStart: 10.4,
  slabGap: 0.2,
  slabTravel: 1.2,
  // Connect
  gate: 17.5,
  links: [17.7, 18.5],
  // Ready
  ready: [21.0, 22.0],
  rollCall: 22.3,
  rollGap: 0.22,
  fold: [25.0, 26.0],
};

// Arrival time of each slab at Azure SQL; rows fill as pairs land
const slabDepart = (k) => T.slabStart + k * T.slabGap;
const cloudRowArrival = (row) => slabDepart(row * 2 + 1) + T.slabTravel;

// ── Station focus (non-visited stations fade back) ──────────────────────────
const FOCUS = [
  [0, [1, 1, 1]],
  [4.7, [1, 1, 1]],
  [5.4, [1, 0.3, 0.3]],
  [9.6, [1, 0.3, 0.3]],
  [10.2, [1, 1, 0.3]],
  [12.6, [1, 1, 0.3]],
  [13.2, [0.3, 1, 0.3]],
  [15.6, [0.3, 1, 0.3]],
  [16.3, [0.3, 0.55, 1]],
  [21.0, [0.3, 0.55, 1]],
  [21.8, [1, 1, 1]],
  [LOOP, [1, 1, 1]],
];

const focusAt = (t) => {
  let i = 0;
  while (i < FOCUS.length - 2 && t >= FOCUS[i + 1][0]) i += 1;
  const [ta, a] = FOCUS[i];
  const [tb, b] = FOCUS[i + 1];
  const k = smooth(seg(t, ta, tb));
  return a.map((v, j) => lerp(v, b[j], k));
};

// ── Global fold: snap out of a point at the start, fold into it at the end ──
export const foldAt = (t) => {
  if (t < T.unfold) {
    const u = seg(t, 0, T.unfold);
    const s = snap(u);
    return { pull: s, sx: s, sy: s, alpha: clamp01(u * 4) };
  }
  if (t > T.fold[0]) {
    const f = seg(t, T.fold[0], T.fold[1]);
    if (f < 0.45) {
      const p = easeIn(f / 0.45);
      return { pull: 1, sx: 1 + 0.06 * p, sy: 1 - 0.96 * p, alpha: 1 };
    }
    const p = easeIn((f - 0.45) / 0.55);
    return { pull: 1 - p, sx: 1.06 * (1 - p), sy: 0.04, alpha: 1 - 0.5 * p };
  }
  return { pull: 1, sx: 1, sy: 1, alpha: 1 };
};

// ── Tile docking ────────────────────────────────────────────────────────────
// m = 0: tiles beside the card (two on one side, one on the other).
// m = 1: tiles in a smaller row below or above the card (narrow stages).
export const NARROW_TILE_SCALE = 0.82;

export const tileDock = (index, m) => {
  const tile = TILES[index];
  const st = STATIONS[tile.station];
  const k = index % 3;
  // Wide layout
  const side = k === 1 ? -st.side : st.side;
  const wx = side * (CARD.w / 2 + TILE.w / 2 - 0.1);
  const wy = k === 1 ? 0 : k === 0 ? 0.58 : -0.58;
  // Narrow layout
  const nh = TILE.h * NARROW_TILE_SCALE;
  const nx = (k - 1) * 1.32;
  const ny = st.narrowDock * (CARD.h / 2 + nh / 2 + 0.06);
  return {
    x: st.x + lerp(wx, nx, m),
    y: st.y + lerp(wy, ny, m),
    z: st.z + 0.14,
    scale: lerp(1, NARROW_TILE_SCALE, m),
  };
};

// ── Camera shots: boxes framed from a direction ─────────────────────────────
// Angles in degrees. pitch < 0 puts the camera below, looking up.
const stationBox = (i, m) => {
  const st = STATIONS[i];
  return {
    c: [st.x, st.y + st.narrowDock * 0.5 * m, st.z],
    w: lerp(6.15, 3.95, m),
    h: lerp(2.35, 3.15, m),
  };
};

const SHOTS = {
  open: (L) => ({
    c: [0, lerp(-0.1, -1.45, L.n), 0],
    w: 5.8,
    h: lerp(8.7, 6.0, L.n),
    yaw: 8,
    pitch: 4,
    roll: -3,
  }),
  s0: (L) => ({ ...stationBox(0, L.n), yaw: -9, pitch: -5, roll: -1.2 }),
  lift: (L) => ({ c: [0, -1.85, 0.15], w: lerp(6.3, 4.3, L.n), h: 4.3, yaw: 4, pitch: -12, roll: 0 }),
  s1: (L) => ({ ...stationBox(1, L.n), yaw: 10, pitch: 3, roll: 0.5 }),
  s2: (L) => ({ ...stationBox(2, L.n), yaw: -7, pitch: 7, roll: -0.4 }),
  wide: () => ({ c: [0, -0.1, 0], w: 6.3, h: 8.6, yaw: 0, pitch: 0, roll: 0 }),
};

// [time, shot]: holds where two keys share a shot, travels elsewhere
const CAM_KEYS = [
  [0, "open"],
  [4.6, "open"],
  [5.6, "s0"],
  [9.6, "s0"],
  [10.3, "lift"],
  [12.6, "s1"],
  [15.6, "s1"],
  [16.5, "s2"],
  [21.0, "s2"],
  [22.2, "wide"],
  [25.0, "wide"],
  [LOOP, "open"],
];

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
const fitShot = (shot, aspect) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  const margin = 1.08;
  const dist = Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
  return { target: shot.c, dist, yaw: shot.yaw, pitch: shot.pitch, roll: shot.roll };
};

export const cameraAt = (t, L) => {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i += 1;
  const [ta, ida] = CAM_KEYS[i];
  const [tb, idb] = CAM_KEYS[i + 1];
  const a = fitShot(SHOTS[ida](L), L.aspect);
  const b = fitShot(SHOTS[idb](L), L.aspect);
  const raw = seg(t, ta, tb);

  // Hold: a slow push-in, so the shot is never quite frozen
  if (ida === idb) return { ...a, dist: a.dist * (1 - 0.035 * raw) };

  // Travel: ease between shots and pull back a little in the middle,
  // which reads as travelling. The lift is a steady crane with no bump.
  const isLift = idb === "s1" && ida === "lift";
  const k = isLift ? smooth(raw) : easeInOut(raw);
  const pull = isLift ? 0.04 : ida === "wide" && idb === "open" ? 0 : 0.16;
  const fromDist = ida === CAM_KEYS[i - 1]?.[1] ? a.dist * 0.965 : a.dist;
  return {
    target: a.target.map((v, j) => lerp(v, b.target[j], k)),
    dist: Math.exp(lerp(Math.log(fromDist), Math.log(b.dist), k)) * (1 + pull * bump(k)),
    yaw: lerp(a.yaw, b.yaw, k),
    pitch: lerp(a.pitch, b.pitch, k),
    roll: lerp(a.roll, b.roll, k),
  };
};

// ── Per-station UI state (drawn into the card textures) ─────────────────────
const accessUi = (t) => {
  const up = seg(t, T.fixed[0], T.fixed[0] + 1.1);
  return {
    up,
    // A row shows the linked-table glyph once its slab has lifted out
    links: [0, 1, 2].map((r) => (t >= slabDepart(r) ? 1 : 0)),
    frontEnd: seg(t, 11.0, 11.5),
  };
};

const cloudUi = (t) => ({
  head: seg(t, T.fixed[1], T.fixed[1] + 0.4),
  rows: [0, 1, 2, 3].map((r) => seg(t, cloudRowArrival(r) - 0.45, cloudRowArrival(r))),
  foot: seg(t, cloudRowArrival(3), cloudRowArrival(3) + 0.4),
});

const secureUi = (t) => ({
  head: seg(t, T.fixed[2], T.fixed[2] + 0.3),
  locks: [0, 1, 2, 3].map((r) => seg(t, 17.75 + r * 0.25, 17.75 + r * 0.25 + 0.3)),
  foot: seg(t, 18.75, 19.1),
});

// ── The full state at time t ────────────────────────────────────────────────
// L = { n: 0..1 narrow-stage blend, aspect: stage width / height }
export const storyAt = (t, L) => {
  const focus = focusAt(t);
  const fold = foldAt(t);
  const chaos = seg(t, T.chips[0], T.chips[1]);
  const frozen = t >= T.freeze[0] && t < T.thaw[0];
  const grey =
    0.9 * smooth(seg(t, T.freeze[0], T.freeze[1])) * (1 - smooth(seg(t, T.thaw[0], T.thaw[1])));

  // Stepped tremble on stations that are still broken
  const step = Math.floor(t * 14);
  const stations = STATIONS.map((st, i) => {
    const broken = t < T.fixed[i] ? 1 : 0;
    const amp = broken * chaos * (frozen ? 0 : t > T.thaw[0] ? 0.45 : 1) * 0.02;
    return {
      x: st.x + hash(step + i * 17) * amp,
      y: st.y + hash(step * 3 + i * 29) * amp,
      z: st.z,
      alpha: focus[i],
    };
  });

  // Tiles fly in from in front of the camera, then dock with one overshoot.
  // On narrow stages they re-dock beside the cards for the wide shot.
  const m = L.n * (1 - smooth(seg(t, T.ready[0], T.ready[1])));
  const tiles = TILES.map((tile, i) => {
    const k = i % 3;
    const start = T.tiles[tile.station] + k * T.tileGap;
    const land = seg(t, start, start + T.tileFlight);
    const dock = tileDock(i, m);
    const from = { x: dock.x * 1.25, y: dock.y + 0.9, z: dock.z + 4.2 };
    const p = snap(land);
    const roll = bump(seg(t, T.rollCall + i * T.rollGap, T.rollCall + i * T.rollGap + 0.55));
    const stationFocus = 0.35 + (0.65 * (focus[tile.station] - 0.3)) / 0.7;
    return {
      visible: t >= start,
      x: lerp(from.x, dock.x, p),
      y: lerp(from.y, dock.y, p),
      z: lerp(from.z, dock.z, p) + roll * 0.18,
      scale: dock.scale * lerp(1.45, 1, easeOut(land)) * (1 + roll * 0.06),
      alpha: seg(t, start, start + 0.15) * clamp01(stationFocus),
      // Brief brighten as it lands, and again in the roll call
      flash: roll * 0.22 + bump(seg(t, start + T.tileFlight - 0.1, start + T.tileFlight + 0.3)) * 0.2,
    };
  });

  // Chips: pile up faster and faster, leave by CRT-off when their station is fixed
  const n = CHIPS.length;
  const chipCount = { 0: 0, 1: 0, 2: 0 };
  const chips = CHIPS.map((chip, i) => {
    const at = T.chips[0] + (T.chips[1] - T.chips[0]) * Math.pow(i / (n - 1), 0.62);
    const order = chipCount[chip.station]++;
    const leave = T.fixed[chip.station] + order * 0.08;
    const appear = snap(seg(t, at, at + 0.3));
    const out = crtOff(seg(t, leave, leave + 0.35));
    const st = stations[chip.station];
    // Narrow stages: pull chips in so they stay inside the close-up framing
    const half = (chip.label.length * 0.1 + 0.58) / 2;
    const limit = 1.98 - half;
    const nx = Math.max(-limit, Math.min(limit, chip.at[0]));
    return {
      visible: t >= at && t < leave + 0.35,
      x: st.x + lerp(chip.at[0], nx, L.n),
      y: st.y + chip.at[1],
      z: STATIONS[chip.station].z + 0.24,
      sx: appear * out.sx,
      sy: appear * out.sy,
      alpha: out.alpha * clamp01(0.35 + (0.65 * (focus[chip.station] - 0.3)) / 0.7),
      flash: out.flash,
    };
  });

  // The lift: slabs rise from the Access datasheet to the Azure SQL table list
  const s0 = STATIONS[0];
  const s1 = STATIONS[1];
  const slabs = Array.from({ length: T.slabs }, (_, k) => {
    const p = seg(t, slabDepart(k), slabDepart(k) + T.slabTravel);
    const e = easeInOut(p);
    const fromY = s0.y + 0.13 - (k % 3) * 0.25;
    const toY = s1.y + 0.23 - Math.floor(k / 2) * 0.29;
    const mid = bump(p);
    return {
      visible: p > 0 && p < 1,
      x: lerp((hash(k) * 0.4), 0, smooth(seg(p, 0, 0.35))),
      y: lerp(fromY, toY, e),
      z: lerp(s0.z, s1.z, e) + 0.22 + mid * 0.3,
      w: lerp(lerp(2.7, 2.8, e), 0.95, mid),
      h: lerp(0.2, 0.12, mid),
      alpha: seg(p, 0, 0.1) * (1 - seg(p, 0.88, 1)),
    };
  });

  const readyFlow = smooth(seg(t, 22.2, 22.8)) * (1 - smooth(seg(t, 24.8, 25.2)));
  const shaft =
    smooth(seg(t, 10.2, 10.6)) * (1 - smooth(seg(t, 13.0, 13.6))) + readyFlow * 0.6;

  const gate = snap(seg(t, T.gate, T.gate + 0.35));
  const links = {
    draw: easeInOut(seg(t, T.links[0], T.links[1])),
    flow: seg(t, T.links[1], T.links[1] + 0.4),
    alpha: Math.min(1, 0.4 + focus[1] * 0.3 + focus[2] * 0.3),
  };

  // Bright point at the fold-away and at the snap-in
  const flash = (1 - seg(t, 0, 0.3)) * 0.9 + bump(seg(t, 25.35, 25.8)) * 0.9;

  return {
    step: stepIndexAt(t),
    grey,
    fold,
    flash,
    camera: cameraAt(t, L),
    stations,
    ui: [accessUi(t), cloudUi(t), secureUi(t)],
    tiles,
    chips,
    slabs,
    shaft,
    gate: { scale: gate, alpha: clamp01(gate * 1.5) * Math.min(1, 0.5 + focus[2] * 0.5) },
    links,
  };
};
