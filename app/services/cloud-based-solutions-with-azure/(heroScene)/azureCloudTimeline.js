// app/services/cloud-based-solutions-with-azure/(heroScene)/azureCloudTimeline.js
// Story, timing, layout and camera for the Azure cloud hero. A plain module with
// no three.js and no DOM: every function is a pure function of time, so pausing,
// seeking, looping and reduced-motion stills all come free. Edit this file to
// change the story.
//
// Story: a business database is stuck on one office PC in Sydney, so staff in
// Melbourne, Brisbane, Perth and the field can't use it. Time freezes, the data
// moves into Azure SQL (Australia East), and a pulse of light ripples out across
// a dot map of Australia. Each time the ripple reaches a city, that city's app
// stands up off the map and switches from broken to working. Payoff: one tap on
// the field phone updates the same job on every device at once.

// ── Loop and camera ─────────────────────────────────────────────────────────
// Every time in this file is in "story seconds" (one loop = STORY_LOOP).
// PACE stretches the whole story in real time: 1 = original speed, 1.5 =
// half as slow again. Raise it to give viewers longer to read each beat.
export const PACE = 1.5;
const STORY_LOOP = 20;
export const LOOP = STORY_LOOP * PACE; // real seconds
export const FOV = 26; // long-lens feel, shared by every hero

// ── Sizes (world units; 100 design px = 1 unit) ────────────────────────────
export const DP = 100;
export const TILE = { w: 1.5, h: 0.62 };
export const CARD_PAD = 0.2; // texture margin around each card for its soft shadow

// One card per place. `city` is the pin the card belongs to, `tiles` are the
// deliverables that dock under it once it is fixed.
export const CARDS = [
  { key: "db", city: "SYD", w: 2.3, h: 1.5, tiles: ["sql", "entra"] },
  { key: "desktop", city: "BNE", w: 2.05, h: 1.32, tiles: ["dotnet"] },
  { key: "access", city: "MEL", w: 2.05, h: 1.32, tiles: ["access"] },
  { key: "mobile", city: "TSV", w: 1.45, h: 1.85, tiles: ["mobile"] },
  { key: "web", city: "PER", w: 2.05, h: 1.32, tiles: ["web"] },
];

// Tile names are drawn inside the tile; glyph keys match the textures module
export const TILES = [
  { key: "sql", name: "Azure SQL Database", glyph: "database" },
  { key: "entra", name: "Entra ID sign-in", glyph: "shield" },
  { key: "dotnet", name: ".NET desktop app", glyph: "window" },
  { key: "access", name: "Access front end", glyph: "form" },
  { key: "mobile", name: "Mobile app", glyph: "phone" },
  { key: "web", name: "Web portal", glyph: "globe" },
];

// Problem chips (one atlas). `card` says which card's fix clears the chip,
// `at` is its offset from that card's flat centre on the map (x, z).
export const CHIPS = [
  { label: "Office PC only", card: "db", at: [0.15, -0.98] },
  { label: "No offsite backup", card: "db", at: [-0.25, 0.98] },
  { label: "File locked", card: "access", at: [0.55, -0.88] },
  { label: "Remote desktop lag", card: "access", at: [-0.35, 0.86] },
  { label: "Which version?", card: "desktop", at: [0.4, -0.88] },
  { label: "Emailed copy", card: "desktop", at: [-0.4, 0.86] },
  { label: "VPN dropped", card: "mobile", at: [0.0, 1.14] },
  { label: "Phone bookings only", card: "web", at: [0.1, -0.88] },
  { label: "Won't open on Mac", card: "web", at: [-0.1, 0.86] },
];

// ── Map of Australia ────────────────────────────────────────────────────────
// Rough coastline (longitude, latitude), clockwise from Cape York. Accurate
// enough for a dot map; the scene fills it with a grid of dots.
const LON0 = 133.4;
const LAT0 = -27.15;
const K = 7 / 41; // world units per degree: the mainland is about 7 units wide

export const geo = (lon, lat) => [(lon - LON0) * K, (-lat + LAT0) * K];

const MAINLAND = [
  [142.5, -10.7], [143.5, -12.5], [143.8, -14.0], [145.3, -15.0], [145.5, -16.5],
  [146.2, -18.5], [147.5, -19.5], [148.8, -20.3], [149.5, -22.2], [150.8, -22.6],
  [151.5, -24.0], [153.0, -25.2], [153.2, -26.5], [153.6, -28.6], [153.3, -30.0],
  [153.0, -31.5], [152.5, -32.4], [151.3, -33.6], [150.9, -34.6], [150.1, -36.3],
  [149.9, -37.5], [148.3, -37.8], [146.3, -39.1], [144.9, -37.9], [143.5, -38.8],
  [141.6, -38.4], [140.0, -37.6], [139.6, -36.8], [138.9, -35.6], [138.5, -35.0],
  [138.0, -34.2], [137.5, -34.0], [137.9, -33.2], [136.9, -33.8], [135.9, -34.9],
  [135.2, -34.4], [134.2, -33.0], [133.0, -32.1], [131.2, -31.5], [129.0, -31.7],
  [127.0, -32.2], [125.0, -32.8], [123.5, -33.9], [121.8, -33.9], [119.8, -34.0],
  [118.0, -35.0], [116.6, -35.0], [115.0, -34.3], [115.6, -33.5], [115.7, -32.0],
  [115.0, -29.5], [114.0, -27.5], [113.4, -26.0], [113.7, -24.5], [113.4, -23.0],
  [114.1, -21.8], [115.5, -21.0], [116.8, -20.6], [118.5, -20.3], [120.0, -19.8],
  [121.5, -18.6], [122.3, -17.2], [123.5, -16.5], [124.5, -15.5], [125.8, -14.5],
  [127.0, -13.9], [128.2, -15.0], [129.5, -14.9], [129.8, -13.5], [130.3, -12.6],
  [131.0, -12.2], [132.5, -11.5], [133.5, -11.9], [135.0, -12.2], [136.6, -12.0],
  [136.8, -13.0], [135.9, -13.6], [135.5, -14.7], [136.6, -15.8], [138.0, -16.6],
  [139.3, -17.4], [140.5, -17.6], [141.5, -16.0], [141.6, -13.5], [141.9, -12.0],
];
const TASMANIA = [
  [144.6, -40.7], [146.5, -41.1], [148.3, -40.9], [148.3, -42.2],
  [147.8, -43.2], [146.9, -43.6], [145.6, -42.9], [144.7, -41.4],
];

// Outlines in world x/z, used by the scene to place map dots
export const MAP_SHAPES = [MAINLAND, TASMANIA].map((ring) =>
  ring.map(([lon, lat]) => geo(lon, lat)),
);
export const MAP_DOT_SPACING = 0.135;

// City pins. SYD is the Azure region (Australia East) the ripple starts from.
export const CITIES = {
  SYD: geo(151.2, -33.9),
  BNE: geo(153.03, -27.47),
  MEL: geo(144.96, -37.81),
  TSV: geo(146.8, -19.26),
  PER: geo(115.86, -31.95),
};
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const CITY_DIST = Object.fromEntries(
  Object.entries(CITIES).map(([k, p]) => [k, dist2(p, CITIES.SYD)]),
);

// ── Beats ───────────────────────────────────────────────────────────────────
// Written in story seconds, exported in real seconds (scaled by PACE) because
// the scene's clock, step buttons and progress tracks run in real time.
// `jump` = just after the camera arrives; `still` = reduced-motion frame.
export const BEATS = [
  { label: "Stuck", start: 0, end: 4.2, jump: 0.2, still: 3.4 },
  { label: "Migrate", start: 4.2, end: 8.2, jump: 5.1, still: 7.4 },
  { label: "Office", start: 8.2, end: 12.0, jump: 8.9, still: 11.2 },
  { label: "Anywhere", start: 12.0, end: 16.0, jump: 12.7, still: 15.2 },
  { label: "Live", start: 16.0, end: STORY_LOOP, jump: 16.7, still: 18.3 },
].map((b) => ({
  ...b,
  start: b.start * PACE,
  end: b.end * PACE,
  jump: b.jump * PACE,
  still: b.still * PACE,
}));

// Takes real seconds, like the scene clock
export const beatAt = (tReal) => {
  const t = ((tReal % LOOP) + LOOP) % LOOP;
  for (let i = BEATS.length - 1; i >= 0; i--) if (t >= BEATS[i].start) return i;
  return 0;
};

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => x * x * (3 - 2 * x);
export const easeInOut = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const bump = (x) => Math.sin(Math.PI * clamp01(x));
// One small overshoot, then settle (back-out curve)
export const snap = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
// CRT-off: squash to a line, then to a point, with a brief flash. k 0 → 1.
export const crtOff = (k) => ({
  sx: k < 0.55 ? 1 : lerp(1, 0, smooth(seg(k, 0.55, 1))),
  sy: lerp(1, 0.025, smooth(seg(k, 0, 0.55))),
  flash: bump(seg(k, 0.35, 0.85)),
  on: k < 1 ? 1 : 0,
});
export const hash = (n) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  scale: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  lerp: (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)],
};
export { v3 };

// ── Layout ──────────────────────────────────────────────────────────────────
// Each card has three arrangements:
//   flat: lying on the map as a callout (x, z), seen from above in the problem
//   up:   standing upright in a "wall" above the map (x, y, z) once fixed
//   pay:  the payoff arrangement (same as `up` on wide stages; tighter on tall)
// Tiles dock under their card. Wide (n = 0) and tall (n = 1) arrangements are
// blended by n, which the scene works out from the stage's aspect and width.
const WIDE = {
  flat: {
    db: [5.55, 1.55],
    desktop: [5.45, -1.45],
    access: [1.85, 4.0],
    mobile: [1.8, -4.35],
    web: [-4.75, -1.6],
  },
  up: {
    web: [-3.65, 4.1, 0.3],
    mobile: [0.0, 4.39, 0.3],
    desktop: [3.65, 4.1, 0.3],
    db: [-1.85, 1.66, 0.3],
    access: [1.85, 1.66, 0.3],
  },
  payScale: 1,
};

const TALL = {
  flat: {
    web: [-2.35, -3.2],
    mobile: [0.15, -3.45],
    desktop: [2.55, -3.2],
    access: [-1.4, 3.45],
    db: [1.55, 3.5],
  },
  up: {
    // Three groups side by side, one per close-up. Pairs stack vertically with
    // their tiles beside them, so each close-up stays narrow enough for a phone.
    desktop: [-4.425, 2.98, 0.3],
    access: [-4.425, 1.56, 0.3],
    db: [0.0, 2.0, 0.3],
    mobile: [2.825, 3.2, 0.3],
    web: [2.825, 1.545, 0.3],
  },
  pay: {
    // Smaller cards on a three-column grid so every tile fits a phone stage
    web: [-1.65, 3.6, 0.3],
    mobile: [0.0, 3.79, 0.3],
    desktop: [1.65, 3.6, 0.3],
    access: [-1.65, 1.4, 0.3],
    db: [0.825, 1.465, 0.3],
  },
  payScale: 0.7,
  // Where tiles dock on tall stages: beside the card, except Azure SQL's pair
  tileMode: { db: "below", desktop: "beside", access: "beside", mobile: "beside", web: "beside" },
};

const lerpArr = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const cardOf = (key) => CARDS.find((c) => c.key === key);

// Tile slots for a card at `pos`: side by side under it, or stacked beside it
const tileSlots = (pos, card, scale, mode = "below") => {
  const n = card.tiles.length;
  const gap = 0.1;
  if (mode === "beside") {
    const colH = n * TILE.h + (n - 1) * gap;
    const x = pos[0] + (card.w * scale) / 2 + 0.1 + TILE.w / 2;
    return card.tiles.map((key, i) => [
      key,
      [x, pos[1] + colH / 2 - TILE.h / 2 - i * (TILE.h + gap), pos[2] + 0.02],
    ]);
  }
  const rowW = n * TILE.w + (n - 1) * gap;
  const y = pos[1] - (card.h * scale) / 2 - 0.1 - TILE.h / 2;
  return card.tiles.map((key, i) => [
    key,
    [pos[0] - rowW / 2 + TILE.w / 2 + i * (TILE.w + gap), y, pos[2] + 0.02],
  ]);
};

// stageH (CSS px) caps how close the camera gets, so text never balloons on big stages
export function layout(n, aspect, stageH = 600) {
  const L = { n, aspect, stageH, flat: {}, up: {}, pay: {}, tileUp: {}, tilePay: {} };
  L.payScale = lerp(WIDE.payScale, TALL.payScale, n);
  L.chipScale = lerp(1, 1.4, n); // bigger problem chips when the whole map is small
  for (const card of CARDS) {
    const k = card.key;
    const f = lerpArr(WIDE.flat[k], TALL.flat[k], n);
    L.flat[k] = [f[0], 0.02, f[1]];
    L.up[k] = lerpArr(WIDE.up[k], TALL.up[k], n);
    L.pay[k] = lerpArr(WIDE.up[k], TALL.pay[k], n);
    // Work the tile slots out in each arrangement, then blend them
    const wideUp = Object.fromEntries(tileSlots(WIDE.up[k], card, 1));
    const tallUp = Object.fromEntries(tileSlots(TALL.up[k], card, 1, TALL.tileMode[k]));
    const tallPay = Object.fromEntries(tileSlots(TALL.pay[k], card, TALL.payScale));
    for (const tk of card.tiles) {
      L.tileUp[tk] = lerpArr(wideUp[tk], tallUp[tk], n);
      L.tilePay[tk] = lerpArr(wideUp[tk], tallPay[tk], n);
    }
  }
  return L;
}

// ── Ripple ──────────────────────────────────────────────────────────────────
// Radius of the light front (world units from Sydney) at each key. Every card
// is fixed when the front reaches its city, so the story and the effect stay
// in step automatically.
const RIPPLE = [
  [0, 0],
  [5.5, 0],
  [6.3, 0.55],
  [9.0, 0.55],
  [10.0, 1.6],
  [12.8, 1.6],
  [13.6, 6.5],
];
const rippleAt = (t) => {
  if (t <= RIPPLE[0][0]) return RIPPLE[0][1];
  for (let i = 1; i < RIPPLE.length; i++) {
    const [t1, r1] = RIPPLE[i];
    const [t0, r0] = RIPPLE[i - 1];
    if (t <= t1) return lerp(r0, r1, (t - t0) / (t1 - t0));
  }
  return RIPPLE[RIPPLE.length - 1][1];
};
// When the front first reaches each card's city (story seconds)
const ARRIVE = {};
for (const card of CARDS) {
  const d = CITY_DIST[card.city];
  let t = 5.5;
  while (t < STORY_LOOP && rippleAt(t) < d) t += 0.01;
  ARRIVE[card.key] = t;
}
export { ARRIVE };

// ── Camera ──────────────────────────────────────────────────────────────────
// Shots are sets of points framed from a direction. Two keys with the same shot
// are a hold (slow push-in); different shots are a travel (pull back mid-way).
// Pitch is negative when looking down: the story starts top-down over the map
// and tilts to eye level by the payoff.
const CAM_KEYS = [
  [0, "map"],
  [3.7, "map"],
  [5.0, "db"],
  [7.8, "db"],
  [8.8, "office"],
  [11.6, "office"],
  [12.6, "anywhere"],
  [15.4, "anywhere"],
  [16.6, "live"],
  [18.7, "live"],
  [STORY_LOOP, "map"], // arrives exactly on the first frame
];

// Corners of a card (or tile) of size w × h centred at p, upright or flat
const boxPts = (p, w, h, flat) =>
  flat
    ? [
        [p[0] - w / 2, p[1], p[2] - h / 2],
        [p[0] + w / 2, p[1], p[2] + h / 2],
        [p[0] - w / 2, p[1], p[2] + h / 2],
        [p[0] + w / 2, p[1], p[2] - h / 2],
      ]
    : [
        [p[0] - w / 2, p[1] - h / 2, p[2]],
        [p[0] + w / 2, p[1] + h / 2, p[2]],
        [p[0] - w / 2, p[1] + h / 2, p[2]],
        [p[0] + w / 2, p[1] - h / 2, p[2]],
      ];

const upPts = (L, keys, which = "up") =>
  keys.flatMap((k) => {
    const card = cardOf(k);
    const s = which === "pay" ? L.payScale : 1;
    const slots = which === "pay" ? L.tilePay : L.tileUp;
    return [
      ...boxPts(L[which][k], card.w * s, card.h * s, false),
      ...card.tiles.flatMap((tk) => boxPts(slots[tk], TILE.w, TILE.h, false)),
    ];
  });

const SHOTS = {
  map: (L) => ({
    pts: [
      ...CARDS.flatMap((c) => boxPts(L.flat[c.key], c.w, c.h, true)),
      [-3.5, 0, -2.9],
      [3.6, 0, 2.9],
    ],
    yaw: 0,
    pitch: -82,
    margin: 1.14,
  }),
  db: (L) => ({ pts: upPts(L, ["db"]), yaw: -8, pitch: -40, margin: 1.18 }),
  // Tall stages frame the stacked pairs tighter and flatter, so phone text stays readable
  office: (L) => ({
    pts: upPts(L, ["desktop", "access"]),
    yaw: lerp(6, 0, L.n),
    pitch: lerp(-30, -20, L.n),
    margin: lerp(1.16, 1.05, L.n),
  }),
  anywhere: (L) => ({
    pts: upPts(L, ["web", "mobile"]),
    yaw: lerp(-6, 0, L.n),
    pitch: lerp(-24, -18, L.n),
    margin: lerp(1.16, 1.05, L.n),
  }),
  live: (L) => ({
    pts: [...upPts(L, CARDS.map((c) => c.key), "pay"), [0, 0.15, 0.3]],
    yaw: 0,
    pitch: -12,
    margin: 1.1,
  }),
};

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
const fitShot = (w, h, aspect, margin = 1.08) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((h * margin) / 2 / tv, (w * margin) / 2 / (tv * aspect));
};

const DEG = Math.PI / 180;
// Closest the camera may get: about 130 screen px per world unit, so 15 dp
// canvas text lands near 20 px at most
const MAX_PX_PER_UNIT = 130;

// Camera position and target for one shot at the current layout
function shotPose(id, L) {
  const shot = SHOTS[id](L);
  const p = shot.pitch * DEG;
  const y = shot.yaw * DEG;
  // Offset from the target towards the camera
  const back = [Math.sin(y) * Math.cos(p), -Math.sin(p), Math.cos(y) * Math.cos(p)];
  const fwd = v3.scale(back, -1);
  const right = v3.norm(v3.cross(fwd, [0, 1, 0]));
  const up = v3.cross(right, fwd);
  // Extents of the points on the camera's right/up axes
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, zSum = 0;
  for (const q of shot.pts) {
    const qx = v3.dot(q, right);
    const qy = v3.dot(q, up);
    x0 = Math.min(x0, qx); x1 = Math.max(x1, qx);
    y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    zSum += v3.dot(q, fwd);
  }
  const target = v3.add(
    v3.add(v3.scale(right, (x0 + x1) / 2), v3.scale(up, (y0 + y1) / 2)),
    v3.scale(fwd, zSum / shot.pts.length),
  );
  const tv = Math.tan((FOV * Math.PI) / 360);
  const dMin = L.stageH / (2 * tv * MAX_PX_PER_UNIT);
  const d = Math.max(fitShot(x1 - x0, y1 - y0, L.aspect, shot.margin), dMin);
  return { target, back, dist: d };
}

function cameraAt(t, L) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i++;
  const [t0, a] = CAM_KEYS[i];
  const [t1, b] = CAM_KEYS[i + 1];
  const k = seg(t, t0, t1);
  const A = shotPose(a, L);
  if (a === b) {
    // Hold: slow push-in of about 3.5%
    const dist = A.dist * (1 - 0.035 * smooth(k));
    return { pos: v3.add(A.target, v3.scale(A.back, dist)), target: A.target, from: a, to: b, k: 1 };
  }
  // Travel: eased, with a small pull back in the middle so it reads as travelling
  const B = shotPose(b, L);
  const e = easeInOut(k);
  const target = v3.lerp(A.target, B.target, e);
  const back = v3.norm(v3.lerp(A.back, B.back, e));
  const dist = lerp(A.dist * 0.965, B.dist, e) * (1 + 0.12 * bump(e));
  return { pos: v3.add(target, v3.scale(back, dist)), target, from: a, to: b, k: e };
}

// ── Focus ───────────────────────────────────────────────────────────────────
// Cards the camera isn't visiting fade back to about 30% (their tiles to 35%)
const FOCUS = {
  map: ["db", "desktop", "access", "mobile", "web"],
  db: ["db"],
  office: ["desktop", "access"],
  anywhere: ["web", "mobile"],
  live: ["db", "desktop", "access", "mobile", "web"],
};
const focusOf = (shot, key) => (FOCUS[shot].includes(key) ? 1 : 0);

// ── Timing constants (story seconds) ────────────────────────────────────────
const ON_END = 0.6; // cards switch on (reverse CRT) at the start
const FREEZE = [3.5, 3.9]; // time stops, colour drains
const PAY_MOVE = [15.6, 16.7]; // cards settle into the payoff arrangement
const LIVE_TAP = 17.0; // field tech taps "On site"
const PULSE_IN = [17.0, 17.35]; // phone → Azure SQL
const PULSE_OUT = [17.35, 17.75]; // Azure SQL → every other device
const RING2 = [17.3, 18.3]; // second, quick ripple across the map
const FOLD = 18.7; // everything switches off
const CHIP_FIRST = 0.5;
const CHIP_SPAN = 2.9;

// ── Full state at time t ────────────────────────────────────────────────────
export function storyAt(tRaw, L) {
  // Real seconds in, story seconds out
  const t = (((tRaw % LOOP) + LOOP) % LOOP) / PACE;

  const cam = cameraAt(t, L);
  // Disorder tilt: present in the problem, straightens from the freeze,
  // and creeps back in during the fold so the loop is seamless
  const tilt = 2.4 * (1 - smooth(seg(t, FREEZE[0], 5.0))) + 2.4 * smooth(seg(t, 19.0, STORY_LOOP));
  cam.roll = tilt * DEG;

  const freeze = smooth(seg(t, FREEZE[0], FREEZE[1]));
  const chaos = t < FREEZE[0] ? seg(t, 0, FREEZE[0]) : 0; // tremble amount
  const step = Math.floor(t * 14); // stepped tremble, stops at the freeze

  const payE = smooth(seg(t, PAY_MOVE[0], PAY_MOVE[1]));
  const foldK = (i) => seg(t, FOLD + i * 0.07, FOLD + 0.55 + i * 0.07);

  // ── Cards ──
  const cards = {};
  CARDS.forEach((card, i) => {
    const k = card.key;
    const a = ARRIVE[k];
    const upK = seg(t, a, a + 0.85);
    const upE = snap(upK);
    const fix = smooth(seg(t, a + 0.15, a + 0.95));

    // Position: flat callout → upright wall (with a small hop) → payoff spot
    let pos = v3.lerp(L.flat[k], L.up[k], smooth(upK));
    pos[1] += 0.35 * bump(upK);
    pos = v3.lerp(pos, L.pay[k], payE);
    const scale = lerp(1, L.payScale, payE);

    // Stepped tremble while broken, before the freeze
    const amp = 0.035 * chaos * (1 - fix);
    pos[0] += (hash(step + i * 7.1) - 0.5) * amp;
    pos[2] += (hash(step + i * 3.7 + 11) - 0.5) * amp;

    // Switch on at the start, CRT-off at the fold
    const onK = seg(t, 0.05 * i, ON_END + 0.05 * i);
    const fold = crtOff(foldK(i));
    const sy = t < FOLD ? lerp(0.025, 1, snap(onK)) : fold.sy;
    const sx = t < FOLD ? lerp(0.0, 1, smooth(seg(onK, 0, 0.35))) : fold.sx;
    const flash = t < FOLD ? bump(seg(onK, 0.2, 0.7)) * 0.6 : fold.flash;

    // Live update in the payoff: the phone first, then Azure SQL, then the rest
    const liveAt = k === "mobile" ? LIVE_TAP : k === "db" ? PULSE_IN[1] : PULSE_OUT[1];
    const live = smooth(seg(t, liveAt, liveAt + 0.25)) * (t < FOLD + 0.6 ? 1 : 0);

    cards[k] = {
      pos,
      rotX: -Math.PI / 2 * (1 - upE), // flat (face up) → upright
      scale,
      sx,
      sy,
      flash: flash + 0.5 * bump(seg(t, a + 0.75, a + 1.15)) + 0.35 * bump(seg(t, liveAt, liveAt + 0.4)),
      fix,
      live,
      grey: freeze,
      on: t < FOLD + 0.55 + i * 0.07 ? 1 : 0,
      focus: 1,
      upK,
    };
  });

  // Focus blends between the shots the camera is travelling between
  for (const card of CARDS) {
    const f = lerp(focusOf(cam.from, card.key), focusOf(cam.to, card.key), cam.k);
    // Cards still lying broken on the map sit further back (22%) in close-ups
    const low = cards[card.key].upK < 1 ? 0.22 : 0.3;
    cards[card.key].focus = lerp(low, 1, f);
  }

  // ── Tiles ──
  const tiles = {};
  CARDS.forEach((card, ci) => {
    const a = ARRIVE[card.key];
    card.tiles.forEach((tk, j) => {
      const flyK = seg(t, a + 0.4 + 0.3 * j, a + 1.1 + 0.3 * j);
      const dock = v3.lerp(L.tileUp[tk], L.tilePay[tk], payE);
      // Start in front of the camera, slightly scaled up, then dock with a snap
      const start = v3.lerp(dock, cam.pos, 0.45);
      const e = snap(flyK);
      const fold = crtOff(seg(t, FOLD - 0.05 + ci * 0.07, FOLD + 0.45 + ci * 0.07));
      const f = lerp(focusOf(cam.from, card.key), focusOf(cam.to, card.key), cam.k);
      tiles[tk] = {
        pos: v3.lerp(start, dock, e),
        scale: lerp(1.45, 1, e),
        sx: t < FOLD ? 1 : fold.sx,
        sy: t < FOLD ? 1 : fold.sy,
        alpha: smooth(seg(flyK, 0, 0.25)) * lerp(0.35, 1, f),
        flash: bump(seg(flyK, 0.8, 1)) * 0.6 + (t >= FOLD ? fold.flash : 0),
        on: flyK > 0 && fold.on ? 1 : 0,
      };
    });
  });

  // ── Chips ── generated accumulation: square-root spacing of arrival times
  const chips = CHIPS.map((chip, i) => {
    const born = CHIP_FIRST + CHIP_SPAN * Math.sqrt(i / (CHIPS.length - 1));
    const inK = seg(t, born, born + 0.25);
    const a = ARRIVE[chip.card];
    const off = crtOff(seg(t, a - 0.05, a + 0.35));
    const base = L.flat[chip.card];
    const amp = 0.04 * chaos;
    const jit = [(hash(step + i * 5.3 + 40) - 0.5) * amp, 0, (hash(step + i * 9.1 + 70) - 0.5) * amp];
    return {
      pos: v3.add([base[0] + chip.at[0], 0.05, base[2] + chip.at[1]], jit),
      scale: snap(inK) * L.chipScale,
      sx: off.sx,
      sy: off.sy,
      alpha: (inK > 0 ? 1 : 0) * off.on * cards[chip.card].focus,
      grey: freeze,
      flash: off.flash,
    };
  });

  // ── Map ripple ──
  const lit = 1 - smooth(seg(t, FOLD + 0.1, FOLD + 0.9));
  const ring2 = seg(t, RING2[0], RING2[1]);
  // The map sits back a little in close-ups so the cards lead
  const onMap = lerp(cam.from === "map" ? 1 : 0, cam.to === "map" ? 1 : 0, cam.k);
  const map = {
    radius: rippleAt(t),
    lit,
    ring2: lerp(0, 6.8, ring2),
    ring2a: bump(ring2) * 0.9,
    dim: lerp(0.7, 1, onMap),
  };

  // ── Links (Sydney → each city along the ground) ──
  const links = {};
  for (const card of CARDS) {
    if (card.key === "db") continue;
    const d = CITY_DIST[card.city];
    const a = ARRIVE[card.key];
    // Payoff pulse: travels in from the phone, then out to the other cities
    let pulse = -1;
    if (card.key === "mobile" && t >= PULSE_IN[0] && t <= PULSE_IN[1]) pulse = 1 - seg(t, ...PULSE_IN);
    if (card.key !== "mobile" && t >= PULSE_OUT[0] && t <= PULSE_OUT[1]) pulse = seg(t, ...PULSE_OUT);
    links[card.key] = {
      broken: (1 - seg(t, a - 0.15, a + 0.05)) * (t < FOLD ? seg(t, 0.2, 0.8) : 0),
      draw: clamp01(map.radius / d),
      alpha: lit,
      pulse,
      grey: freeze,
    };
  }

  // ── Pins and leaders (pin → card) ──
  const pins = {};
  for (const card of CARDS) {
    const a = ARRIVE[card.key];
    const fixed = smooth(seg(t, a - 0.05, a + 0.25));
    pins[card.city] = {
      fixed,
      alpha: (t < FOLD ? seg(t, 0, 0.4) : lit) * lerp(0.55, 1, cards[card.key].focus),
      pulse: card.key === "db" ? (t % 1.6) / 1.6 : ((t + card.city.length * 0.3) % 1.3) / 1.3,
      grey: freeze * (1 - fixed),
    };
  }

  return {
    t,
    story: STORY_LOOP,
    beat: beatAt(tRaw),
    cam,
    cards,
    tiles,
    chips,
    links,
    pins,
    map,
    freeze,
  };
}
