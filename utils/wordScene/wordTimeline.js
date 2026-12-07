// utils/wordScene/wordTimeline.js
// All timing and story data for the Microsoft Word hero (/services/microsoft-word).
// Edit this file to change the story. Every time below is in story time (0–12);
// PACE stretches everything after the opening scene so it is slower in real time.
//
// The story (one quote template's life, told on four document pages):
//   0.0–3.0   Common issues: four broken Word documents, red error chips pile up
//   3.0–3.4   Freeze: time stops, colour drains, a light band sweeps the grid
//   3.4–8.35  The tour: the camera orbits clockwise to each page; three tiles fly
//             out of the master template, dock on the page and its lines snap into
//             place (the "style snap", this page's signature effect)
//   8.35–10.4 One standard: links draw from the master template, one click sends a
//             new on-brand document to every page
//   10.4–12   Every service: a highlight runs across all twelve tiles, then the
//             whole composition folds into a point and the loop restarts

// ── Loop and pace ────────────────────────────────────────────────────────────
export const LOOP = 12;
export const PACE = { from: 3.4, slow: 2 };
export const REAL_LOOP = PACE.from + (LOOP - PACE.from) * PACE.slow; // 20.6 s

// ── Helpers (pure maths, shared by the scene) ────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = (a, b, s) => a + (b - a) * s;
export const mod = (x, m) => ((x % m) + m) % m;
export const smoothstep = (a, b, x) => {
  const s = clamp01((x - a) / (b - a));
  return s * s * (3 - 2 * s);
};
export const easeInCubic = (x) => x * x * x;
export const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// One small overshoot, used for everything that snaps in
export const easeOutBack = (x) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
// Gaussian bump centred on c, used for quick flashes and pulses
export const bump = (t, c, width) => Math.exp(-Math.pow((t - c) / width, 2));

// Real seconds ↔ story time
export const storyFromReal = (real) => {
  const r = mod(real, REAL_LOOP);
  return r < PACE.from ? r : PACE.from + (r - PACE.from) / PACE.slow;
};
export const realFromStory = (t) =>
  t < PACE.from ? t : PACE.from + (t - PACE.from) * PACE.slow;

// "CRT-off" exit: squash to a line, then to a point, with a brief flash.
// u runs 0 → 1 across the exit; returns x/y scale and a flash amount.
export const crtOff = (u) => ({
  sy: 1 - easeInCubic(clamp01(u / 0.55)) * 0.985,
  sx: 1 - easeInCubic(clamp01((u - 0.45) / 0.55)),
  flash: smoothstep(0.3, 0.6, u) * (1 - smoothstep(0.88, 1, u)),
});

// ── Key moments ──────────────────────────────────────────────────────────────
export const T = {
  chaos: 0.5, // error chips start piling up
  freeze: 3.0, // time stops and colour drains
  master: 3.2, // master template snaps into the centre
  tour: 3.4, // camera leaves the wide shot; error chips switch off
  links: 8.45, // links draw from the master template to every page
  linksDone: 8.95,
  docs: 9.35, // first new document leaves the master template
  highlight: 10.6, // highlight runs across all twelve tiles
  fold: 11.45, // everything folds into a point
};

// Camera arrives at each page (orbit order: top left → top right → bottom right
// → bottom left). Tiles launch at A − 0.42, the style snap starts at A + 0.15 and
// takes 0.45, and the camera leaves at A + 0.85 (1.7 s of real time per stop).
export const STOPS = [3.9, 5.1, 6.3, 7.5];
export const FIX = { delay: 0.15, length: 0.45 };
export const HOLD = 0.85;

// ── Captions and step buttons ────────────────────────────────────────────────
// One entry per caption in WordHero.jsx (same order). `start` is story time.
// `still` is the frame shown for that step when reduced motion is on.
export const BEATS = [
  { start: 0, still: 2.9, label: "The problem" },
  { start: T.tour, still: 5.85, label: "Brand and templates" },
  { start: STOPS[1] + HOLD, still: 8.2, label: "Forms and clauses" },
  { start: STOPS[3] + HOLD, still: 9.75, label: "One standard" },
  { start: 10.4, still: 11.25, label: "Every service" },
];

// ── Camera shots ─────────────────────────────────────────────────────────────
// shot: "wide", "centre" or a page index (0–3). yaw/pitch/roll in degrees;
// zoom multiplies the fitted distance (below 1 is closer). Keys are eased in
// and out; moving between two pages pulls back slightly, which reads as travel.
// The last key matches the first so the loop restarts seamlessly.
const stopShots = [
  { yaw: -7, pitch: 4 },
  { yaw: 7, pitch: 5 },
  { yaw: 6, pitch: -4 },
  { yaw: -6, pitch: -3 },
].flatMap((angle, i) => [
  { t: STOPS[i], shot: i, ...angle, zoom: 1 },
  // slow push and drift while the page is read
  {
    t: STOPS[i] + HOLD,
    shot: i,
    yaw: angle.yaw + Math.sign(angle.yaw) * 3,
    pitch: angle.pitch,
    zoom: 0.95,
  },
]);

export const CAMERA = [
  { t: 0, shot: "wide", zoom: 1.04 },
  { t: 1.5, shot: "wide", zoom: 1, roll: -2, yaw: -3 },
  { t: T.freeze, shot: "wide", zoom: 0.97, roll: -2.6, yaw: -4 },
  // the tilt straightens as the fix arrives
  { t: T.tour, shot: "wide", zoom: 1 },
  ...stopShots,
  { t: 8.75, shot: "wide", zoom: 1 },
  { t: 9.05, shot: "wide", zoom: 1 },
  { t: T.docs, shot: "centre", pitch: 6 },
  { t: 9.65, shot: "centre", zoom: 0.94, pitch: 6 },
  { t: 10.4, shot: "wide", yaw: 3, pitch: 2 },
  { t: T.fold, shot: "wide", zoom: 0.98 },
  { t: LOOP, shot: "wide", zoom: 1.04 },
];

// ── Pages ────────────────────────────────────────────────────────────────────
// col/row: which quarter of the composition (−1 left/bottom, 1 right/top).
// The art for each page (broken and fixed) is drawn in wordTextures.js.
export const CARDS = [
  { id: "brand", col: -1, row: 1 },
  { id: "templates", col: 1, row: 1 },
  { id: "forms", col: 1, row: -1 },
  { id: "parts", col: -1, row: -1 },
];

// ── Service tiles ────────────────────────────────────────────────────────────
// Twelve of our Word services, three per page, in docking order. Each fixes the
// problem shown on its page. Glyphs are drawn in wordTextures.js (GLYPHS[id]).
export const PLATFORMS = [
  // Brand identity page (off-brand quote)
  { id: "identity", name: "Corporate identity", card: 0 },
  { id: "brand", name: "Brand templates", card: 0 },
  { id: "rebrand", name: "Document rebranding", card: 0 },
  // Master template page (broken numbering and styles)
  { id: "templates", name: "Template creation", card: 1 },
  { id: "global", name: "Global template", card: 1 },
  { id: "accessible", name: "Accessible documents", card: 1 },
  // Fill-in form page (client details typed three ways)
  { id: "fillin", name: "Fill-in forms", card: 2 },
  { id: "popup", name: "Popup forms", card: 2 },
  { id: "merge", name: "Mail merge", card: 2 },
  // Quick Parts page (outdated clauses)
  { id: "quickparts", name: "Quick Parts", card: 3 },
  { id: "ribbon", name: "Custom ribbons", card: 3 },
  { id: "repetition", name: "Remove repetition", card: 3 },
].map((tile, i) => ({ ...tile, slot: i % 3 }));

// ── New documents sent in the "one standard" stage ───────────────────────────
// One per page, sent one after another from the master template.
export const DOCS = [
  { ref: "Q-1042", client: "Harbour Logistics", card: 0 },
  { ref: "P-0388", client: "Riverbend Council", card: 1 },
  { ref: "L-2210", client: "Northgate Health", card: 2 },
  { ref: "Q-1043", client: "Coastline Legal", card: 3 },
].map((doc, i) => ({ ...doc, launch: T.docs + i * 0.24 }));
export const DOC_TIMING = { flight: 0.42, hold: 0.4, out: 0.2 };

// ── Error chips (common issues) ──────────────────────────────────────────────
export const CHAOS_LABELS = [
  "Wrong font",
  "Old logo",
  "Spelling error",
  "Which version?",
  "Numbering restarted",
  "Off brand",
  "Outdated terms",
  "Missing sign-off",
  "Retyped again",
  "Formatting lost",
  "Pasted from email",
  "Final_v7?",
];

// Small seeded random so the chips land in the same places on every load
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
};

const CHAOS_COUNT = 26;
const random = seeded(2000);
// Births get closer together ("generated accumulation"): sqrt spacing shrinks
export const CHAOS = Array.from({ length: CHAOS_COUNT }, (_, i) => ({
  label: i % CHAOS_LABELS.length,
  card: i % 4,
  u: 0.08 + random() * 0.84, // across the page (0 left, 1 right)
  v: 0.1 + random() * 0.8, // up the page (0 bottom, 1 top)
  seed: random(),
  birth: T.chaos + (T.freeze - 0.15 - T.chaos) * Math.sqrt(i / CHAOS_COUNT),
}));

// ── Sizes (world units; 1 unit = 100 design px in wordTextures.js) ───────────
// k = 0: landscape stage, tile rail beside each page.
// k = 1: portrait stage (phones), tile row above or below each page.
export const SIZES = {
  page: { w: 3, h: 3.9 },
  tile: { side: 1.2, row: 0.92 },
  tileGap: 0.12,
  railGap: 0.18,
  colGap: { side: 2, row: 1.8 },
  rowGap: { side: 0.95, row: 1.2 },
  centre: { w: 1.36, h: 0.62 },
  doc: { w: 1.8, h: 0.5 },
  chipHeight: 0.34,
};
