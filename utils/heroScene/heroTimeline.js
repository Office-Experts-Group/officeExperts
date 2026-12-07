// utils/heroScene/heroTimeline.js
// The home hero story. Everything on stage is a pure function of story time
// t (0–12), so pausing, jumping to a beat and looping need no extra state:
// the scene just draws whatever t says. All times in this file are story time.
//
// PACE sets how fast story time plays. The issues scene (0–3.4) runs in real
// time; everything after it plays at half speed, so the loop lasts
// 3.4 + 8.6 × 2 = 20.6 seconds. To change the pacing, edit PACE only.
//
//   0.0 – 3.4   Common issues: four broken things pile up, red is everywhere
//   3.4 – 3.8   Freeze: time stops, colour drains, a light sweep starts
//   3.8 – 7.9   The tour: the camera flies to each card in turn while its
//               platforms land on it and fix it
//   7.9 – 10.2  Connected: pull back, the platform appears, then a close-up
//               of the AI agent routing enquiries to each card
//  10.2 – 11.35 Wide shot, a highlight runs across all twelve platforms
//  11.35 – 12.0 Put-away: everything folds into a point, ready to loop

export const LOOP = 12;

// Playback speed: story time before `from` plays at normal speed, after it
// each story second takes `slow` real seconds (2 = twice as long). Real loop
// length = from + (LOOP - from) × slow.
export const PACE = { from: 3.4, slow: 3 };
export const REAL_LOOP = PACE.from + (LOOP - PACE.from) * PACE.slow;

// Caption beats. Order matches the captions and step buttons in HomeHero.
// `still` is the moment shown for that beat when motion is reduced.
export const BEATS = [
  { start: 0, end: 3.4, still: 2.9 },
  { start: 3.4, end: 5.85, still: 5.78 },
  { start: 5.85, end: 7.95, still: 7.88 },
  { start: 7.95, end: 10.2, still: 9.75 },
  { start: 10.2, end: LOOP, still: 11.0 },
];

// Shown when prefers-reduced-motion is on: the connected, everything-fixed state
export const REDUCED_BEAT = 4;

export const beatAt = (t) => {
  for (let i = BEATS.length - 1; i > 0; i--) if (t >= BEATS[i].start) return i;
  return 0;
};

// Key moments shared by several elements
export const T = {
  freeze: 3.4,
  sweep: 3.75,
  sweepEnd: 4.75,
  hubIn: 8.0,
  linksIn: 8.2,
  agentIn: 8.6,
  wave: 10.35,
  away: 11.35,
};

// How long a platform tile takes to fly in and land
export const FLIGHT = 0.5;

// Camera shots. `at` is "wide" (the whole stage), "hub" (the platform and AI
// agent) or a card index. Between two keys the camera eases from one to the
// next; moving card to card it also pulls back a little mid-flight, which
// reads as travelling. zoom is relative to that shot's fitted framing; yaw,
// pitch and roll are in radians and give each stop its own angle.
export const CAMERA = [
  { t: 0, at: "wide", zoom: 1, yaw: 0.05, pitch: 0 },
  { t: 3.4, at: "wide", zoom: 1.03, yaw: 0.02, pitch: 0 },
  { t: 3.8, at: "wide", zoom: 1.05, yaw: 0.02, pitch: 0 },
  { t: 4.05, at: 0, zoom: 1, yaw: 0.2, pitch: -0.06, roll: 0.012 },
  { t: 4.75, at: 0, zoom: 1.04, yaw: 0.12, pitch: -0.04 },
  { t: 5.05, at: 1, zoom: 1, yaw: -0.2, pitch: -0.06, roll: -0.012 },
  { t: 5.8, at: 1, zoom: 1.04, yaw: -0.12, pitch: -0.04 },
  { t: 6.1, at: 2, zoom: 1, yaw: 0.2, pitch: 0.06, roll: -0.012 },
  { t: 6.85, at: 2, zoom: 1.04, yaw: 0.12, pitch: 0.04 },
  { t: 7.15, at: 3, zoom: 1, yaw: -0.2, pitch: 0.06, roll: 0.012 },
  { t: 7.9, at: 3, zoom: 1.04, yaw: -0.12, pitch: 0.04 },
  { t: 8.45, at: "wide", zoom: 0.98, yaw: 0, pitch: 0 },
  { t: 8.85, at: "hub", zoom: 1, yaw: 0.07, pitch: 0 },
  { t: 10.15, at: "hub", zoom: 1.06, yaw: -0.05, pitch: 0 },
  { t: 10.6, at: "wide", zoom: 1, yaw: -0.05, pitch: 0 },
  { t: 11.35, at: "wide", zoom: 1.01, yaw: -0.07, pitch: 0 },
  { t: LOOP, at: "wide", zoom: 1, yaw: 0.05, pitch: 0 },
];

// ── Easing ────────────────────────────────────────────────────────────────
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
// 0 → 1 as t runs from a to b
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const eo = (k) => 1 - (1 - k) ** 3;
export const eio = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
// Fast out with one small overshoot (the style's snap)
export const back = (k, s = 1.3) =>
  k <= 0 ? 0 : 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
// Short flash that decays after time a
export const flash = (t, a, rate = 5) =>
  t < a ? 0 : Math.exp(-(t - a) * rate);
// Deterministic 0–1 noise
export const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// "CRT off": squash to a line, then to a point. Returns [scaleX, scaleY, glow].
export const squash = (t, a) => {
  const y = seg(t, a, a + 0.09);
  const x = seg(t, a + 0.09, a + 0.17);
  return [1 - eo(x), 1 - 0.96 * eo(y), y > 0 && x < 1 ? 1 - x : 0];
};

// ── The four problems ─────────────────────────────────────────────────────
// Four equal cards in a 2 × 2 grid around the connected platform. `side` is
// the column (-1 left, 1 right) and `row` the row (1 top, -1 bottom); the
// scene works out positions for the stage's shape. Sizes are world units.
// `tiles` are the platforms that fix the problem, `bad`/`good` the toasts.
export const CARD_W = 3.4;
export const CARD_H = 2.3;

export const CARDS = [
  {
    id: "sheet",
    side: -1,
    row: 1,
    z: -0.2,
    enter: 0.0,
    issue: 0.7,
    fix: 4.2,
    tiles: ["excel", "powerbi", "access"],
    bad: "#REF! in 14 cells",
    good: "0 errors · live report",
  },
  {
    id: "doc",
    side: 1,
    row: 1,
    z: 0.15,
    enter: 0.12,
    issue: 1.12,
    fix: 5.2,
    tiles: ["word", "powerpoint", "sharepoint"],
    bad: "No template",
    good: "Brand template applied",
  },
  {
    id: "system",
    side: -1,
    row: -1,
    z: 0.1,
    enter: 0.24,
    issue: 1.54,
    fix: 6.25,
    tiles: ["powerapps", "dataverse", "code"],
    bad: "Not responding",
    good: "Back online",
  },
  {
    id: "device",
    side: 1,
    row: -1,
    z: -0.15,
    enter: 0.36,
    issue: 1.96,
    fix: 7.3,
    tiles: ["automate", "teams", "outlook"],
    bad: "Synced 14 days ago",
    good: "Synced just now",
  },
].map((card) => ({ ...card, w: CARD_W, h: CARD_H }));

// Platform names, shown above each tile
export const PLATFORMS = {
  excel: "Excel",
  powerbi: "Power BI",
  access: "Access",
  word: "Word",
  powerpoint: "PowerPoint",
  sharepoint: "SharePoint",
  powerapps: "Power Apps",
  dataverse: "Dataverse",
  code: "Custom code",
  automate: "Power Automate",
  teams: "Teams",
  outlook: "Outlook",
};

// Optional official product icons. Leave false to use the neutral glyphs, or
// set true and add files at /public/logos/<id>.svg (use them in line with
// Microsoft's brand guidelines for partners).
export const USE_LOGOS = false;

// Enquiries the AI agent triages in the connected act: each lands in the hub,
// then a pulse carries it along the link to the card that handles it.
export const AGENT_IDLE = "Watching the inbox";
export const ENQUIRIES = [
  { at: 8.9, card: 0, text: "Timesheets → payroll" },
  { at: 9.25, card: 1, text: "Tender → proposal" },
  { at: 9.6, card: 2, text: "Quote → orders app" },
  { at: 9.95, card: 3, text: "Site update → crew" },
  { at: 10.3, card: 2, text: "Invoice → accounts" },
];

// Chaos chips that pile up while things break (atlas cells, see heroTextures)
export const CHAOS_COUNT = 46;
