// app/services/(heroScene)/servicesTimeline.js
// The services hub hero's story: content, timing, layout and camera, all as
// pure functions of time. No three.js and no DOM, so the client component can
// import BEATS for its step buttons without pulling in the 3D engine.
//
// Story in one line: a business's technology stack is four tangled blueprint
// layers spread out in depth. The camera pushes through them front to back,
// each layer's technologies fly in and the blueprint builds into the real
// thing, then the layers close up into one stack run by one team.

// ── Loop and camera ─────────────────────────────────────────────────────────
// Every time in this file is in "story seconds" (one loop = STORY_LOOP).
// PACE stretches the whole story in real time: 1 = original speed, 1.5 =
// half as slow again. Raise it to give viewers longer to read each beat.
export const PACE = 1.5;
const STORY_LOOP = 23;
export const LOOP = STORY_LOOP * PACE; // real seconds
export const FOV = 26; // long-lens feel, shared by every hero

// ── Content drawn on the canvas ─────────────────────────────────────────────
// Front to back: what staff touch every day, down to the code underneath.
// "glyph" names a stroke icon drawn in servicesTextures.js (no logos).
export const LAYERS = [
  {
    label: "Office apps",
    tiles: [
      { name: "Excel", glyph: "grid" },
      { name: "Word", glyph: "page" },
      { name: "Access", glyph: "table" },
      { name: "PowerPoint", glyph: "slide" },
    ],
    chips: ["#REF! errors", "Off-brand decks", "Database corrupt"],
  },
  {
    label: "Power Platform",
    tiles: [
      { name: "Power Apps", glyph: "phone" },
      { name: "Power Automate", glyph: "flow" },
      { name: "Power BI", glyph: "bars" },
      { name: "Power Pages", glyph: "globe" },
    ],
    chips: ["Manual approvals", "Stale reports", "Re-keying data"],
  },
  {
    label: "Microsoft 365 and cloud",
    tiles: [
      { name: "Microsoft 365", glyph: "apps" },
      { name: "SharePoint", glyph: "sites" },
      { name: "Azure", glyph: "cloud" },
      { name: "SQL Server", glyph: "cylinder" },
    ],
    chips: ["Which version?", "One laptop only", "Shared logins"],
  },
  {
    label: "AI and code",
    tiles: [
      { name: "AI agents", glyph: "agent" },
      { name: "Copilot", glyph: "spark" },
    ],
    // The languages our programmers write in, docked as smaller tokens
    tokens: [
      "JavaScript",
      "Python",
      "VBA",
      "SQL",
      ".NET",
      "PHP",
      "React Native",
      "DAX",
    ],
    chips: ["Macro broken", "Legacy VBScript", "Hours of research"],
  },
];

// Payoff numbers, both stated elsewhere on the site
export const COUNTER = { value: 25, suffix: "+", line1: "programmers, one team", line2: "Established 2000" };

// ── Sizes in world units (100 design px = 1 unit) ───────────────────────────
export const DEPTH = 4.6; // gap between layers in depth
export const TILE = { w: 1.5, h: 1.0 };
export const TOKEN = { w: 1.0, h: 0.46 };
export const CARD = { w: 7.0, h: 2.6 }; // illustration card, 700 × 260 dp
export const STRIP = { w: 9.75, h: 1.24, label: 1.7 }; // one payoff row
export const PLATE = { w: 6.0, h: 0.8 }; // payoff counter

// ── Beats ───────────────────────────────────────────────────────────────────
// Written in story seconds, exported in real seconds (scaled by PACE) because
// the scene's clock, step buttons and progress tracks run in real time.
const FIX = [3.8, 7.4, 11.0, 14.6]; // story second each layer's beat starts
const FREEZE = 3.2; // chaos stops, colour drains
const COLLAPSE = 18.6; // the stack starts closing up

export const BEATS = [
  { label: "Tangled", start: 0, end: 3.8, jump: 0.2, still: 3.0 },
  { label: "Office", start: 3.8, end: 7.4, jump: 4.75, still: 7.0 },
  { label: "Power Platform", start: 7.4, end: 11.0, jump: 8.35, still: 10.6 },
  { label: "Cloud", start: 11.0, end: 14.6, jump: 11.95, still: 14.2 },
  { label: "AI and code", start: 14.6, end: 18.6, jump: 15.55, still: 18.2 },
  { label: "One team", start: 18.6, end: STORY_LOOP, jump: 19.95, still: 21.4 },
].map((b) => ({
  ...b,
  start: b.start * PACE,
  end: b.end * PACE,
  jump: b.jump * PACE,
  still: b.still * PACE,
}));

// Real seconds in, beat index out
export const beatAt = (tReal) => {
  const t = ((tReal % LOOP) + LOOP) % LOOP;
  const i = BEATS.findIndex((b) => t >= b.start && t < b.end);
  return i < 0 ? BEATS.length - 1 : i;
};

// ── Easing helpers (shared shape across heroes) ─────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, p) => a + (b - a) * p;
export const smooth = (p) => p * p * (3 - 2 * p);
export const easeInOut = (p) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
export const easeOut = (p) => 1 - Math.pow(1 - p, 3);
export const bump = (p) => Math.sin(Math.PI * clamp01(p));
// Ease out with one small overshoot (back easing)
export const snap = (p) => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
// CRT switch-off: squash to a line, then to a point, with a brief flash
export const crtOff = (p) => ({
  sy: lerp(1, 0.015, easeInOut(seg(p, 0, 0.55))),
  sx: lerp(1, 0, easeInOut(seg(p, 0.45, 1))),
  flash: bump(seg(p, 0.35, 1)),
  gone: p >= 1,
});
// Stable pseudo-random number in 0..1 for any input
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const v3lerp = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], (a[2] || 0) + (b[2] || 0)];

// Value of a keyed track [[time, value], ...] at story time t, smoothed
const keyed = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    if (t <= keys[k][0]) {
      const [t0, a] = keys[k - 1];
      const [t1, b] = keys[k];
      const p = smooth(seg(t, t0, t1));
      return Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], p)) : lerp(a, b, p);
    }
  }
  return keys[keys.length - 1][1];
};

// ── Layout ──────────────────────────────────────────────────────────────────
// Each layer's centre in the exploded stack: back layers step right, up and
// away, so from the opening angle they fan out like a deck seen edge-on.
const BASE = [0, 1, 2, 3].map((i) => [i * 1.0, i * 0.3, -i * DEPTH]);

// Where the payoff stack sits: halfway along the exploded depth
const STACK_C = [1.5, 0.45, -1.5 * DEPTH];
const STACK_H = PLATE.h + 0.3 + 4 * STRIP.h + 3 * 0.16;

// Row centres of the payoff stack, top to bottom, relative to STACK_C
const PLATE_Y = STACK_H / 2 - PLATE.h / 2;
const STRIP_Y = [0, 1, 2, 3].map(
  (k) => STACK_H / 2 - PLATE.h - 0.3 - STRIP.h / 2 - k * (STRIP.h + 0.16),
);
const STRIP_LABEL_X = -STRIP.w / 2 + 0.15 + STRIP.label / 2;
const STRIP_CONTENT_X = -STRIP.w / 2 + 0.3 + STRIP.label + 3.8; // centre of a 7.6 wide row

// Slot positions inside a layer, in that layer's own coordinates.
// "wide" puts the tiles in one row under the card; "tall" (narrow stages)
// shrinks the card and docks the tiles two by two underneath it.
const slotsFor = (i, mode) => {
  const code = i === 3;
  const slots = [];
  if (mode === "wide") {
    if (!code) {
      [-2.75, -0.917, 0.917, 2.75].forEach((x) => slots.push({ x, y: -1.5, kind: "tile" }));
    } else {
      [-3.05, -1.3].forEach((x) => slots.push({ x, y: -1.5, kind: "tile" }));
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 4; c++)
          slots.push({ x: 0.2 + c * 1.033, y: -1.23 - r * 0.54, kind: "token" });
    }
  } else {
    const tileRows = code ? [-0.28] : [-0.28, -1.58];
    tileRows.forEach((y) => [-0.9, 0.9].forEach((x) => slots.push({ x, y, kind: "tile" })));
    if (code)
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 4; c++)
          slots.push({ x: -1.6 + c * 1.067, y: -1.32 - r * 0.52, kind: "token" });
  }
  return slots;
};

const localFor = (i, mode) =>
  mode === "wide"
    ? {
        frame: { x: 0, y: 0, w: i === 3 ? 8.0 : 7.4, h: 4.3 },
        card: { x: 0, y: 0.65, s: 1 },
        slots: slotsFor(i, "wide"),
      }
    : {
        frame: { x: 0, y: 0, w: 4.6, h: 4.56 },
        card: { x: 0, y: 1.3, s: 0.6 },
        slots: slotsFor(i, "tall"),
      };

// Payoff slot offsets reuse the wide tray, re-centred on the strip's content
const payoffSlots = (i) =>
  slotsFor(i, "wide").map((s) => ({ x: STRIP_CONTENT_X + s.x, y: STRIP_Y[i] + (s.y + 1.5) }));

// Chips sit at fractions of the card, in its gaps, clear of the label and tray
const CHIP_SPOTS = [
  [-0.22, 0.25],
  [0.25, -0.05],
  [-0.18, -0.33],
];

// Opening order of the 12 chips, mixed across layers
const CHIP_ORDER = [
  [0, 0], [2, 0], [1, 0], [3, 0], [0, 1], [1, 1],
  [3, 1], [2, 1], [0, 2], [2, 2], [1, 2], [3, 2],
];
// Square-root spacing: chips arrive faster and faster
const CHIP_ARRIVE = {};
CHIP_ORDER.forEach(([l, c], k) => {
  CHIP_ARRIVE[`${l}-${c}`] = 0.6 + 2.3 * Math.sqrt(k / CHIP_ORDER.length);
});

// Blend factor from the stage size: 0 = wide arrangement, 1 = tall.
// Uses aspect and width, with narrow bands so no halfway layout lingers.
export const layoutBlend = (w, h) => {
  const byAspect = 1 - smooth(seg(w / h, 1.22, 1.3));
  const byWidth = 1 - smooth(seg(w, 540, 570));
  return Math.max(byAspect, byWidth);
};

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.06) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
};

// Small differences in angle so every close-up has its own view
const SHOT_ANGLES = [
  { yaw: 0, pitch: 2 },
  { yaw: 7, pitch: -2 },
  { yaw: -7, pitch: 3 },
  { yaw: 4, pitch: -3 },
];

// Everything that depends on the stage: n blends wide (0) to tall (1).
// stageW lets small phone stages lean the close-ups towards the tiles.
export const layout = (n, aspect, stageW = 1000) => {
  const lean = n * (1 - smooth(seg(stageW, 420, 640)));
  const layers = BASE.map((base, i) => {
    const a = localFor(i, "wide");
    const b = localFor(i, "tall");
    const frame = {
      x: lerp(a.frame.x, b.frame.x, n),
      y: lerp(a.frame.y, b.frame.y, n),
      w: lerp(a.frame.w, b.frame.w, n),
      h: lerp(a.frame.h, b.frame.h, n),
    };
    const card = {
      x: lerp(a.card.x, b.card.x, n),
      y: lerp(a.card.y, b.card.y, n),
      s: lerp(a.card.s, b.card.s, n),
    };
    const slots = a.slots.map((s, k) => ({
      kind: s.kind,
      x: lerp(s.x, b.slots[k].x, n),
      y: lerp(s.y, b.slots[k].y, n),
    }));
    return { base, frame, card, slots, payoff: payoffSlots(i) };
  });

  // On small stages the close-up leans low, so the tiles stay big enough
  const shots = {
    wide: {
      c: [lerp(0.9, 0.6, n), lerp(-0.3, -0.5, n), -5.8],
      w: lerp(15, 12.5, n),
      h: lerp(8, 9, n),
      yaw: 24,
      pitch: 9,
      roll: 0,
    },
    stack: { c: STACK_C, w: STRIP.w + 0.2, h: STACK_H + 0.2, yaw: 0, pitch: 0, roll: 0 },
  };
  layers.forEach((ly, i) => {
    shots[`L${i}`] = {
      c: [ly.base[0] + ly.frame.x, ly.base[1] + ly.frame.y - lean * 0.35, ly.base[2]],
      w: ly.frame.w + 0.3,
      h: ly.frame.h + 0.3 - lean * 0.8,
      yaw: SHOT_ANGLES[i].yaw,
      pitch: SHOT_ANGLES[i].pitch,
      roll: 0,
    };
  });

  return { n, aspect, layers, shots };
};

// ── Camera ──────────────────────────────────────────────────────────────────
// Two keys with the same shot = a hold (slow push-in). Different shots = a
// travel, eased, with a small pull back in the middle. The last key matches
// the first frame so the loop is seamless.
const CAM_KEYS = [
  [0, "stack"],
  [1.3, "wide"],
  [3.8, "wide"],
  [4.7, "L0"],
  [7.4, "L0"],
  [8.3, "L1"],
  [11.0, "L1"],
  [11.9, "L2"],
  [14.6, "L2"],
  [15.5, "L3"],
  [18.6, "L3"],
  [19.9, "stack"],
  [STORY_LOOP, "stack"],
];

const D2R = Math.PI / 180;

// Camera position for a framed box at a given distance
const placeCamera = (c, yaw, pitch, dist) => [
  c[0] + dist * Math.sin(yaw * D2R) * Math.cos(pitch * D2R),
  c[1] + dist * Math.sin(pitch * D2R),
  c[2] + dist * Math.cos(yaw * D2R) * Math.cos(pitch * D2R),
];

const cameraAt = (t, L) => {
  let k = 1;
  while (k < CAM_KEYS.length - 1 && t > CAM_KEYS[k][0]) k++;
  const [t0, idA] = CAM_KEYS[k - 1];
  const [t1, idB] = CAM_KEYS[k];
  const p = seg(t, t0, t1);
  const A = L.shots[idA];
  const B = L.shots[idB];
  const dA = fitShot(A, L.aspect);
  const dB = fitShot(B, L.aspect);

  if (idA === idB) {
    // Hold: slow push-in of about 3.5%
    const dist = dA * (1 - 0.035 * smooth(p));
    return { pos: placeCamera(A.c, A.yaw, A.pitch, dist), target: A.c, roll: A.roll };
  }
  // Travel: eased, pulling back a little in the middle
  const e = easeInOut(p);
  const c = v3lerp(A.c, B.c, e);
  const dist = lerp(dA, dB, e) * (1 + 0.12 * bump(p));
  return {
    pos: placeCamera(c, lerp(A.yaw, B.yaw, e), lerp(A.pitch, B.pitch, e), dist),
    target: c,
    roll: lerp(A.roll, B.roll, e),
  };
};

// ── Focus ───────────────────────────────────────────────────────────────────
// Per-layer opacity: the visited layer is full, layers behind it sit at 0.3.
// Layers in front are handled by "passed" (they dissolve as the camera
// pushes through them).
const ALL = [1, 1, 1, 1];
const FOCUS_KEYS = [
  [0, ALL],
  [3.8, ALL],
  [4.7, [1, 0.3, 0.3, 0.3]],
  [7.4, [1, 0.3, 0.3, 0.3]],
  [8.3, [1, 1, 0.3, 0.3]],
  [11.0, [1, 1, 0.3, 0.3]],
  [11.9, [1, 1, 1, 0.3]],
  [14.6, [1, 1, 1, 0.3]],
  [15.5, ALL],
  [STORY_LOOP, ALL],
];
// How far the camera has pushed through the stack (0 = in front of layer 0)
const DEPTH_KEYS = [
  [0, 0],
  [7.4, 0],
  [8.3, 1],
  [11.0, 1],
  [11.9, 2],
  [14.6, 2],
  [15.5, 3],
  [STORY_LOOP, 3],
];

// ── Full state at time t ────────────────────────────────────────────────────
// Real seconds in. Everything the scene draws comes from here.
export const storyAt = (tRaw, L) => {
  // Real seconds in, story seconds out
  const t = (((tRaw % LOOP) + LOOP) % LOOP) / PACE;

  const cam = cameraAt(t, L);
  // Disorder: a slight camera tilt that straightens as the fix arrives
  cam.roll += 3.2 * seg(t, 0.6, 1.6) * (1 - smooth(seg(t, FREEZE + 0.1, 4.6)));

  const grey = seg(t, FREEZE, FREEZE + 0.3) * (1 - seg(t, 3.9, 4.5));
  const trembling = t < FREEZE;
  const step = Math.floor(t * 14); // stepped tremble, no sine drift
  const jitter = (id, amt) =>
    trembling
      ? [(hash(step + id * 31.7) - 0.5) * amt, (hash(step * 1.3 + id * 17.1) - 0.5) * amt * 0.7]
      : [0, 0];

  const focus = keyed(FOCUS_KEYS, t);
  const depth = keyed(DEPTH_KEYS, t);
  const S = STACK_C;

  const layers = L.layers.map((ly, i) => {
    const b = FIX[i];
    const code = i === 3;
    const col = easeInOut(seg(t, COLLAPSE + i * 0.1, COLLAPSE + 1.3 + i * 0.1));
    const passed = smooth(clamp01(depth - i)) * (1 - col);
    const inA = seg(t, 0.15 + i * 0.16, 0.4 + i * 0.16);
    const inS = lerp(0.72, 1, snap(seg(t, 0.15 + i * 0.16, 0.65 + i * 0.16)));
    const alpha = inA * focus[i] * (1 - passed);
    const E = add(ly.base, [0, 0, passed * 2.2]); // passed layers drift towards camera
    const shake = jitter(i, 0.05);

    // Frame: from the exploded layer to its payoff strip
    const fx = { x: E[0] + ly.frame.x, y: E[1] + ly.frame.y, z: E[2] };
    const frame = {
      pos: v3lerp([fx.x, fx.y, fx.z], [S[0], S[1] + STRIP_Y[i], S[2]], col),
      w: lerp(ly.frame.w * inS, STRIP.w, col),
      h: lerp(ly.frame.h * inS, STRIP.h, col),
      alpha,
    };

    // Blueprint → build progress for this layer's card
    const tilesDone = b + 0.75 + (code ? 2 * 0.16 + 0.1 + 8 * 0.09 : 4 * 0.16);
    const draw = seg(t, b + 0.95, b + 1.55);
    const fill = seg(t, b + 1.35 + (code ? 0.3 : 0), tilesDone + 0.75);
    const card = {
      pos: [E[0] + ly.card.x * inS + shake[0], E[1] + ly.card.y * inS + shake[1], E[2]],
      s: ly.card.s * inS,
      alpha: alpha * (1 - seg(col, 0, 0.4)),
      ui: { draw, fill },
    };

    // Sockets and the tiles or tokens that dock into them
    let tileIdx = 0;
    let tokenIdx = 0;
    const slots = ly.slots.map((s, k) => {
      const isToken = s.kind === "token";
      const order = isToken ? tokenIdx++ : tileIdx++;
      const start = isToken ? b + 0.75 + 2 * 0.16 + 0.1 + order * 0.09 : b + 0.75 + order * 0.16;
      const dock = [E[0] + s.x * inS, E[1] + s.y * inS, E[2]];
      const pay = [S[0] + ly.payoff[k].x, S[1] + ly.payoff[k].y, S[2]];
      const p = seg(t, start, start + 0.55);
      // Tiles start in front of the camera, a little larger, then snap home
      const from = add(dock, [s.x * 0.25, 0.5, 3.2]);
      const flying = v3lerp(from, dock, snap(p));
      const tilePos = v3lerp(flying, pay, col);
      const docked = t >= start;
      return {
        kind: s.kind,
        socket: {
          pos: v3lerp(dock, pay, col),
          alpha: alpha * (1 - seg(col, 0, 0.5)),
        },
        tile: {
          pos: tilePos,
          s: lerp(1.3, 1, easeOut(p)),
          alpha: docked ? seg(p, 0, 0.3) * lerp(alpha, 1, col) : 0,
          flash: 0.55 * bump(seg(t, start + 0.4, start + 0.85)),
        },
      };
    });

    // Problem chips: pile up, tremble, then switch off as this layer is fixed
    const chips = LAYERS[i].chips.map((_, c) => {
      const arrive = CHIP_ARRIVE[`${i}-${c}`];
      const pin = snap(seg(t, arrive, arrive + 0.25));
      const off = crtOff(seg(t, b + 1.3 + c * 0.2, b + 1.6 + c * 0.2));
      const [u, v] = CHIP_SPOTS[c];
      const sh = jitter(i * 3 + c + 7, 0.07);
      return {
        pos: [
          card.pos[0] + u * CARD.w * card.s + sh[0],
          card.pos[1] + v * CARD.h * card.s + sh[1],
          E[2] + 0.05,
        ],
        sx: pin * off.sx,
        sy: pin * off.sy,
        alpha: off.gone ? 0 : seg(t, arrive, arrive + 0.1) * alpha,
      };
    });

    // Strip label, shown only once the stack has closed up
    const label = {
      pos: [S[0] + STRIP_LABEL_X, S[1] + STRIP_Y[i], S[2]],
      alpha: seg(col, 0.55, 1),
    };

    return { frame, card, slots, chips, label };
  });

  // Payoff counter: counts up to its value, then holds
  const counter = {
    pos: [S[0], S[1] + PLATE_Y, S[2]],
    alpha: seg(t, 19.9, 20.3),
    value: Math.round(COUNTER.value * easeOut(seg(t, 20.0, 20.9))),
  };

  // Fold-away: the whole stack switches off like an old CRT
  const crt = crtOff(seg(t, 21.9, 22.6));

  return {
    t,
    beat: beatAt(tRaw),
    cam,
    grey,
    layers,
    counter,
    crt: { ...crt, pivot: S },
  };
};
