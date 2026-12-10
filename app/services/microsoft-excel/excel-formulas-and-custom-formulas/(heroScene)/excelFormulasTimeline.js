// app/services/microsoft-excel/excel-formulas-and-custom-formulas/(heroScene)/excelFormulasTimeline.js

/*
  Story, timing, layout and camera for the Excel Formulas hero.

  Plain module: no three.js and no DOM. The client component imports BEATS
  from here for the step labels without pulling in three.js, and every frame
  is a pure function of time, so pause, seek, looping and reduced-motion
  stills come for free.

  Story: one formula nested nine levels deep breaks the sheet. It explodes
  into three layers spread out in depth (Lookups, Totals, Custom). The camera
  pushes through them and the tiles fix each one, then the layers collapse
  back into the sheet as one short custom function.

  Pacing: slower than the first heroes. The camera holds about 5 s on each
  layer, and every change finishes at least 3 s before the camera moves on.
*/

/* ─── Constants ──────────────────────────────────────────────────────────── */
export const LOOP = 33; // real seconds
export const FOV = 26; // long-lens feel
export const DP = 100; // design px per world unit

// World sizes. "compact" is used on narrow stages (phones), where the
// textures are redrawn narrower with larger type.
export const SIZES = {
  wide: { sheet: [6.0, 3.8], layer: [4.8, 2.3], tile: [1.8, 0.66] },
  compact: { sheet: [3.6, 2.9], layer: [3.6, 2.4], tile: [1.75, 0.66] },
};

// Sheet card geometry in design px, measured from the card's top-left
// corner. The textures draw from it and the macro shot aims at its cells.
export const SHEET_GEOM = {
  wide: {
    pad: 18,
    barY: 18,
    barH: 48,
    headY: 76,
    headH: 34,
    rowH: 36,
    rows: 5,
    totalH: 36,
    statusY: 334,
    statusH: 28,
    cols: [18, 198, 300, 418, 582], // Product, State, Units, Margin
    marginCol: 3,
    font: 16,
  },
  compact: {
    pad: 14,
    barY: 14,
    barH: 38,
    headY: 60,
    headH: 28,
    rowH: 27,
    rows: 5,
    totalH: 28,
    statusY: 254,
    statusH: 22,
    cols: [14, 140, 206, 346], // Product, State, Margin
    marginCol: 2,
    font: 18,
  },
};

// Red problem chips around the sheet. Offsets are world units from the sheet
// centre; "tall" is null where a chip would crowd the compact sheet.
// Each chip belongs to the layer whose fix removes it.
export const CHIPS = [
  { label: "Lookup failed", layer: 0, wide: [3.38, 0.62], tall: [-1.0, -1.52] },
  { label: "Nested 9 deep", layer: 0, wide: [-1.2, 2.05], tall: [-0.9, 1.52] },
  { label: "Column deleted", layer: 0, wide: [3.45, -0.28], tall: null },
  { label: "Wrong total", layer: 1, wide: [0.6, -1.18], tall: [0.95, -1.52] },
  { label: "Hard-coded 0.1", layer: 1, wide: [-2.0, -2.06], tall: null },
  { label: "Copied 1,400 times", layer: 2, wide: [1.75, -2.06], tall: null },
  { label: "Slow to recalc", layer: 1, wide: [2.05, -1.58], tall: null },
  { label: "Who wrote this?", layer: 2, wide: [1.7, 2.05], tall: [0.95, 1.52] },
];

// Deliverable tiles, two per layer, in the order they fly in
export const TILES = [
  { name: "Formula repair", glyph: "repair", layer: 0 },
  { name: "XLOOKUP & INDEX/MATCH", glyph: "lookup", layer: 0 },
  { name: "SUMIFS & SUMPRODUCT", glyph: "sum", layer: 1 },
  { name: "Dynamic arrays", glyph: "spill", layer: 1 },
  { name: "LAMBDA functions", glyph: "lambda", layer: 2 },
  { name: "VBA custom functions", glyph: "code", layer: 2 },
];

/* ─── Beats ──────────────────────────────────────────────────────────────── */
// jump: just after the camera arrives (what a step button seeks to)
// still: the frame shown for that beat when reduced motion is on
export const BEATS = [
  { label: "Tangled", start: 0, end: 6.0, jump: 0.7, still: 4.6 },
  { label: "Lookups", start: 6.0, end: 12.8, jump: 7.8, still: 11.0 },
  { label: "Totals", start: 12.8, end: 19.4, jump: 14.2, still: 17.6 },
  { label: "Custom", start: 19.4, end: 26.0, jump: 20.8, still: 23.6 },
  { label: "Result", start: 26.0, end: LOOP, jump: 26.0, still: 30.6 },
];

// Story timings in seconds
const T = {
  on: [0, 0.6], // CRT-on of the sheet
  chips: [0.9, 4.9], // first and last chip arrive
  freeze: [5.4, 6.0],
  sheetBack: [6.0, 7.2], // sheet recedes as the layers peel out
  emerge: [
    [6.3, 7.7], // L1 travels furthest, so it leaves last and lands last
    [6.2, 7.4],
    [6.1, 7.0],
  ],
  tiles: [7.9, 14.4, 21.0], // first tile of each layer launches
  fix: [8.9, 15.4, 22.0], // concertina fix starts (lasts 1 s)
  sheetHome: [24.3, 25.0],
  land: [25.9, 25.4, 25.0], // collapse: L3 lands first, L1 last
  off: [32.2, 32.6], // CRT-off
};

// Opacity focus: [time, sheet, [L1, L2, L3]], blended with smooth()
const FOCUS = [
  [0, 1, [0.3, 0.3, 0.3]],
  [6.0, 1, [0.3, 0.3, 0.3]],
  [7.2, 0.15, [1, 0.3, 0.3]],
  [12.8, 0.15, [1, 0.3, 0.3]],
  [13.8, 0.15, [0.3, 1, 0.3]],
  [19.4, 0.15, [0.3, 1, 0.3]],
  [20.4, 0.15, [0.3, 0.3, 1]],
  [24.3, 0.15, [0.3, 0.3, 1]],
  [25.0, 1, [1, 1, 1]],
  [LOOP, 1, [1, 1, 1]],
];

// Camera keys: two keys with the same shot are a hold (slow push-in),
// different shots are a travel (eased, with a pull-back in the middle).
// The last key matches the first so the loop restarts cleanly.
const CAMERA_KEYS = [
  [0, "macro"],
  [1.8, "macro"],
  [3.4, "sheet"],
  [6.0, "sheet"],
  [7.8, "l1"],
  [12.8, "l1"],
  [14.2, "l2"],
  [19.4, "l2"],
  [20.8, "l3"],
  [24.4, "l3"],
  [25.8, "payA"],
  [28.6, "payA"],
  [29.4, "payB"],
  [32.4, "payB"],
  [LOOP, "macro"],
];

/* ─── Easing helpers ─────────────────────────────────────────────────────── */
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * (3 - 2 * k);
export const easeInOut = (k) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const bump = (k) => Math.sin(Math.PI * clamp01(k));

// Ease out with one small overshoot
export const snap = (k) => {
  if (k <= 0) return 0;
  if (k >= 1) return 1;
  const c1 = 1.4;
  const x = k - 1;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};

// Stable pseudo-random 0..1 for a number (stepped tremble)
export const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

// CRT power on and off: [scaleX, scaleY, flash]. A point grows into a line,
// then the line opens into the card (and the reverse for off).
export const crtOn = (k) => {
  if (k <= 0) return [0, 0, 0];
  if (k >= 1) return [1, 1, 0];
  const sx = smooth(seg(k, 0, 0.45));
  const sy = k < 0.45 ? 0.02 : lerp(0.02, 1, snap(seg(k, 0.45, 1)));
  return [sx, sy, bump(seg(k, 0.3, 0.8))];
};
export const crtOff = (k) => {
  if (k <= 0) return [1, 1, 0];
  if (k >= 1) return [0, 0, 0];
  const sy = k < 0.5 ? lerp(1, 0.02, smooth(seg(k, 0, 0.5))) : 0.02;
  const sx = k < 0.5 ? 1 : lerp(1, 0, smooth(seg(k, 0.5, 1)));
  return [sx, sy, bump(seg(k, 0.2, 0.7))];
};

const wrap = (t) => ((t % LOOP) + LOOP) % LOOP;
const lerp3 = (a, b, k) => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const beatAt = (time) => {
  const t = wrap(time);
  for (let i = BEATS.length - 1; i >= 0; i -= 1) {
    if (t >= BEATS[i].start) return i;
  }
  return 0;
};

/* ─── Layout ─────────────────────────────────────────────────────────────── */
// 0 = wide arrangement, 1 = tall. Uses the stage width as well as its
// aspect, and keeps the blend band narrow so half-way layouts never show.
export const layoutBlend = (stageW, aspect) =>
  Math.max(smooth(seg(stageW, 600, 570)), smooth(seg(aspect, 0.95, 0.85)));

// Below this stage width the textures are redrawn in their compact form
export const isCompact = (stageW) => stageW < 585;

// Centre of a sheet cell, in world units from the sheet centre
const cellCentre = (g, [w, h], row, col) => {
  const x = (g.cols[col] + g.cols[col + 1]) / 2;
  const y = g.headY + g.headH + g.rowH * (row + 0.5);
  return [x / DP - w / 2, h / 2 - y / DP];
};

const blendShot = (a, b, k) => ({
  c: lerp3(a.c, b.c, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  yaw: lerp(a.yaw, b.yaw, k),
  pitch: lerp(a.pitch, b.pitch, k),
  roll: lerp(a.roll, b.roll, k),
});

export const layout = (n, compact) => {
  const sizes = compact ? SIZES.compact : SIZES.wide;
  const geom = compact ? SHEET_GEOM.compact : SHEET_GEOM.wide;
  const [sw, sh] = sizes.sheet;
  const [lw, lh] = sizes.layer;
  const [tw, th] = sizes.tile;

  // The sheet starts and ends here, and recedes to "back" while the
  // layers are spread out in front of it.
  const home = [0, 0, -18];
  const back = [0, 0, -27];

  // Layers spread towards the camera, 9 units apart. A small zigzag (x when
  // wide, y when tall) lets the camera slip past each one.
  const zigX = [-0.7, 0.7, -0.5];
  const zigY = [0.3, -0.3, 0.25];
  const layers = [0, 1, 2].map((i) => [
    lerp(zigX[i], 0, n),
    lerp(0, zigY[i], n),
    -9 * i,
  ]);

  // Where the layers peel out of: the sheet's formula bar
  const fxSpot = [home[0], home[1] + sh / 2 - 0.45, home[2]];

  // Tiles dock in a row above their layer
  const docks = TILES.map((tile, m) => {
    const p = layers[tile.layer];
    const j = m % 2;
    return [p[0] + (j - 0.5) * (tw + 0.14), p[1] + lh / 2 + 0.18 + th / 2, p[2] + 0.05];
  });

  // Payoff slots: wide frames the sheet with a row of three tiles above and
  // below; tall puts a 2 × 3 block under the sheet.
  const slotWide = (m) => {
    const k = m % 3;
    const sign = m < 3 ? 1 : -1;
    return [(k - 1) * (tw + 0.15), sign * (sh / 2 + 0.22 + th / 2), 0.05];
  };
  const slotTall = (m) => {
    const r = Math.floor(m / 2);
    const c = m % 2;
    return [(c - 0.5) * (tw + 0.12), -(sh / 2 + 0.35 + th / 2 + r * (th + 0.12)), 0.05];
  };
  const slots = TILES.map((_, m) => add3(home, lerp3(slotWide(m), slotTall(m), n)));

  /* Shots: boxes framed from a direction, so one list works at every width */
  const cell = cellCentre(geom, sizes.sheet, 0, geom.marginCol);
  const layerShot = (i, yaw, pitch) => {
    const p = layers[i];
    const bw = Math.max(lw, 2 * tw + 0.14);
    return {
      c: [p[0], p[1] + (0.18 + th) / 2, p[2]],
      w: bw + 0.2,
      h: lh + 0.18 + th + 0.2,
      yaw,
      pitch,
      roll: 0,
    };
  };
  const payWide = {
    c: home,
    w: Math.max(sw, 3 * tw + 0.3) + 0.2,
    h: sh + 2 * (0.22 + th) + 0.2,
    yaw: -0.05,
    pitch: 0.02,
    roll: 0,
  };
  const payTallSheet = { c: home, w: sw + 0.2, h: sh + 0.2, yaw: -0.05, pitch: 0.02, roll: 0 };
  const blockH = 3 * th + 0.24;
  const payTallTiles = {
    c: [home[0], home[1] - (sh / 2 + 0.35 + blockH / 2), home[2]],
    w: 2 * tw + 0.12 + 0.2,
    h: blockH + 0.2,
    yaw: 0,
    pitch: 0,
    roll: 0,
  };

  const shots = {
    // Extreme close-up on the #N/A cell to open
    macro: {
      c: [cell[0] + (compact ? 0.3 : 0.35), cell[1], home[2]],
      w: compact ? 1.8 : 2.2,
      h: compact ? 0.9 : 1.0,
      yaw: 0.22,
      pitch: 0.08,
      roll: 0.05,
    },
    // The whole broken sheet with its chips
    sheet: {
      c: [home[0] + (compact ? 0 : 0.45), home[1], home[2]],
      w: compact ? 4.0 : 7.9,
      h: compact ? 3.4 : 4.7,
      yaw: 0.1,
      pitch: -0.06,
      roll: 0,
    },
    l1: layerShot(0, -0.12, 0.05),
    l2: layerShot(1, 0.12, -0.04),
    l3: layerShot(2, -0.08, 0.06),
    payA: blendShot(payWide, payTallSheet, n),
    payB: blendShot({ ...payWide, yaw: 0, pitch: 0 }, payTallTiles, n),
  };

  return { n, compact, sizes, geom, home, back, layers, fxSpot, docks, slots, shots };
};

/* ─── Camera ─────────────────────────────────────────────────────────────── */
// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.08) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
};

// push: 0..1 slow push-in while a shot is held (about 3.5%)
const shotState = (shot, aspect, push) => ({
  c: shot.c,
  d: fitShot(shot, aspect) * (1 - 0.035 * push),
  yaw: shot.yaw,
  pitch: shot.pitch,
  roll: shot.roll,
});

export const cameraAt = (time, L, aspect) => {
  const t = wrap(time);
  let k = 0;
  while (k < CAMERA_KEYS.length - 2 && t >= CAMERA_KEYS[k + 1][0]) k += 1;
  const [t0, id0] = CAMERA_KEYS[k];
  const [t1, id1] = CAMERA_KEYS[k + 1];
  const p = seg(t, t0, t1);
  // A key that ends a hold starts its travel from the pushed-in distance
  const push0 = k > 0 && CAMERA_KEYS[k - 1][1] === id0 ? 1 : 0;

  let s;
  if (id0 === id1) {
    s = shotState(L.shots[id0], aspect, lerp(push0, 1, smooth(p)));
  } else {
    const a = shotState(L.shots[id0], aspect, push0);
    const b = shotState(L.shots[id1], aspect, 0);
    const e = easeInOut(p);
    s = {
      c: lerp3(a.c, b.c, e),
      d: lerp(a.d, b.d, e) * (1 + 0.12 * bump(p)), // pull back mid-travel
      yaw: lerp(a.yaw, b.yaw, e),
      pitch: lerp(a.pitch, b.pitch, e),
      roll: lerp(a.roll, b.roll, e),
    };
  }

  // Disorder tilt while broken, straightening from the freeze
  const roll = s.roll + 0.035 * (1 - easeInOut(seg(t, T.freeze[0], T.freeze[0] + 0.8)));
  const dir = [
    Math.sin(s.yaw) * Math.cos(s.pitch),
    Math.sin(s.pitch),
    Math.cos(s.yaw) * Math.cos(s.pitch),
  ];
  return {
    pos: [s.c[0] + dir[0] * s.d, s.c[1] + dir[1] * s.d, s.c[2] + dir[2] * s.d],
    target: s.c,
    roll,
  };
};

/* ─── Story ──────────────────────────────────────────────────────────────── */
const focusAt = (t) => {
  let k = 0;
  while (k < FOCUS.length - 2 && t >= FOCUS[k + 1][0]) k += 1;
  const [t0, s0, l0] = FOCUS[k];
  const [t1, s1, l1] = FOCUS[k + 1];
  const e = smooth(seg(t, t0, t1));
  return { s: lerp(s0, s1, e), l: l0.map((v, i) => lerp(v, l1[i], e)) };
};

// Full state of the scene at time t (seconds) for layout L
export const storyAt = (time, L) => {
  const t = wrap(time);

  // Stepped tremble while broken (no sine drift); stops at the freeze
  const trembling = t < T.freeze[0];
  const jit = (seed, amp) =>
    trembling ? (hash(Math.floor(t * 14) + seed * 31) - 0.5) * 2 * amp : 0;

  // Freeze: colour drains to grey, then returns as the layers peel out
  const grey = smooth(seg(t, 5.4, 5.8)) * (1 - smooth(seg(t, 6.0, 6.6)));
  const focus = focusAt(t);

  const on = crtOn(seg(t, T.on[0], T.on[1]));
  const off = crtOff(seg(t, T.off[0], T.off[1]));
  const power = [on[0] * off[0], on[1] * off[1], Math.max(on[2], off[2])];

  /* Sheet */
  const back = easeInOut(seg(t, T.sheetBack[0], T.sheetBack[1]));
  const ret = easeInOut(seg(t, T.sheetHome[0], T.sheetHome[1]));
  const thud = Math.max(...T.land.map((l) => bump(seg(t, l - 0.05, l + 0.3))));
  const sheet = {
    pos: [
      L.home[0] + jit(1, 0.02),
      L.home[1] + jit(2, 0.02),
      lerp(L.home[2], L.back[2], back * (1 - ret)),
    ],
    scale: [power[0] * (1 + 0.012 * thud), power[1] * (1 + 0.012 * thud)],
    opacity: focus.s,
    flash: Math.max(power[2], thud * 0.6),
    // Each region of the sheet flips as its layer lands back in it
    ui: {
      lookup: t >= T.land[0] ? 1 : 0,
      totals: t >= T.land[1] ? 1 : 0,
      custom: t >= T.land[2] ? 1 : 0,
    },
  };

  /* Layers: peel out of the formula bar, get fixed, collapse back in */
  const layers = [0, 1, 2].map((i) => {
    const [e0, e1] = T.emerge[i];
    const pe = seg(t, e0, e1);
    const land = T.land[i];
    const pc = seg(t, land - 0.9, land);
    const stack = [L.home[0], L.home[1], L.home[2] - 0.06 * (i + 1)];
    let pos = lerp3(L.fxSpot, L.layers[i], easeInOut(pe));
    pos = lerp3(pos, stack, easeInOut(pc));
    const sc = lerp(0.3, 1, snap(pe));
    const appear = smooth(seg(t, e0, e0 + 0.35));
    const gone = 1 - smooth(seg(t, land, land + 0.35));
    // L1 and L2 start the collapse behind the camera: show them only as they
    // near the stack, so they never sweep past the lens as giant text
    const arrive = i < 2 ? smooth(seg(pc, 0.5, 0.85)) : 1;
    const visible = pc > 0 ? arrive : 1;
    return {
      pos,
      scale: [sc, sc],
      opacity: appear * gone * visible * focus.l[i],
      fix: seg(t, T.fix[i], T.fix[i] + 1.0),
      flash: Math.max(
        bump(seg(t, T.fix[i] + 0.85, T.fix[i] + 1.35)),
        bump(seg(t, land - 0.15, land + 0.25)),
      ),
    };
  });

  /* Tiles: fly in big from in front of the camera, ride with their layer,
     then settle round the finished sheet */
  const tiles = TILES.map((tile, m) => {
    const i = tile.layer;
    const j = m % 2;
    const f0 = T.tiles[i] + 0.3 * j;
    const pf = seg(t, f0, f0 + 0.9);
    const c0 = T.land[i] - 0.9 + 0.1 * j;
    const pc = seg(t, c0, c0 + 1.0);
    const dock = L.docks[m];
    const start = [dock[0], dock[1] + 0.5, dock[2] + 3.2];
    const s = snap(pf);
    let pos = [
      start[0] + (dock[0] - start[0]) * s,
      start[1] + (dock[1] - start[1]) * s,
      start[2] + (dock[2] - start[2]) * s,
    ];
    pos = lerp3(pos, L.slots[m], easeInOut(pc));
    const sc = lerp(1.5, 1, smooth(pf));
    const appear = smooth(seg(t, f0, f0 + 0.25));
    const docked = lerp(0.35, 1, clamp01((focus.l[i] - 0.3) / 0.7));
    return {
      pos,
      scale: [sc * power[0], sc * power[1]],
      opacity: appear * lerp(docked, 1, pc) * (pc > 0 && i < 2 ? smooth(seg(pc, 0.45, 0.8)) : 1),
      glow: bump(seg(t, f0 + 0.7, f0 + 1.3)) + 0.6 * bump(seg(t, c0 + 0.85, c0 + 1.3)),
      flash: power[2],
    };
  });

  /* Chips: arrive faster and faster (square-root spacing), leave by CRT-off
     when their layer is fixed */
  const chips = CHIPS.map((chip, k) => {
    const off2 = L.compact ? chip.tall : chip.wide;
    if (!off2) return null;
    const b = T.chips[0] + (T.chips[1] - T.chips[0]) * Math.sqrt(k / (CHIPS.length - 1));
    const born = snap(seg(t, b, b + 0.35));
    const d0 = T.fix[chip.layer] + 0.5;
    const die = crtOff(seg(t, d0, d0 + 0.4));
    return {
      pos: [
        sheet.pos[0] + off2[0] + jit(10 + k, 0.03),
        sheet.pos[1] + off2[1] + jit(20 + k, 0.03),
        sheet.pos[2] + 0.08,
      ],
      scale: [born * die[0] * power[0], Math.min(1, born) * die[1] * power[1]],
      opacity: t >= b ? sheet.opacity : 0,
    };
  });

  return { t, grey, sheet, layers, tiles, chips };
};
