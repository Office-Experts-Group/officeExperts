// /utils/pphScene/pphTimeline.js
// Story, timing and layout for the Power Platform hub hero (createPphScene).
//
// One site job travels left to right along a "data river", one act per hero frame:
//   Act 1  Build apps     (0–10 s)  paper, a broken spreadsheet, an email chain and a
//                                   sticky note pile up, freeze and fold into a phone
//                                   app. The job is typed in, photographed and saved,
//                                   then flows into a Dataverse table.
//   Act 2  Automate work  (10–20 s) the new row starts a flow. The camera cranes down
//                                   the four steps: AI reads the photo, a manager
//                                   approves, a work order is built, the tech replies.
//   Act 3  See results    (20–31 s) the report fills in and answers a question, the
//                                   customer portal shows the booking, then the six
//                                   platform tiles snap into a grid and everything
//                                   folds away so the loop restarts cleanly.
//
// Everything here is a pure function of story time t (seconds, real time, 0–31), so
// pausing, jumping to an act, looping and reduced-motion stills need no extra state.
// World units: 1 unit = 100 design px on every canvas texture (see pphTextures.js).

export const LOOP = 31;

// One act per hero frame (tabs). `still` is the reduced-motion frame for that act.
export const ACTS = [
  { start: 0, end: 10, still: 8.6 },
  { start: 10, end: 20, still: 18.9 },
  { start: 20, end: 31, still: 28.6 },
];

export const actAt = (t) => ACTS.findIndex((a) => t >= a.start && t < a.end);

// ── Easing and helpers ──────────────────────────────────────────────────────

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const inOut = (p) =>
  p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
export const out = (p) => 1 - (1 - p) ** 3;
// One small overshoot: the "snap in" from the dark keynote style
export const back = (p) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2;
export const span = (t, a, b) => clamp01((t - a) / (b - a));
export const ramp = (t, a, b, ease = inOut) => ease(span(t, a, b));
// Rises over a→b, holds, falls over c→d
export const win = (t, a, b, c, d) =>
  t < c ? ramp(t, a, b) : 1 - ramp(t, c, d);
// Cheap repeatable noise, used for the stepped tremble
export const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

// Typing with a blinking caret
const typed = (t, str, a, b) => {
  const shown = str.slice(0, Math.round(str.length * span(t, a, b)));
  const caret = t >= a - 0.3 && t < b + 0.3 && Math.floor(t * 3) % 2 === 0;
  return shown + (caret ? "|" : "");
};

// Snap in with overshoot over 0.35 s from `at`: returns { o, s }
export const snapIn = (t, at, dur = 0.35) => {
  const p = span(t, at, at + dur);
  return { o: clamp01(p * 3), s: p >= 1 ? 1 : lerp(0.86, 1, back(p)) };
};

// "CRT-off" from `at`: squash to a line, then to a point, with a brief flash.
// Returns x/y scale multipliers, a flash amount and whether it has gone.
export const crtOff = (t, at, dur = 0.3) => {
  const p = span(t, at, at + dur);
  if (p <= 0) return { sx: 1, sy: 1, flash: 0, gone: false };
  const sy = lerp(1, 0.03, out(clamp01(p * 2)));
  const sx = p < 0.5 ? lerp(1, 1.08, p * 2) : lerp(1.08, 0, out(p * 2 - 1));
  return { sx, sy, flash: Math.sin(p * Math.PI) * 0.8, gone: p >= 1 };
};

// ── Sizes (world units) ─────────────────────────────────────────────────────

export const SIZE = {
  phone: { w: 2.3, h: 4.6 },
  portal: { w: 2.6, h: 3.8 },
  table: { w: 3.0, h: 3.0 },
  flow: { w: 3.2, h: 4.6 },
  report: { w: 3.2, h: 3.6 },
  tile: 1.25,
};

// Flow step rows, in flow-card design px (see drawFlow)
export const FLOW_STEP_Y = [62, 162, 262, 362];
export const FLOW_STEP_H = 88;

export const STEPS = [
  {
    id: "ai",
    title: "AI checks the job",
    sub: "Reads photo + notes",
    done: "Urgent · plumbing",
    run: [11.0, 12.4],
  },
  {
    id: "approve",
    title: "Manager approves",
    sub: "Request sent to Sam",
    run: [12.9, 15.0],
  },
  {
    id: "doc",
    title: "Work order created",
    sub: "From your template",
    run: [15.5, 16.9],
  },
  {
    id: "notify",
    title: "Team notified",
    sub: "On-call tech alerted",
    run: [17.4, 18.6],
  },
];

// Popout cards beside the running step (design px; world size = px / 100)
export const POPOUTS = {
  ai: { w: 250, h: 214, step: 0, from: 11.0, to: 12.8 },
  ok: { w: 250, h: 190, step: 1, from: 13.0, to: 15.3 },
  doc: { w: 210, h: 250, step: 2, from: 15.5, to: 17.15 },
  chat: { w: 250, h: 150, step: 3, from: 17.45, to: 19.7 },
};
const POP_MAX = { w: 2.5, h: 2.5 };

// Chaos cards before the platform exists (design px, without the badge margin)
export const CHAOS = [
  { id: "paper", w: 150, h: 190, rot: -0.12, at: 0.05 },
  { id: "sheet", w: 200, h: 140, rot: 0.07, at: 0.3 },
  { id: "mail", w: 190, h: 120, rot: 0.09, at: 0.55 },
  { id: "note", w: 130, h: 130, rot: -0.1, at: 0.8 },
];
export const CHAOS_MARGIN = 18; // badge overhang around each chaos card, design px
export const CHAOS_SCALE = 1.45; // chaos cards are drawn larger so the opening reads

// Red chips that pile up faster and faster (atlas cells in pphTextures.js)
export const CHIP_TEXT = [
  "#REF!",
  "Overdue",
  "No photo",
  "Who approved?",
  "v3_FINAL (2)",
  "No reply",
  "Duplicate job",
  "Lost form",
];
export const CHIP_COUNT = 18;
export const CHIP_SIZE = { w: 1.3, h: 0.32 };

// The six platform tiles. Each lands on a station corner when that part is built.
export const TILES = [
  { id: "apps", name: "Power Apps", station: "left", corner: "tl", land: 3.5 },
  {
    id: "dataverse",
    name: "Dataverse",
    station: "table",
    corner: "tl",
    land: 9.3,
  },
  {
    id: "automate",
    name: "Power Automate",
    station: "flow",
    corner: "tl",
    land: 10.4,
  },
  { id: "ai", name: "AI Builder", station: "flow", corner: "tr", land: 11.0 },
  { id: "bi", name: "Power BI", station: "report", corner: "tl", land: 20.45 },
  {
    id: "pages",
    name: "Power Pages",
    station: "left",
    corner: "bl",
    land: 25.6,
  },
];
export const FINALE = { lift: 28.75, grid: 29.35, fold: 30.4 };

// ── Layout ──────────────────────────────────────────────────────────────────
// Two arrangements, blended by k: 0 = landscape stage (a left-to-right row),
// 1 = portrait stage (a zigzag column). Positions are station centres.

const WIDE = {
  left: [-5.3, 0.05, 0],
  table: [-1.7, -0.3, -0.3],
  flow: [1.9, 0.25, 0],
  report: [5.5, -0.3, -0.25],
  rot: { left: 0.18, table: 0.07, flow: -0.06, report: -0.16 },
  chaos: [
    [-4.4, 0.85, 0.2],
    [-1.5, -1.05, 0.4],
    [1.45, 1.15, 0.1],
    [4.3, -0.7, 0.3],
  ],
  grid: { c: [0.1, 0.0, 1.2], cols: 3 },
};
const TALL = {
  left: [-1.45, 4.7, 0],
  table: [1.55, 1.7, -0.3],
  flow: [-1.4, -2.3, 0],
  report: [1.6, -6.1, -0.25],
  rot: { left: 0.12, table: -0.06, flow: 0.06, report: -0.1 },
  chaos: [
    [-0.95, 1.75, 0.2],
    [0.9, 0.6, 0.4],
    [-0.9, -0.65, 0.1],
    [1.0, -1.7, 0.3],
  ],
  grid: { c: [0.0, -0.2, 1.2], cols: 2 },
};

const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// k from the stage's shape and width (CSS px). Narrow stages need the tall layout
// even when they are square, so that close-ups stay large enough to read.
export const layoutK = (aspect, width) =>
  inOut(
    Math.max(
      clamp01((1.08 - aspect) / (1.08 - 0.78)),
      clamp01((620 - width) / (620 - 480)),
    ),
  );

export const layoutAt = (k) => ({
  k,
  left: mix3(WIDE.left, TALL.left, k),
  table: mix3(WIDE.table, TALL.table, k),
  flow: mix3(WIDE.flow, TALL.flow, k),
  report: mix3(WIDE.report, TALL.report, k),
  rot: Object.fromEntries(
    Object.keys(WIDE.rot).map((id) => [
      id,
      lerp(WIDE.rot[id], TALL.rot[id], k),
    ]),
  ),
  chaos: WIDE.chaos.map((p, i) => mix3(p, TALL.chaos[i], k)),
  grid: {
    c: mix3(WIDE.grid.c, TALL.grid.c, k),
    cols: k < 0.5 ? WIDE.grid.cols : TALL.grid.cols,
  },
});

// Left slot holds the phone (acts 1–2), then the portal (act 3)
export const leftSize = (t) => (t < 25.2 ? SIZE.phone : SIZE.portal);

// World y of a flow step's centre
export const stepY = (L, k) =>
  L.flow[1] + SIZE.flow.h / 2 - (FLOW_STEP_Y[k] + FLOW_STEP_H / 2) / 100;

// Where the popout for step k floats: beside the flow on a landscape stage,
// below (steps 0–1) or above (steps 2–3) the step on a portrait stage
export const popoutAt = (L, k, size = POP_MAX) => {
  const y = stepY(L, k);
  // Beside the flow, kept below the AI Builder tile that hangs off its top corner
  const flowTop = L.flow[1] + SIZE.flow.h / 2;
  const beside = [
    L.flow[0] + SIZE.flow.w / 2 + 0.25 + size.w / 2,
    Math.min(y, flowTop - 0.45 - size.h / 2),
    L.flow[2] + 0.5,
  ];
  const off = FLOW_STEP_H / 200 + 0.15 + size.h / 2;
  const stacked = [L.flow[0], k < 2 ? y - off : y + off, L.flow[2] + 0.7];
  return mix3(beside, stacked, L.k);
};

// Tile dock: hangs off a station corner (tl, tr or bl) so it never covers the
// card's content
export const tileDock = (L, tile, t) => {
  const size = tile.station === "left" ? leftSize(t) : SIZE[tile.station];
  const [x, y, z] = L[tile.station];
  const sx = tile.corner === "tr" ? 1 : -1;
  const sy = tile.corner === "bl" ? -1 : 1;
  // On a portrait stage the flow's two tiles sit above the card instead of hanging
  // off its sides, so its first close-up stays narrow (and readable on phones)
  const up = tile.station === "flow" ? L.k : 0;
  return [
    x + sx * lerp(size.w / 2 + 0.3, size.w / 2 - SIZE.tile / 2 - 0.05, up),
    y + sy * (size.h / 2 + lerp(0.28, SIZE.tile / 2 + 0.1, up)),
    z + 0.35,
  ];
};

// Tile slot in the finale grid
export const tileGridAt = (L, i) => {
  const { c, cols } = L.grid;
  const rows = Math.ceil(TILES.length / cols);
  const gap = 0.3;
  const step = SIZE.tile + gap;
  const col = i % cols;
  const row = Math.floor(i / cols);
  return [
    c[0] + (col - (cols - 1) / 2) * step,
    c[1] - (row - (rows - 1) / 2) * step,
    c[2],
  ];
};

// ── Camera ──────────────────────────────────────────────────────────────────
// Each shot frames a box (centre, width, height) from a direction, with optional
// roll for disorder. Keys: the camera starts moving at t0 and arrives at t.

const rect = (c, w, h) => ({
  x0: c[0] - w / 2,
  x1: c[0] + w / 2,
  y0: c[1] - h / 2,
  y1: c[1] + h / 2,
});
const union = (...rs) => ({
  x0: Math.min(...rs.map((r) => r.x0)),
  x1: Math.max(...rs.map((r) => r.x1)),
  y0: Math.min(...rs.map((r) => r.y0)),
  y1: Math.max(...rs.map((r) => r.y1)),
});
const box = (r, pad, z = 0) => ({
  c: [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, z],
  w: r.x1 - r.x0 + pad * 2,
  h: r.y1 - r.y0 + pad * 2,
});
const tileRect = (p) => rect(p, SIZE.tile, SIZE.tile);
const stationRect = (L, id, size) => rect(L[id], size.w, size.h);

// The rectangle each named shot frames, for the current layout
const SHOTS = {
  chaos: (L) =>
    box(
      union(
        ...CHAOS.map((c, i) =>
          rect(
            L.chaos[i],
            ((c.w + 40) / 100) * CHAOS_SCALE,
            ((c.h + 40) / 100) * CHAOS_SCALE,
          ),
        ),
      ),
      0.25,
    ),
  phone: (L) =>
    box(
      union(
        stationRect(L, "left", SIZE.phone),
        tileRect(tileDock(L, TILES[0], 0)),
      ),
      0.3,
    ),
  table: (L) =>
    box(
      union(
        stationRect(L, "table", SIZE.table),
        tileRect(tileDock(L, TILES[1], 0)),
      ),
      0.35,
    ),
  step: (L, k) => {
    const r = [
      rect([L.flow[0], stepY(L, k)], SIZE.flow.w, FLOW_STEP_H / 100 + 0.3),
      rect(popoutAt(L, k), POP_MAX.w, POP_MAX.h),
    ];
    // The first stop also shows the flow's header and both of its tiles
    if (k === 0)
      r.push(
        tileRect(tileDock(L, TILES[2], 0)),
        tileRect(tileDock(L, TILES[3], 0)),
      );
    return box(union(...r), 0.3);
  },
  flowTable: (L) =>
    box(
      union(
        stationRect(L, "table", SIZE.table),
        stationRect(L, "flow", SIZE.flow),
      ),
      0.55,
    ),
  report: (L) =>
    box(
      union(
        stationRect(L, "report", SIZE.report),
        tileRect(tileDock(L, TILES[4], 0)),
      ),
      0.35,
    ),
  portal: (L) =>
    box(
      union(
        stationRect(L, "left", SIZE.portal),
        tileRect(tileDock(L, TILES[0], 26)),
        tileRect(tileDock(L, TILES[5], 26)),
      ),
      0.3,
    ),
  wide: (L) =>
    box(
      union(
        stationRect(L, "left", SIZE.portal),
        stationRect(L, "table", SIZE.table),
        stationRect(L, "flow", SIZE.flow),
        stationRect(L, "report", SIZE.report),
        ...TILES.map((tile) => tileRect(tileDock(L, tile, 26))),
      ),
      0.4,
    ),
  grid: (L) =>
    box(union(...TILES.map((_, i) => tileRect(tileGridAt(L, i)))), 0.75, 1.2),
};

// dir: camera offset direction from the target (normalised in the engine)
export const CAMERA = [
  { t0: 0, t: 0, shot: "chaos", dir: [0.1, 0.22, 1], roll: 0.05 },
  { t0: 2.8, t: 3.55, shot: "phone", dir: [0.3, 0.1, 1] },
  { t0: 8.3, t: 9.1, shot: "table", dir: [0.12, -0.12, 1] },
  { t0: 10.0, t: 10.75, shot: "step", k: 0, dir: [-0.2, 0.16, 1] },
  { t0: 12.5, t: 12.95, shot: "step", k: 1, dir: [-0.16, 0.08, 1] },
  { t0: 15.05, t: 15.5, shot: "step", k: 2, dir: [-0.12, 0.0, 1] },
  { t0: 16.95, t: 17.4, shot: "step", k: 3, dir: [-0.08, -0.08, 1] },
  { t0: 18.8, t: 19.5, shot: "flowTable", dir: [0.06, 0.05, 1] },
  { t0: 20.0, t: 20.75, shot: "report", dir: [-0.3, 0.1, 1] },
  { t0: 25.1, t: 25.85, shot: "portal", dir: [0.28, -0.1, 1] },
  { t0: 28.0, t: 28.7, shot: "wide", dir: [0, 0.07, 1] },
  { t0: 28.8, t: 29.5, shot: "grid", dir: [0, 0.02, 1] },
  // Back to the opening shot while everything is folded away: a seamless loop
  { t0: 30.4, t: LOOP, shot: "chaos", dir: [0.1, 0.22, 1], roll: 0.05 },
];

export const shotBox = (key, L) => SHOTS[key.shot](L, key.k);

// ── Story state ─────────────────────────────────────────────────────────────
// Layout-free values for every element at time t. The engine adds positions.

const FINALE_ON = (t) => win(t, 27.9, 28.5, FINALE.lift, FINALE.lift + 0.4);
const folded = (t, stagger = 0) => crtOff(t, FINALE.fold + stagger, 0.32);

export const storyAt = (t) => {
  const s = {};

  // ── Before: chaos ──
  s.grey = win(t, 2.4, 2.6, 3.05, 3.3); // freeze drains colour
  s.gridSweep = span(t, 2.45, 3.0); // light band across the grid during the freeze
  s.finaleSweep = span(t, 30.35, 31); // and again as everything folds
  s.tremble = t < 2.4 ? 1 : 0;
  s.chaos = CHAOS.map((c, i) => {
    const inn = snapIn(t, c.at);
    const off = crtOff(t, 2.8 + i * 0.08, 0.3);
    return {
      o: off.gone ? 0 : inn.o,
      s: inn.s,
      sx: off.sx,
      sy: off.sy,
      flash: off.flash,
      // Fly towards the left slot as it collapses
      gather: ramp(t, 2.8 + i * 0.08, 3.15 + i * 0.08),
    };
  });
  s.chipsFold = 2.85;

  // ── Stations: appear, focus (camera on it = 1, otherwise ~0.3) and fold ──
  const lit = (a, b) => win(t, a, a + 0.3, b, b + 0.4);
  const finale = FINALE_ON(t);
  const station = (appear, focusWins, foldAt) => {
    const inn = snapIn(t, appear);
    const focus = Math.max(
      0.3,
      finale,
      ...focusWins.map(([a, b]) => lit(a, b)),
    );
    const off = folded(t, foldAt);
    return {
      o: off.gone
        ? 0
        : inn.o * focus * (1 - 0.7 * ramp(t, FINALE.lift, FINALE.lift + 0.4)),
      s: inn.s,
      sx: off.sx,
      sy: off.sy,
      flash: off.flash,
    };
  };
  s.phone = station(3.2, [[3.2, 8.9]], 0);
  const phoneOff = crtOff(t, 24.9, 0.3);
  s.phone.o *= phoneOff.gone ? 0 : 1;
  s.phone.sx *= phoneOff.sx;
  s.phone.sy *= phoneOff.sy;
  s.phone.flash = Math.max(s.phone.flash, phoneOff.flash);
  s.portal = station(25.2, [[25.2, 27.9]], 0);
  s.portal.o *= t >= 25.2 ? 1 : 0;
  s.table = station(
    3.7,
    [
      [8.6, 10.3],
      [18.8, 20.0],
    ],
    0.06,
  );
  s.flow = station(3.85, [[10.0, 20.1]], 0.12);
  s.report = station(4.0, [[20.0, 25.3]], 0.18);
  // Light sweep across a station just after its tile lands
  const sweep = (at) => lerp(-0.6, 1.8, span(t, at, at + 0.55));
  s.phone.sweep = sweep(3.55);
  s.table.sweep = sweep(9.35);
  s.flow.sweep = sweep(10.45);
  s.report.sweep = sweep(20.5);
  s.portal.sweep = sweep(25.65);

  // ── River: lit length, travelling head and finale pulses ──
  s.river = {
    track: ramp(t, 3.7, 4.3) * (1 - span(t, FINALE.fold, FINALE.fold + 0.4)),
    // Segments: left→table (act 1), table→flow (act 2), flow→report (act 3)
    seg: [ramp(t, 8.25, 9.25), ramp(t, 10.1, 10.8), ramp(t, 20.1, 20.6)],
    // Head: { seg, p, reverse } while something is travelling
    head:
      t >= 8.25 && t <= 9.3
        ? { seg: 0, p: span(t, 8.25, 9.25) }
        : t >= 10.1 && t <= 10.85
          ? { seg: 1, p: span(t, 10.1, 10.8) }
          : t >= 20.1 && t <= 20.65
            ? { seg: 2, p: span(t, 20.1, 20.6) }
            : t >= 25.3 && t <= 25.85
              ? { seg: 0, p: 1 - span(t, 25.3, 25.8) }
              : null,
    flow: Math.max(win(t, 27.9, 28.4, 30.2, 30.6), 0),
  };

  // ── The saved job record flying along the river ──
  s.packet = {
    o: win(t, 8.2, 8.35, 9.1, 9.3),
    p: inOut(span(t, 8.25, 9.25)),
  };

  // ── Tiles ──
  s.tiles = TILES.map((tile, i) => {
    const fly = span(t, tile.land - 0.45, tile.land);
    const toGrid = inOut(
      span(t, FINALE.lift + i * 0.05, FINALE.grid + i * 0.05),
    );
    const off = folded(t, 0.02 * i);
    const appear = t >= tile.land - 0.45;
    // Settle with one overshoot on landing
    const settle = span(t, tile.land, tile.land + 0.3);
    return {
      o: off.gone || !appear ? 0 : clamp01(fly * 4),
      fly,
      land: back(fly),
      bump: settle > 0 && settle < 1 ? Math.sin(settle * Math.PI) * 0.06 : 0,
      toGrid,
      sx: off.sx,
      sy: off.sy,
      flash: off.flash,
      // Highlight running across the tiles: wide shot, then the grid
      sweep: Math.max(
        lerp(-0.6, 1.8, span(t, 28.2 + i * 0.08, 28.7 + i * 0.08)),
        lerp(-0.6, 1.8, span(t, 29.6 + i * 0.1, 30.1 + i * 0.1)),
      ),
    };
  });

  // ── Popouts ──
  s.pop = Object.fromEntries(
    Object.entries(POPOUTS).map(([id, p]) => {
      const inn = ramp(t, p.from, p.from + 0.35, out);
      const leave = ramp(t, p.to - 0.3, p.to);
      return [
        id,
        {
          o: inn * (1 - leave),
          rise: (1 - inn) * 0.12 - leave * 0.08,
          s: lerp(0.96, 1, inn),
        },
      ];
    }),
  );
  // The work order drops into its step instead of fading
  s.pop.doc.o = ramp(t, 15.5, 15.85, out) * (1 - ramp(t, 16.95, 17.15));
  s.pop.doc.rise = (1 - ramp(t, 15.5, 15.85, out)) * 0.12;
  s.pop.doc.fly = ramp(t, 16.7, 17.1);

  return s;
};

// ── Card screen states (drawn by pphTextures.js) ────────────────────────────
// Rounded so the engine only redraws a texture when something visible changes.

const r2 = (v) => Math.round(v * 100) / 100;

export const phoneUi = (t) => {
  const move = ramp(t, 7.85, 8.05);
  const r0 = span(t, 7.5, 7.95);
  const r1 = span(t, 8.05, 8.55);
  return {
    rows: [0, 1, 2, 3, 4, 5].map((i) =>
      r2(ramp(t, 3.6 + i * 0.12, 3.95 + i * 0.12, out)),
    ),
    ph0: t < 4.25,
    site: typed(t, "Penrith depot", 4.3, 5.4),
    ph1: t < 5.55,
    issue: typed(t, "Leaking valve", 5.6, 6.6),
    cam: r2(1 - ramp(t, 6.95, 7.15)),
    photo: r2(ramp(t, 6.95, 7.25)),
    flash: r2(win(t, 6.85, 6.92, 6.95, 7.35) * 0.85),
    high: r2(ramp(t, 7.5, 7.7)),
    touch: {
      o: r2(win(t, 7.3, 7.45, 8.25, 8.45)),
      x: r2(lerp(161, 115, move)),
      y: r2(lerp(368, 420, move)),
    },
    ripple0: r0 > 0 && r0 < 1 ? r2(r0) : 0,
    ripple1: r1 > 0 && r1 < 1 ? r2(r1) : 0,
    saved: r2(ramp(t, 8.1, 8.3)),
  };
};

export const TABLE_ROWS = [
  { site: "Blacktown", status: "booked" },
  { site: "Ryde", status: "done" },
  { site: "Liverpool", status: "done" },
  { site: "Hornsby", status: "booked" },
];

export const tableUi = (t) => ({
  shift: r2(ramp(t, 9.0, 9.5)),
  lastRow: r2(1 - ramp(t, 9.0, 9.35)),
  newRow: r2(ramp(t, 9.1, 9.55)),
  flash: r2(
    0.35 *
      Math.max(win(t, 9.15, 9.4, 9.9, 11.5), win(t, 14.9, 15.1, 15.6, 16.6)),
  ),
  count: t < 9.3 ? "128 rows" : "129 rows",
  approved: r2(ramp(t, 15.0, 15.3)),
});

export const flowUi = (t) => ({
  status: r2(ramp(t, 18.7, 19.0)),
  steps: STEPS.map((step) => {
    const [a, b] = step.run;
    const running = t >= a && t < b + 0.05;
    return {
      started: r2(ramp(t, a - 0.2, a)),
      done: r2(ramp(t, b, b + 0.2)),
      glow: r2(win(t, a - 0.1, a + 0.15, b - 0.1, b + 0.4)),
      spin: r2(win(t, a, a + 0.1, b - 0.05, b + 0.05)),
      angle: running ? Math.round(((t - a) * 430) % 360) : 0,
      tick: r2(lerp(0.4, 1, back(span(t, b, b + 0.3)))),
    };
  }),
  subA: r2(1 - ramp(t, 12.2, 12.45)),
  subB: r2(ramp(t, 12.3, 12.6)),
  // Token hopping down between steps: [from step, progress]
  token:
    [
      [12.4, 12.9, 0],
      [15.0, 15.5, 1],
      [16.9, 17.4, 2],
    ]
      .filter(([a, b]) => t >= a && t <= b)
      .map(([a, b, k]) => [k, r2(inOut(span(t, a, b)))])[0] || null,
});

export const popUi = {
  ai: (t) => ({
    scan: r2(span(t, 11.1, 11.95)),
    scanO: r2(win(t, 11.1, 11.2, 11.85, 12.0)),
    box: r2(ramp(t, 11.55, 11.75)),
    tags: [0, 1, 2].map((i) =>
      r2(ramp(t, 11.8 + i * 0.15, 12.0 + i * 0.15, out)),
    ),
  }),
  ok: (t) => {
    const cm = ramp(t, 13.5, 14.1);
    return {
      cursorO: r2(win(t, 13.3, 13.5, 14.6, 14.8)),
      cx: r2(lerp(236, 76, cm)),
      cy: r2(lerp(182, 138, cm)),
      press: r2(win(t, 14.15, 14.25, 14.3, 14.5)),
      buttons: r2(1 - ramp(t, 14.45, 14.6)),
      stamp: r2(ramp(t, 14.5, 14.7)),
    };
  },
  doc: (t) => ({
    lines: [0, 1, 2, 3, 4].map((i) =>
      r2(ramp(t, 15.7 + i * 0.1, 16.0 + i * 0.1)),
    ),
  }),
  chat: (t) => {
    const typing = t >= 17.6 && t < 18.1;
    return {
      typing: r2(win(t, 17.6, 17.7, 18.0, 18.1)),
      msg: r2(ramp(t, 18.05, 18.25)),
      dots: [0, 1, 2].map((i) =>
        typing ? r2(3 * Math.max(0, Math.sin(t * 12 - i * 0.9))) : 0,
      ),
    };
  },
};

export const BARS = [
  { day: "Mon", v: 8 },
  { day: "Tue", v: 9 },
  { day: "Wed", v: 7 },
  { day: "Thu", v: 11 },
  { day: "Fri", v: 7 }, // goes to 8 when the Penrith job lands
];
export const LAST_WEEK = [6, 7, 9, 8, 6];
export const BUSIEST = 3;

export const reportUi = (t) => {
  const live = t >= 20.8 ? (t * 0.8) % 1 : 0;
  return {
    bars: BARS.map((bar, i) => {
      const grow = ramp(t, 21.0 + i * 0.12, 21.7 + i * 0.12, out);
      const v = i === BARS.length - 1 ? bar.v + ramp(t, 22.95, 23.25) : bar.v;
      return r2(v * grow);
    }),
    jobs:
      t < 21
        ? "–"
        : t < 23.05
          ? String(Math.round(42 * ramp(t, 21.0, 22.4, out)))
          : "43",
    time:
      t < 21.2 ? "–" : `${(1.8 * ramp(t, 21.2, 22.4, out)).toFixed(1)} days`,
    flash: r2(0.5 * win(t, 23.0, 23.15, 23.4, 24.0)),
    trend: r2(ramp(t, 21.8, 22.6)),
    hint: t < 23.5,
    ask:
      t < 23.5
        ? ""
        : t < 24.75
          ? typed(t, "Which day was busiest?", 23.5, 24.6)
          : "Thursday, 11 jobs",
    answered: t >= 24.75,
    hi: r2(ramp(t, 24.8, 25.05)),
    live: t >= 20.8 ? r2(live) : -1,
  };
};

export const PORTAL_STEPS = [
  { label: "Logged" },
  { label: "Approved" },
  { label: "Booked", sub: "Thu 10am" },
  { label: "Fixed" },
];

export const portalUi = (t) => {
  const ring = t >= 27.3 ? ((t - 27.3) * 0.9) % 1 : -1;
  return {
    steps: [26.0, 26.45, 26.95].map((a) => r2(ramp(t, a, a + 0.25))),
    fill: r2(ramp(t, 26.2, 26.45) + ramp(t, 26.7, 26.95)),
    sub: r2(ramp(t, 27.15, 27.4)),
    ring: ring < 0 ? -1 : r2(ring),
  };
};
