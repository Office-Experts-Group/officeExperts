// app/services/ai-agent-development/(heroScene)/aiAgentDevelopmentTimeline.js
// Story, timing, layout and camera for the AI agent development hero.
//
// Plain module: no three.js and no DOM. The client component imports BEATS
// from here for its step labels without pulling in the 3D chunk, and the scene
// asks storyAt(t) for the full state of every element at time t. Pausing,
// seeking, looping and reduced-motion stills all fall out of that.
//
// Story: a funding application stuck in a queue splits into three layers in
// depth. The camera pushes through them; at each layer a specialist agent
// stitches every finding to its source (the signature "thread stitch"). The
// layers collapse into one review summary, a person approves it, and the next
// application arrives (the first frame again).

// ── Loop and camera ─────────────────────────────────────────────────────────
export const PACE = 1.5;
const STORY_LOOP = 21;
export const LOOP = STORY_LOOP * PACE; // real seconds
export const FOV = 26; // long-lens feel, shared by every hero

// ── Sizes in world units (100 design px = 1 unit) ───────────────────────────
export const SIZE = {
  page: { w: 2.4, h: 3.4 },
  summary: { w: 3.0, h: 2.0 },
  tile: { w: 1.45, h: 0.66 },
  source: { w: 1.3, h: 0.32 },
  policy: { w: 1.3, h: 1.8 },
  ref: { w: 1.3, h: 0.56 },
  stamp: { w: 1.15, h: 0.42 },
  chipH: 0.38,
};

// Page geometry in design px, shared with the painter so badges, rows and
// thread ends line up exactly.
export const PAGE_DP = {
  w: 240,
  h: 340,
  pad: 18,
  rows: [128, 166, 204, 242], // row centres
  rowH: 38,
  badgeX: 211, // reference badge centre
  badgeR: 11,
  tickX: 183, // tick glyph centre
};

// Page-local coordinates (page centre is 0,0)
export const pageX = (dp) => dp / 100 - SIZE.page.w / 2;
export const pageY = (dp) => SIZE.page.h / 2 - dp / 100;
const rowY = (i) => pageY(PAGE_DP.rows[i]);

// Right-hand column beside each layer: sources, policy panel, page references
export const SUPPORT_X = 2.3;
const SUPPORT_LEFT = SUPPORT_X - SIZE.source.w / 2;

// Policy panel centre and its rows in panel design px (aligned to page rows)
export const POLICY_Y = -0.05;
export const POLICY_DP = {
  rows: PAGE_DP.rows.map((_, i) =>
    Math.round((POLICY_Y + SIZE.policy.h / 2 - rowY(i)) * 100),
  ),
};

// Page-reference cards beside the financials
export const REF_Y = [-0.15, -0.8];

// Tile dock beside each layer (layer-local), above the support column
const TILE_DOCK = [SUPPORT_X, 1.25, 0.12];

// ── Beats ────────────────────────────────────────────────────────────────────
// jump: just after the camera arrives (what a step button seeks to)
// still: the settled frame shown for that beat with reduced motion
export const BEATS = [
  { label: "Stuck", start: 0, end: 3.7, jump: 0.2, still: 3.3 },
  { label: "Research", start: 3.7, end: 7.6, jump: 5.0, still: 7.3 },
  { label: "Policy", start: 7.6, end: 10.9, jump: 8.6, still: 10.6 },
  { label: "Figures", start: 10.9, end: 14.3, jump: 11.9, still: 14.1 },
  { label: "Sign-off", start: 14.3, end: STORY_LOOP, jump: 15.4, still: 18.6 },
].map((b) => ({
  ...b,
  start: b.start * PACE,
  end: b.end * PACE,
  jump: b.jump * PACE,
  still: b.still * PACE,
}));

export const beatAt = (t) => {
  const i = BEATS.findIndex((b) => t >= b.start && t < b.end);
  return i < 0 ? BEATS.length - 1 : i;
};

// ── Easing helpers (same shape in every hero) ────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
export const easeInOut = (x) => {
  const k = clamp01(x);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
export const bump = (x) => Math.sin(Math.PI * clamp01(x));
// One small overshoot, then settle
export const snap = (x) => {
  const k = clamp01(x);
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
// CRT-off: squash to a line, then to a point, with a brief flash
export const crtOff = (p) => {
  const k = clamp01(p);
  if (k <= 0) return { sx: 1, sy: 1, flash: 0, alpha: 1 };
  return {
    sy: lerp(1, 0.035, easeInOut(seg(k, 0, 0.55))),
    sx: lerp(1, 0.02, easeInOut(seg(k, 0.5, 1))),
    flash: bump(seg(k, 0.3, 0.85)) * 0.8,
    alpha: 1 - seg(k, 0.88, 1),
  };
};
// Deterministic 0..1 hash, used for stepped tremble and digit scrambles
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const lerp3 = (a, b, k) => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// Interpolates a keyed array [[time, value | array], ...] with smoothstep
const keyed = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, va] = keys[i];
    const [tb, vb] = keys[i + 1];
    if (t < tb) {
      const k = smooth(seg(t, ta, tb));
      return Array.isArray(va)
        ? va.map((v, j) => lerp(v, vb[j], k))
        : lerp(va, vb, k);
    }
  }
  return keys[keys.length - 1][1];
};

// ── Story data ───────────────────────────────────────────────────────────────

// Layer positions: closed pack (back pages peek top-right) and exploded in depth
const LAYER_STACK = [
  [0, 0, 0],
  [0.07, 0.07, -0.05],
  [0.14, 0.14, -0.1],
];
const LAYER_OPEN = [
  [0, 0, 0],
  [0.45, 0.12, -3.4],
  [0.9, 0.24, -6.8],
];
const SUMMARY_POS = [0.95, 0.24, -6.2];

// Threads: from a page row's badge to the source it cites (layer-local)
const THREAD_START_X = pageX(PAGE_DP.badgeX + PAGE_DP.badgeR + 2);
const thread = (layer, row, end, t0) => ({
  layer,
  row,
  a: [THREAD_START_X, rowY(row)],
  b: end,
  t0,
  t1: t0 + 0.7,
});
export const THREADS = [
  thread(0, 0, [SUPPORT_LEFT, rowY(0)], 5.3),
  thread(0, 1, [SUPPORT_LEFT, rowY(1)], 5.55),
  thread(0, 2, [SUPPORT_LEFT, rowY(2)], 5.8),
  thread(1, 0, [SUPPORT_LEFT, rowY(0)], 8.9),
  thread(1, 1, [SUPPORT_LEFT, rowY(1)], 9.1),
  thread(1, 2, [SUPPORT_LEFT, rowY(2)], 9.3),
  thread(1, 3, [SUPPORT_LEFT, rowY(3)], 9.5),
  thread(2, 2, [SUPPORT_LEFT, REF_Y[0]], 12.3),
  thread(2, 3, [SUPPORT_LEFT, REF_Y[1]], 12.5),
];

// Problem chips. Each one scatters round the closed pack, rides to a parking
// spot left of its layer when the pack splits, and switches off when fixed.
// Scatter positions: [wide x, y], [narrow x, y]
export const CHIPS = [
  {
    label: "Not researched",
    layer: 0,
    park: rowY(0),
    fix: 6.3,
    wide: [-1.75, 1.2],
    tall: [-1.25, 1.15],
  },
  {
    label: "No sources",
    layer: 0,
    park: rowY(1),
    fix: 6.6,
    wide: [1.8, 0.75],
    tall: [1.45, 0.42],
  },
  {
    label: "Who checked?",
    layer: 1,
    park: rowY(0),
    fix: 9.8,
    wide: [1.85, -0.3],
    tall: [1.35, -0.32],
  },
  {
    label: "4.2 unchecked",
    layer: 1,
    park: rowY(1),
    fix: 10.1,
    wide: [-1.85, 0.2],
    tall: [-1.4, 0.4],
  },
  {
    label: "Totals off",
    layer: 2,
    park: rowY(0),
    fix: 13.3,
    wide: [-1.75, -0.8],
    tall: [-1.5, -0.35],
  },
  {
    label: "Cash unverified",
    layer: 2,
    park: rowY(1),
    fix: 13.6,
    wide: [1.7, -1.25],
    tall: [1.25, -1.1],
  },
  {
    label: "Day 6 in queue",
    layer: 2,
    park: rowY(2),
    fix: 14.5,
    wide: [0.45, 1.88],
    tall: [1.3, 1.18],
  },
  {
    label: "One reviewer",
    layer: 2,
    park: rowY(3),
    fix: 14.8,
    wide: [-0.45, -1.85],
    tall: [-1.3, -1.1],
  },
];
// Arrival order, spaced by square roots so chips pile up faster and faster
const CHIP_ORDER = [6, 0, 3, 1, 4, 7, 2, 5];
const CHIP_BORN = CHIPS.map((_, k) => {
  const j = CHIP_ORDER.indexOf(k);
  return 0.3 + 3.1 * Math.sqrt(j / (CHIPS.length - 1));
});

// Tiles: the service's deliverables. Layer tiles dock beside their layer;
// all five sit round the summary in the payoff.
export const TILES = [
  { label: "Research agent", glyph: "research", layer: 0, in: 4.6 },
  { label: "Policy agent", glyph: "policy", layer: 1, in: 8.3 },
  { label: "Review agent", glyph: "review", layer: 2, in: 11.6 },
  { label: "Report agent", glyph: "report", layer: -1, in: 15.1 },
  { label: "Audit trail", glyph: "audit", layer: -1, in: 17.3 },
];
// Payoff positions round the summary: columns when wide, rows when narrow
const PAY_WIDE = [
  [-2.475, 0.75],
  [-2.475, 0],
  [-2.475, -0.75],
  [2.475, 0.4],
  [2.475, -0.4],
];
// Narrow: agents in a column on the left, report and audit trail underneath
const PAY_TALL = [
  [-2.325, 0.74],
  [-2.325, 0],
  [-2.325, -0.74],
  [-0.765, -1.43],
  [0.765, -1.43],
];
const PAY_TALL_CENTRE = [-0.775, -0.345]; // centre of that arrangement

// Per-layer focus: unvisited layers fade back
const DIM = 0.14;
const FOCUS = [
  [0, [1, 1, 1]],
  [3.9, [1, 1, 1]],
  [4.8, [1, DIM, DIM]],
  [7.6, [1, DIM, DIM]],
  [8.6, [1, 1, DIM]],
  [10.9, [1, 1, DIM]],
  [11.9, [1, 1, 1]],
];

// ── Layout ───────────────────────────────────────────────────────────────────
// n blends from 0 (wide stage) to 1 (narrow stage). Shots are boxes framed
// from a direction, so one shot list works at every width.
export const layout = (n, aspect, chipW = CHIPS.map(() => 1.4)) => {
  // One box for every layer close-up: the page rows, the support column and
  // the tile above it
  const lc = [0.9, 0.4];
  const box = (base, yaw, pitch) => ({
    c: [base[0] + lc[0], base[1] + lc[1], base[2]],
    w: lerp(4.7, 4.4, n),
    h: 3.1,
    yaw,
    pitch,
    roll: 0,
  });

  return {
    n,
    aspect,
    chipW,
    shots: {
      stack: {
        c: [0.07, 0.02, 0.1],
        w: lerp(5.9, 4.9, n),
        h: lerp(4.7, 3.75, n),
        yaw: 0.05,
        pitch: 0.02,
        roll: 0.035,
      },
      l1: box(LAYER_OPEN[0], -0.07, 0.04),
      l2: box(LAYER_OPEN[1], 0.06, -0.03),
      l3: box(LAYER_OPEN[2], -0.04, 0.05),
      pay: {
        c: [
          SUMMARY_POS[0] + PAY_TALL_CENTRE[0] * n,
          SUMMARY_POS[1] + PAY_TALL_CENTRE[1] * n,
          SUMMARY_POS[2],
        ],
        w: lerp(6.5, 4.6, n),
        h: lerp(2.6, 2.95, n),
        yaw: 0,
        pitch: 0.02,
        roll: 0,
      },
    },
    pay: PAY_WIDE.map((p, i) => [
      lerp(p[0], PAY_TALL[i][0], n),
      lerp(p[1], PAY_TALL[i][1], n),
    ]),
    scatter: CHIPS.map((c) => [
      lerp(c.wide[0], c.tall[0], n),
      lerp(c.wide[1], c.tall[1], n),
    ]),
  };
};

// ── Camera ───────────────────────────────────────────────────────────────────
// Two keys with the same shot are a hold (slow push-in); different shots are
// a travel, eased, with a slight pull-back in the middle.
const CAM_KEYS = [
  [0, "stack"],
  [3.7, "stack"],
  [5.0, "l1"],
  [7.6, "l1"],
  [8.6, "l2"],
  [10.9, "l2"],
  [11.9, "l3"],
  [14.3, "l3"],
  [15.4, "pay"],
  [19.6, "pay"],
  [STORY_LOOP, "stack"], // arrives exactly on the first frame
];
const PUSH = 0.035;

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.08) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max(
    (shot.h * margin) / 2 / tv,
    (shot.w * margin) / 2 / (tv * aspect),
  );
};

const dirOf = (yaw, pitch) => [
  Math.sin(yaw) * Math.cos(pitch),
  Math.sin(pitch),
  Math.cos(yaw) * Math.cos(pitch),
];

const cameraAt = (t, L) => {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i++;
  const [ta, ia] = CAM_KEYS[i];
  const [tb, ib] = CAM_KEYS[i + 1];
  const A = L.shots[ia];
  const B = L.shots[ib];
  const u = seg(t, ta, tb);

  let c, yaw, pitch, roll, dist;
  if (ia === ib) {
    // Hold: slow push-in
    ({ c, yaw, pitch, roll } = A);
    dist = fitShot(A, L.aspect) * (1 - PUSH * smooth(u));
  } else {
    // Travel: starts where the last hold's push-in ended
    const e = easeInOut(u);
    c = lerp3(A.c, B.c, e);
    yaw = lerp(A.yaw, B.yaw, e);
    pitch = lerp(A.pitch, B.pitch, e);
    roll = lerp(A.roll, B.roll, e);
    dist =
      lerp(fitShot(A, L.aspect) * (1 - PUSH), fitShot(B, L.aspect), e) *
      (1 + 0.12 * bump(u));
  }

  const d = dirOf(yaw, pitch);
  const pos = add3(
    c,
    d.map((v) => v * dist),
  );
  // Up vector rolled about the view direction (forward = -d)
  const f = d.map((v) => -v);
  const r = [-f[2], 0, f[0]]; // cross(f, worldUp) with worldUp = (0, 1, 0)
  const rl = Math.hypot(r[0], r[1], r[2]) || 1;
  const rn = r.map((v) => v / rl);
  const up0 = [
    rn[1] * f[2] - rn[2] * f[1],
    rn[2] * f[0] - rn[0] * f[2],
    rn[0] * f[1] - rn[1] * f[0],
  ];
  const up = up0.map((v, k) => v * Math.cos(roll) + rn[k] * Math.sin(roll));
  return { pos, target: c, up };
};

// ── Story state ──────────────────────────────────────────────────────────────

// Pack splits into depth, collapses into the summary, and re-forms for the loop
const FOLD_IN = 20.2;
const explodeAt = (t) => (t >= FOLD_IN ? 0 : easeInOut(seg(t, 4.0, 5.0)));
const passAt = (t, i) => {
  if (t >= FOLD_IN || i === 2) return 0;
  return i === 0 ? easeInOut(seg(t, 7.7, 8.6)) : easeInOut(seg(t, 11.0, 11.9));
};
const collapseAt = (t) => (t >= FOLD_IN ? 0 : easeInOut(seg(t, 14.4, 15.4)));
const appearAt = (t) =>
  t >= FOLD_IN ? snap(seg(t, FOLD_IN, FOLD_IN + 0.6)) : 1;

// Colour drains to grey at the freeze and returns as the fix begins
const satAt = (t) => {
  if (t < 3.6) return 1;
  if (t < 4.4) return lerp(1, 0.15, smooth(seg(t, 3.6, 3.9)));
  return lerp(0.15, 1, smooth(seg(t, 4.4, 5.0)));
};

// Snap-in for small support elements (scale with overshoot, quick fade)
const popIn = (t, at, dur = 0.32) => ({
  scale: lerp(0.7, 1, snap(seg(t, at, at + dur))),
  alpha: seg(t, at, at + 0.1),
});

// Link state for a row or source once its thread has landed
const linkOf = (t, th, live) =>
  live ? snap(seg(t, th.t1 - 0.05, th.t1 + 0.3)) : 0;

export const storyAt = (tRaw, L) => {
  const t = (((tRaw % LOOP) + LOOP) % LOOP) / PACE;
  const live = t < 20; // textures reset to "broken" before the pack re-forms
  const e = explodeAt(t);
  const c = collapseAt(t);
  const focus = keyed(FOCUS, t);
  const S = SUMMARY_POS;

  // Layers: group transform and opacity
  const layerBase = []; // open + pass offset, before collapse
  const layers = [0, 1, 2].map((i) => {
    const p = passAt(t, i);
    const open = lerp3(LAYER_STACK[i], LAYER_OPEN[i], e);
    const base = add3(open, [-0.6 * p, 2.2 * p, 2.5 * p]); // lifts away as the camera pushes through
    layerBase[i] = base;
    let alpha = focus[i] * appearAt(t) * (1 - p) * (1 - p);
    if (c > 0) alpha = i === 2 ? (1 - c) * focus[i] : 0; // the last layer shrinks into the summary
    return {
      pos: lerp3(base, S, c),
      scale: lerp(1, 0.4, c) * lerp(0.85, 1, appearAt(t)),
      alpha,
      pass: p,
    };
  });

  // Threads and the rows/sources they link
  const threads = THREADS.map((th) => ({
    prog: live ? easeInOut(seg(t, th.t0, th.t1)) : 0,
    taut: live ? snap(seg(t, th.t1, th.t1 + 0.4)) : 0,
  }));
  const links = THREADS.map((th) => linkOf(t, th, live));
  const rowFix = (layer, row) => {
    const k = THREADS.findIndex((th) => th.layer === layer && th.row === row);
    return k < 0 ? 0 : links[k];
  };

  // Page UI states (small numbers; the scene redraws only when they change)
  const scr = live ? seg(t, 12.9, 13.5) : 0;
  const pages = [
    { rows: [0, 1, 2].map((r) => rowFix(0, r)) },
    { rows: [0, 1, 2, 3].map((r) => rowFix(1, r)) },
    {
      rows: [0, 0, rowFix(2, 2), rowFix(2, 3)],
      scr,
      seed: scr > 0 && scr < 1 ? Math.floor(t * 18) : 0,
    },
  ];

  // Support elements (children of their layer group); gone before the pack re-forms
  const pop = (at, dur) => {
    const p = popIn(t, at, dur);
    return { scale: p.scale, alpha: live ? p.alpha : 0 };
  };
  const support = {
    sources: [0, 1, 2].map((k) => ({ ...pop(4.9 + 0.12 * k), link: links[k] })),
    policy: { ...pop(8.4, 0.4), rows: [3, 4, 5, 6].map((k) => links[k]) },
    refs: [0, 1].map((k) => ({ ...pop(11.9 + 0.15 * k), link: links[7 + k] })),
  };

  // Chips
  const tremble = t < 3.6 ? 1 : 0;
  const step = Math.floor(t * 14);
  const chips = CHIPS.map((ch, k) => {
    const born = CHIP_BORN[k];
    const w = L.chipW[k];
    const s = L.scatter[k];
    const scatter = [s[0], s[1], 0.45];
    const lb = layerBase[ch.layer];
    const park = add3(lb, [-1.85 - w / 2, ch.park, 0.05]);
    const pos = lerp3(scatter, park, e);
    pos[0] += (hash(step * 7 + k) - 0.5) * 0.06 * tremble;
    pos[1] += (hash(step * 13 + k * 3) - 0.5) * 0.04 * tremble;
    const off = crtOff(seg(t, ch.fix, ch.fix + 0.35));
    const sc = snap(seg(t, born, born + 0.3));
    return {
      pos,
      sx: sc * off.sx,
      sy: sc * off.sy,
      // Parked chips dim with their layer, and leave with it when it passes
      alpha:
        seg(t, born, born + 0.08) *
        off.alpha *
        (1 - layers[ch.layer].pass) *
        lerp(1, clamp01((focus[ch.layer] - DIM) / (1 - DIM)), e),
      flash: off.flash,
      // Chips draw in front of the pack until they've mostly parked
      parked: e > 0.5,
    };
  });

  // Tiles
  const ep = t >= FOLD_IN ? 0 : easeInOut(seg(t, 14.5, 15.5));
  const tiles = TILES.map((tile, k) => {
    const payPos = add3(S, [L.pay[k][0], L.pay[k][1], 0.15]);
    const dock =
      tile.layer >= 0 ? add3(layerBase[tile.layer], TILE_DOCK) : payPos;
    const kIn = snap(seg(t, tile.in, tile.in + 0.6));
    const start = add3(dock, [0.7, 0.6, 3.0]); // starts in front of the camera
    let pos = lerp3(start, dock, kIn);
    let alpha = seg(t, tile.in, tile.in + 0.15);
    if (tile.layer >= 0) {
      const p = layers[tile.layer].pass;
      alpha = lerp(alpha * (1 - p) * (1 - p), 1, ep);
      pos = lerp3(pos, payPos, ep);
    }
    const off = crtOff(seg(t, 19.1 + 0.1 * k, 19.45 + 0.1 * k));
    const sc = lerp(1.25, 1, clamp01(kIn));
    return {
      pos,
      sx: sc * off.sx,
      sy: sc * off.sy,
      alpha: alpha * off.alpha,
      flash: off.flash,
      bright: bump(seg(t, tile.in + 0.45, tile.in + 0.95)),
    };
  });

  // Summary and sign-off stamp
  const sumOff = crtOff(seg(t, 19.55, 19.95));
  const kSum = snap(seg(t, 14.9, 15.4));
  const summary = {
    pos: add3(S, [0, 0, 0.1]),
    sx: lerp(0.6, 1, kSum) * sumOff.sx,
    sy: lerp(0.6, 1, kSum) * sumOff.sy,
    alpha: seg(t, 14.9, 15.05) * sumOff.alpha,
    flash: sumOff.flash,
    ui: { write: seg(t, 15.5, 16.4), press: seg(t, 16.7, 17.0) },
  };
  const kStamp = snap(seg(t, 17.0, 17.4));
  const stamp = {
    pos: add3(S, [0.87, -0.8, 0.2]), // lands on the Approve button
    sx: (1 + 0.8 * (1 - kStamp)) * sumOff.sx,
    sy: (1 + 0.8 * (1 - kStamp)) * sumOff.sy,
    alpha: seg(t, 17.0, 17.12) * sumOff.alpha,
    flash: sumOff.flash,
    rot: -0.08,
  };

  return {
    t,
    camera: cameraAt(t, L),
    sat: satAt(t),
    layers,
    pages,
    support,
    threads,
    chips,
    tiles,
    summary,
    stamp,
  };
};
