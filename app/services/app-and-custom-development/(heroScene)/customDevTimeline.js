// app/services/app-and-custom-development/(heroScene)/customDevTimeline.js
// Story, timing, layout and camera for the custom development hero.
// Plain module with no three.js and no DOM, so the client component can
// import BEATS for the step buttons without loading the scene.
//
// Story: a dated job portal for a fictional builder is slow, retyped and
// stuck on one PC. The camera starts in macro on a single error and pulls out
// to show the whole portal, then visits each region in turn. Deliverable tiles
// fly in, and the region is stripped back to a blueprint and built again
// (signature effect: blueprint → build). Payoff: a phone joins the desktop
// portal showing the same live result, then everything folds away.

// ── Loop and camera ─────────────────────────────────────────────────────────
// Every time in this file is in "story seconds" (one loop = STORY_LOOP).
// PACE stretches the whole story in real time: 1 = original speed, 1.5 =
// half as slow again. Raise it to give viewers longer to read each beat.
export const PACE = 1.5;
const STORY_LOOP = 20;
export const LOOP = STORY_LOOP * PACE; // real seconds
export const FOV = 26; // long-lens feel, shared by every hero

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * (3 - 2 * k);
export const easeInOut = (k) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const bump = (k) => Math.sin(Math.PI * clamp01(k));
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Ease out with one small overshoot, then settle
export const snap = (k) => {
  if (k <= 0) return 0;
  if (k >= 1) return 1;
  const c = 1.70158;
  const x = k - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};

// CRT-off: squash to a line, then to a point, with a brief flash.
// Run it backwards (1 → 0) for the CRT-on at the start of the loop.
export const crtOff = (k) => {
  const a = seg(k, 0, 0.55);
  const b = seg(k, 0.55, 1);
  return {
    sx: lerp(1, 0.004, easeInOut(b)),
    sy: lerp(1, 0.012, easeInOut(a)),
    flash: bump(seg(k, 0.35, 0.8)),
  };
};

// ── Sizes (world units, 100 dp = 1 unit) ────────────────────────────────────
export const FRAME = { w: 5.0, h: 3.6, header: 0.42 };
export const TILE = { w: 1.4, h: 0.74 };
export const CHIP_H = 0.34;
export const PHONE = { w: 1.35, h: 2.5, screenW: 1.23, screenH: 2.28 };

// Portal regions. Sizes never change, so their textures never need
// rebuilding for layout; only positions come from layout().
export const REGIONS = {
  form: { w: 1.9, h: 2.94 },
  data: { w: 2.71, h: 1.38 },
  access: { w: 2.71, h: 1.41 },
};
export const REGION_IDS = ["form", "data", "access"];

// Story second at which each region's fix beat starts
const FIX_AT = { form: 4.0, data: 8.0, access: 12.0 };

// Deliverable tiles. k is the tile's order within its region's beat.
export const TILES = [
  { id: "webApp", name: "Custom web app", region: "form", k: 0 },
  { id: "quoting", name: "Quoting tools", region: "form", k: 1 },
  { id: "api", name: "API integration", region: "data", k: 0 },
  { id: "agent", name: "AI agent", region: "data", k: 1 },
  { id: "signIn", name: "Secure sign-in", region: "access", k: 0 },
];

// Problem chips, in arrival order. The first is the macro opening shot.
// Positions are world units on the portal, placed in gaps so none overlap.
export const CHIPS = [
  { label: "9.8 s to load", region: "access", x: 1.55, y: -0.62 },
  { label: "Retyped twice", region: "form", x: -1.5, y: 0.75 },
  { label: "Sync failed", region: "data", x: 1.75, y: 0.95 },
  { label: "Only on Ken's PC", region: "access", x: 0.55, y: -1.12 },
  { label: "No validation", region: "form", x: -1.25, y: -0.25 },
  { label: "Which version?", region: "data", x: 0.45, y: 0.2 },
  { label: "Not mobile", region: "access", x: 1.85, y: -1.5 },
  { label: "Quote v7 FINAL", region: "form", x: -1.55, y: -1.25 },
];

// Chips arrive faster and faster (square-root spacing of arrival times)
const CHIP_T = CHIPS.map((_, i) => 0.5 + 2.6 * Math.sqrt(i / (CHIPS.length - 1)));

const FREEZE = 3.4; // tremble stops and colour drains
const FOLD = 18.9; // everything switches off

// ── Beats ───────────────────────────────────────────────────────────────────
// Written in story seconds, exported in real seconds (scaled by PACE) because
// the scene's clock, step buttons and progress tracks run in real time.
// jump: just after the camera arrives. still: the reduced-motion frame.
export const BEATS = [
  { label: "Stuck", start: 0, end: 4.0, jump: 0.1, still: 3.2 },
  { label: "Rebuild", start: 4.0, end: 8.0, jump: 4.9, still: 7.6 },
  { label: "Connect", start: 8.0, end: 12.0, jump: 8.9, still: 11.6 },
  { label: "Secure", start: 12.0, end: 15.6, jump: 12.9, still: 15.3 },
  { label: "Live", start: 15.6, end: STORY_LOOP, jump: 16.4, still: 18.3 },
].map((b) => ({
  ...b,
  start: b.start * PACE,
  end: b.end * PACE,
  jump: b.jump * PACE,
  still: b.still * PACE,
}));

// Beat index for a real time
export const beatAt = (tReal) => {
  const t = ((tReal % LOOP) + LOOP) % LOOP;
  for (let i = BEATS.length - 1; i >= 0; i--) if (t >= BEATS[i].start) return i;
  return 0;
};

// ── Layout ──────────────────────────────────────────────────────────────────
// n blends from 0 (wide stage) to 1 (narrow stage). The portal, regions and
// tile docks are shared: form tiles dock left, data tiles above, the sign-in
// tile below, so every close-up stays compact on a phone. Only the phone in
// the payoff moves: beside the portal when wide, in front of it when narrow.
export const layout = (n) => {
  const regions = {
    form: { x: -1.43, y: -0.21, ...REGIONS.form },
    data: { x: 1.025, y: 0.57, ...REGIONS.data },
    access: { x: 1.025, y: -0.975, ...REGIONS.access },
  };

  const docks = {
    webApp: { x: -3.35, y: 0.445 },
    quoting: { x: -3.35, y: -0.445 },
    api: { x: 0.275, y: 2.32 },
    agent: { x: 1.775, y: 2.32 },
    signIn: { x: 1.025, y: -2.32 },
  };
  const tiles = {};
  Object.entries(docks).forEach(([id, d]) => {
    tiles[id] = { ...d, w: TILE.w, h: TILE.h };
  });

  const wide = { x: 3.375, y: 0, z: 0.1, s: 1 };
  const tall = { x: 1.75, y: -0.5, z: 0.9, s: 0.9 };
  const s = lerp(wide.s, tall.s, n);
  const phone = {
    x: lerp(wide.x, tall.x, n),
    y: lerp(wide.y, tall.y, n),
    z: lerp(wide.z, tall.z, n),
    s,
    w: PHONE.w * s,
    h: PHONE.h * s,
  };

  return {
    n,
    frame: { x: 0, y: 0, w: FRAME.w, h: FRAME.h },
    header: { x: 0, y: FRAME.h / 2 - FRAME.header / 2, w: FRAME.w, h: FRAME.header },
    regions,
    tiles,
    phone,
  };
};

// ── Camera ──────────────────────────────────────────────────────────────────
// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.1) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
};

// Smallest box around a list of { x, y, w, h } items
const boxOf = (items) => {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  items.forEach(({ x, y, w, h }) => {
    x0 = Math.min(x0, x - w / 2);
    x1 = Math.max(x1, x + w / 2);
    y0 = Math.min(y0, y - h / 2);
    y1 = Math.max(y1, y + h / 2);
  });
  return { c: [(x0 + x1) / 2, (y0 + y1) / 2, 0.1], w: x1 - x0, h: y1 - y0 };
};

// Shots are boxes framed from a direction, worked out from the current layout
// so one shot list works at every width. Each stop has its own angle.
const shotsFor = (L) => {
  const T = L.tiles;
  const R = L.regions;
  return {
    macro: { c: [CHIPS[0].x, CHIPS[0].y, 0.25], w: 1.7, h: 0.9, yaw: -0.26, pitch: 0.08 },
    wide: { ...boxOf([L.frame]), yaw: 0.12, pitch: -0.05 },
    form: { ...boxOf([R.form, T.webApp, T.quoting]), yaw: 0.22, pitch: 0.04 },
    data: { ...boxOf([R.data, T.api, T.agent]), yaw: -0.1, pitch: 0.15 },
    access: { ...boxOf([R.access, T.signIn]), yaw: -0.2, pitch: -0.1 },
    payoff: { ...boxOf([L.frame, ...Object.values(T), L.phone]), yaw: -0.08, pitch: 0.03 },
  };
};

// Two keys with the same shot are a hold (slow push-in); different shots are
// a travel, eased with a slight pull back in the middle.
const CAM_KEYS = [
  [0, "macro"],
  [0.9, "macro"],
  [2.4, "wide"],
  [4.0, "wide"],
  [4.9, "form"],
  [8.0, "form"],
  [8.9, "data"],
  [12.0, "data"],
  [12.9, "access"],
  [15.6, "access"],
  [16.5, "payoff"],
  [19.3, "payoff"],
  [STORY_LOOP, "macro"], // arrives exactly on the first frame
];

const lerpShot = (a, b, k) => ({
  c: a.c.map((v, i) => lerp(v, b.c[i], k)),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  yaw: lerp(a.yaw, b.yaw, k),
  pitch: lerp(a.pitch, b.pitch, k),
});

const cameraAt = (t, shots, aspect, margin) => {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i++;
  const [t0, id0] = CAM_KEYS[i];
  const [t1, id1] = CAM_KEYS[i + 1];
  const k = seg(t, t0, t1);

  let shot;
  let dist;
  if (id0 === id1) {
    // Hold: push in about 3.5% over the hold
    shot = shots[id0];
    dist = fitShot(shot, aspect, margin) * (1 - 0.035 * k);
  } else {
    // Travel: starts where the hold's push-in ended, pulls back mid-way
    const e = easeInOut(k);
    shot = lerpShot(shots[id0], shots[id1], e);
    dist = fitShot(shot, aspect, margin) * lerp(0.965, 1, e) * (1 + 0.12 * bump(k));
  }

  const cp = Math.cos(shot.pitch);
  const dir = [Math.sin(shot.yaw) * cp, Math.sin(shot.pitch), Math.cos(shot.yaw) * cp];
  return { pos: shot.c.map((v, j) => v + dir[j] * dist), target: shot.c };
};

// ── Focus ───────────────────────────────────────────────────────────────────
// While a region is being fixed the other regions (and their tiles) fade back
const FOCUS = [
  { id: "form", s: 4.0, e: 8.0 },
  { id: "data", s: 8.0, e: 12.0 },
  { id: "access", s: 12.0, e: 15.6 },
];

const dimAt = (t) => {
  const d = { form: 0, data: 0, access: 0 };
  FOCUS.forEach((f) => {
    const k = smooth(seg(t, f.s, f.s + 0.4)) * (1 - smooth(seg(t, f.e - 0.1, f.e + 0.3)));
    REGION_IDS.forEach((id) => {
      if (id !== f.id) d[id] = Math.max(d[id], k);
    });
  });
  return d;
};

// ── Story ───────────────────────────────────────────────────────────────────
// The full state of the hero at a real time. L comes from layout(), aspect is
// the stage's width / height, margin is the framing margin round each shot
// (larger on short stages, so nothing sits in the band's soft edge).
export const storyAt = (tRaw, L, aspect, margin = 1.1) => {
  // Real seconds in, story seconds out
  const t = (((tRaw % LOOP) + LOOP) % LOOP) / PACE;

  // Broken things tremble in steps until the freeze
  const shaking = t < FREEZE;
  const step = Math.floor(t * 14);
  const jit = (i) =>
    shaking
      ? [(hash(step * 1.31 + i * 7.7) - 0.5) * 0.028, (hash(step * 2.17 + i * 3.3) - 0.5) * 0.028]
      : [0, 0];

  // CRT-on at the start, CRT-off at the fold (both end on the same tiny point)
  const crt = crtOff(t < 10 ? 1 - seg(t, 0, 0.45) : seg(t, FOLD, FOLD + 0.45));

  // Colour drains from the chips at the freeze
  const grey = smooth(seg(t, FREEZE, FREEZE + 0.5));
  const dims = dimAt(t);

  // Regions: u takes legacy → blueprint, b takes blueprint → fixed
  const regions = {};
  REGION_IDS.forEach((id, i) => {
    const s = FIX_AT[id];
    const r = L.regions[id];
    const [jx, jy] = jit(i + 20);
    regions[id] = {
      x: r.x + jx,
      y: r.y + jy,
      z: 0.05,
      w: r.w,
      h: r.h,
      u: seg(t, s + 1.4, s + 2.2),
      b: seg(t, s + 2.2, s + 3.3),
      alpha: 1 - 0.7 * dims[id],
    };
  });

  // Tiles fly in from in front of the camera, big, and dock with one overshoot
  const tiles = TILES.map((tile) => {
    const s = FIX_AT[tile.region] + 0.7 + 0.3 * tile.k;
    const d = L.tiles[tile.id];
    const k = snap(seg(t, s, s + 0.7));
    return {
      x: lerp(d.x * 0.6, d.x, k),
      y: lerp(d.y * 0.6 - 0.3, d.y, k),
      z: lerp(2.6, 0.15, k),
      s: lerp(1.5, 1, k),
      w: d.w,
      h: d.h,
      alpha: smooth(seg(t, s, s + 0.15)) * (1 - 0.65 * dims[tile.region]),
      glow: bump(seg(t, s + 0.45, s + 0.95)),
    };
  });

  // Chips pop in, then CRT-off when their region's fix begins
  const chips = CHIPS.map((c, i) => {
    const born = CHIP_T[i];
    const off = FIX_AT[c.region] + 0.45;
    const inK = snap(seg(t, born, born + 0.3));
    const o = crtOff(seg(t, off, off + 0.35));
    const [jx, jy] = jit(i);
    const visible = t >= born && t < off + 0.35;
    return {
      x: c.x + jx,
      y: c.y + jy,
      z: 0.25,
      sx: inK * o.sx,
      sy: inK * o.sy,
      alpha: visible ? 1 - 0.7 * dims[c.region] : 0,
      grey,
      flash: o.flash,
    };
  });

  // Payoff: the phone slides in and its screen builds with the same effect
  const P = L.phone;
  const pk = snap(seg(t, 16.3, 16.9));
  const phone = {
    x: lerp(P.x + 1.4, P.x, pk),
    y: P.y,
    z: lerp(P.z + 0.8, P.z, pk),
    s: P.s,
    alpha: t >= 16.3 ? smooth(seg(t, 16.3, 16.5)) : 0,
    u: seg(t, 16.5, 16.9),
    b: seg(t, 16.9, 17.9),
  };

  // Camera, with a slight tilt for disorder that straightens as the fix arrives
  const cam = cameraAt(t, shotsFor(L), aspect, margin);
  cam.roll =
    0.035 * (1 - smooth(seg(t, FREEZE, 5.0))) + 0.035 * smooth(seg(t, 19.3, STORY_LOOP));

  return { t, crt, regions, tiles, chips, phone, cam };
};
