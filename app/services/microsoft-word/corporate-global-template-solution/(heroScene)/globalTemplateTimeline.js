// app/services/microsoft-word/corporate-global-template-solution/(heroScene)/globalTemplateTimeline.js
// Story, timing, layout and camera for the Corporate Global Template hero.
// Plain module: no three.js and no DOM, so the client component can import
// BEATS for the step labels without pulling in the scene. Everything here is
// a pure function of time, which gives pause, seek, loop and reduced-motion
// stills for free. Edit this file to change the story.
//
// Story: one Ridge Group report page arrives full of pasted mess. The camera
// opens on the full view of the page, and the red problem labels are added one
// at a time, top to bottom, while it drifts in slowly. Translucent
// tracing slips from the Global Common template slide over each region in
// turn (headings, pasted text, table) and the page aligns to them underneath.
// The payoff fans the sibling entity reports up behind it in their own colour
// themes, all built on the same global base.

// ── Loop and camera ─────────────────────────────────────────────────────────
// Every time in this file is in "story seconds" (one loop = STORY_LOOP).
// PACE stretches the whole story in real time: 1 = original speed, 1.5 =
// half as slow again. Raise it to give viewers longer to read each beat.
export const PACE = 1.5;
// 1.2 s longer than before: the opening holds the full view until every label
// has been on screen for 3 real seconds or more
const STORY_LOOP = 21.2;
export const LOOP = STORY_LOOP * PACE; // real seconds (31.8)
export const FOV = 26; // long-lens feel, shared by every hero

// ── Sizes (world units, 100 design px = 1 unit) ─────────────────────────────
export const PAGE = { w: 3, h: 4 }; // the report page, 300 × 400 dp
export const TILE = { w: 1.5, h: 0.6 }; // deliverable tiles, 150 × 60 dp
export const CHIP_H = 0.36; // problem chips, 36 dp tall (width from the text)
export const SLIP_PAD = 0.1; // tracing slips overhang the page by this much
export const SLIP_TAB = 0.26; // label tab strip above each slip's paper

// Page regions in dp from the top of the page. Contiguous, so every pixel of
// the page belongs to exactly one region. Shared by textures and the shader.
export const REGIONS = [
  { key: "head", top: 0, bottom: 134 },
  { key: "body", top: 134, bottom: 256 },
  { key: "table", top: 256, bottom: 400 },
];

// World y of a region's centre, top and bottom (page centred on the origin)
const regionY = (r, edge = "mid") => {
  const { top, bottom } = REGIONS[r];
  const dp = edge === "top" ? top : edge === "bottom" ? bottom : (top + bottom) / 2;
  return PAGE.h / 2 - dp / 100;
};

// ── Content for the canvas ──────────────────────────────────────────────────
// Deliverable tiles. `region` is the fix beat that brings them in (3 = payoff),
// `glyph` names a stroke icon in the textures file.
export const TILES = [
  { name: "Global template", glyph: "layers", region: 0 },
  { name: "Colour themes", glyph: "palette", region: 0 },
  { name: "Paste control", glyph: "paste", region: 1 },
  { name: "Locked fonts", glyph: "lock", region: 1 },
  { name: "Table styles", glyph: "table", region: 2 },
  { name: "Entity masters", glyph: "pages", region: 3 },
];

// Problem chips in arrival order: top to bottom down the page (head, pasted
// text, table), so they read in the same order the fixes happen.
// Positions: wide and tall arrangements.
export const CHIPS = [
  { label: "Which logo?", region: 0, wide: [1.0, 2.25], tall: [1.2, 2.06] },
  { label: "Off-brand colour", region: 0, wide: [2.15, 1.55], tall: [1.4, 1.62] },
  { label: "Old styles", region: 0, wide: [2.1, 0.95], tall: [1.5, 0.98] },
  { label: "Foreign font", region: 1, wide: [-2.05, 0.35], tall: [-1.5, 0.42] },
  { label: "Pasted formatting", region: 1, wide: [-2.2, -0.2], tall: [1.35, -0.12] },
  { label: "Font size 13.5", region: 1, wide: [-2.0, -0.75], tall: [-1.45, -0.6] },
  { label: "Table unstyled", region: 2, wide: [2.15, -1.05], tall: [1.4, -1.12] },
  { label: "Mixed alignment", region: 2, wide: [1.0, -2.25], tall: [-1.25, -2.2] },
];

// Labels are added one at a time once the page has landed (0.6 story s). The
// last arrives at 3.41 and the camera leaves the full view at 5.5, so even it
// is readable for 3 real seconds.
const CHIP_START = 0.75;
const CHIP_GAP = 0.38;

// Sibling entity reports that fan up behind the page in the payoff, each in
// its own colour theme (the names of palette entries in the textures file)
export const SIBLINGS = [
  { name: "Ridge Build", theme: "accentOnDark" },
  { name: "Ridge Health", theme: "ink" },
  { name: "Ridge Care", theme: "success" },
];

// ── Beats ───────────────────────────────────────────────────────────────────
// Written in story seconds, exported in real seconds (scaled by PACE) because
// the scene's clock, step buttons and progress tracks run in real time.
// `jump` is just after the camera arrives; `still` is the reduced-motion frame.
export const BEATS = [
  { label: "Mess", start: 0, end: 5.5, jump: 0, still: 4.8 },
  { label: "Headings", start: 5.5, end: 9.0, jump: 6.3, still: 8.7 },
  { label: "Pasting", start: 9.0, end: 12.5, jump: 9.8, still: 12.2 },
  { label: "Tables", start: 12.5, end: 16.0, jump: 13.3, still: 15.9 },
  { label: "Entities", start: 16.0, end: STORY_LOOP, jump: 17.1, still: 19.0 },
].map((b) => ({
  ...b,
  start: b.start * PACE,
  end: b.end * PACE,
  jump: b.jump * PACE,
  still: b.still * PACE,
}));

// Index of the beat playing at real time t
export const beatAt = (t) => {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  const i = BEATS.findIndex((b) => tt >= b.start && tt < b.end);
  return i < 0 ? BEATS.length - 1 : i;
};

// Fix windows (story seconds). `arrive` is when the camera lands on the
// region; the slip slides in from `dir` (+1 from the left, -1 from the right),
// always from the side away from that beat's tiles so they never cross.
const FIXES = [
  { region: 0, arrive: 6.3, dir: -1 },
  { region: 1, arrive: 9.8, dir: 1 },
  { region: 2, arrive: 13.3, dir: -1 },
];
const HOLD = 2.7; // camera holds every close-up this long (> 2 s real)
const FREEZE = 5.0; // time stops, colour drains, tremble stops
const PAYOFF = 16.0; // camera starts its pull back to the wide shot
const FOLD = 19.9; // CRT-off of everything

// Slip choreography inside each fix, relative to `arrive`
const SLIP_IN = 0.75; // slide starts
const SLIP_ALIGN = 1.85; // registration marks meet: region is fixed
const SLIP_GONE = 2.6; // slip has lifted away

// ── Easing helpers (same in every hero) ─────────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, p) => a + (b - a) * p;
export const smooth = (p) => p * p * (3 - 2 * p);
export const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const bump = (p) => Math.sin(Math.PI * clamp01(p));
// One small overshoot, then settle (ease-out-back)
export const snap = (p) => {
  const q = clamp01(p) - 1;
  const s = 1.4;
  return 1 + (s + 1) * q * q * q + s * q * q;
};
// CRT-off: squash to a line, then to a point, with a brief flash
export const crtOff = (p) => {
  if (p <= 0) return { sx: 1, sy: 1, flash: 0 };
  if (p >= 1) return { sx: 0, sy: 0, flash: 0 };
  const a = seg(p, 0, 0.45);
  const b = seg(p, 0.45, 0.9);
  return {
    sx: lerp(1, 0.004, b * b),
    sy: lerp(1, 0.012, a * a) * (b >= 1 ? 0 : 1),
    flash: bump(seg(p, 0.35, 1)),
  };
};
// Deterministic 0..1 noise for the stepped tremble
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const lerp3 = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const deg = (d) => (d * Math.PI) / 180;

// ── Layout ──────────────────────────────────────────────────────────────────
// n blends from 0 (wide: tiles in columns beside the page) to 1 (tall: tiles
// in rows above and below it, popping out just above each region in its fix).
// The scene works n out from the stage's width and aspect.
export const tallness = (stageW, aspect) =>
  Math.max(smooth(seg(stageW, 560, 530)), smooth(seg(aspect, 1.0, 0.9)));

// Wide rest slots: left column for the head and table tiles, right column for
// the pasting and payoff tiles, each beside the region it fixes
const COL_X = PAGE.w / 2 + 0.22 + TILE.w / 2;
const WIDE_REST = [
  [-COL_X, regionY(0) + 0.33],
  [-COL_X, regionY(0) - 0.33],
  [COL_X, regionY(1) + 0.33],
  [COL_X, regionY(1) - 0.33],
  [-COL_X, regionY(2)],
  [COL_X, regionY(2)],
];
// Tall rows: first three tiles above the page, last three below
const ROW_X = [-(TILE.w + 0.12), 0, TILE.w + 0.12];
const ROW_GAP = 0.15;

// Payoff stack: siblings rise behind the page so their coloured headers peek
// out above it, each one step further back (an exploded view)
const STACK_DY = 0.42;
const STACK_DZ = -0.3;
const TALL_PAYOFF_SCALE = 0.45; // the page shrinks on narrow stages

export const layout = (n) => {
  // Shot boxes framed from a direction: { c, w, h, yaw, pitch }
  const box = (wide, tall) => ({
    c: lerp3(wide.c, tall.c, n),
    w: lerp(wide.w, tall.w, n),
    h: lerp(wide.h, tall.h, n),
    yaw: deg(lerp(wide.yaw, tall.yaw, n)),
    pitch: deg(lerp(wide.pitch, tall.pitch, n)),
  });

  // Tall pop-out positions: just above the region being fixed, clear of the
  // slip's label tab
  const popY = (r) => regionY(r, "top") + SLIP_TAB + 0.06 + TILE.h / 2;

  // Payoff wide-shot height in tall mode follows the shrunken page and rows
  const s = TALL_PAYOFF_SCALE;
  const tallTop = PAGE.h / 2 * s + STACK_DY * 3 * s + ROW_GAP + TILE.h;
  const tallBottom = -(PAGE.h / 2 * s + ROW_GAP + TILE.h);

  return {
    n,
    chips: CHIPS.map((c) => [lerp(c.wide[0], c.tall[0], n), lerp(c.wide[1], c.tall[1], n)]),
    tileRest: WIDE_REST.map((w) => w.slice()), // tall rest is worked out live (it follows the page scale)
    popY: [popY(0), popY(1), popY(2)],
    payoffScale: lerp(1, s, n),
    shots: {
      // Opening full view: the page shot a touch wider and from the other
      // side, so the camera drifts slowly into it while the labels arrive
      open: box(
        { c: [0, 0.02, 0], w: 6.7, h: 5.4, yaw: -4, pitch: 4 },
        { c: [0, 0.0, 0], w: 5.05, h: 4.85, yaw: -3, pitch: 4 },
      ),
      // The whole broken page and its chips (with room for the hold's push-in)
      page: box(
        { c: [0, 0.02, 0], w: 6.45, h: 5.2, yaw: 8, pitch: 3 },
        { c: [0, 0.0, 0], w: 4.85, h: 4.65, yaw: 6, pitch: 3 },
      ),
      // Headings: region and its two tiles on the left, seen from above left
      head: box(
        { c: [-0.86, regionY(0) + 0.05, 0], w: 4.8, h: 1.75, yaw: -10, pitch: 7 },
        { c: [0, (regionY(0, "bottom") + popY(0) + TILE.h / 2) / 2, 0], w: 3.25, h: 2.0, yaw: -6, pitch: 6 },
      ),
      // Pasted text: region and its two tiles on the right
      body: box(
        { c: [0.86, regionY(1), 0], w: 4.8, h: 1.75, yaw: 10, pitch: 0 },
        { c: [0, (regionY(1, "bottom") + popY(1) + TILE.h / 2) / 2, 0], w: 3.25, h: 1.95, yaw: 7, pitch: 0 },
      ),
      // Table: region and its tile on the left, seen from slightly below
      table: box(
        { c: [-0.86, regionY(2) - 0.05, 0], w: 4.8, h: 1.85, yaw: -8, pitch: -6 },
        { c: [0, (regionY(2, "bottom") + popY(2) + TILE.h / 2) / 2, 0], w: 3.25, h: 2.0, yaw: -6, pitch: -5 },
      ),
      // Payoff: everything readable in one shot
      wide: box(
        { c: [0, 0.62, 0], w: 6.55, h: 5.45, yaw: 5, pitch: -3 },
        { c: [0, (tallTop + tallBottom) / 2, 0], w: 4.85, h: tallTop - tallBottom, yaw: 4, pitch: -3 },
      ),
    },
  };
};

// ── Camera ──────────────────────────────────────────────────────────────────
// [time, shot, mode]. Two keys with the same shot are a hold (slow push-in);
// different shots are a travel (eased, pulling back a little in the middle),
// except "drift": a slow creep across the opening with no pull-back.
// The last key matches the first, so the loop is seamless.
const CAM_KEYS = [
  [0, "open"],
  [FREEZE, "page", "drift"],
  [5.5, "page"],
  [6.3, "head"],
  [9.0, "head"],
  [9.8, "body"],
  [12.5, "body"],
  [13.3, "table"],
  [16.0, "table"],
  [17.2, "wide"],
  [20.1, "wide"],
  [STORY_LOOP, "open"], // arrives exactly on the first frame
];
const PUSH = 0.035; // hold push-in
const TRAVEL_PULL = 0.16; // extra distance at the middle of a travel

// Distance that fits a w × h box into the stage (vertical FOV, stage aspect)
export const fitShot = (shot, aspect, margin = 1.08) => {
  const tv = Math.tan((FOV * Math.PI) / 360);
  return Math.max((shot.h * margin) / 2 / tv, (shot.w * margin) / 2 / (tv * aspect));
};

const mixShot = (a, b, p) => ({
  c: lerp3(a.c, b.c, p),
  w: lerp(a.w, b.w, p),
  h: lerp(a.h, b.h, p),
  yaw: lerp(a.yaw, b.yaw, p),
  pitch: lerp(a.pitch, b.pitch, p),
});

// Disorder tilt: full during the mess, straightens from the freeze, and
// creeps back during the empty last second so the loop starts tilted again
const tiltAt = (t) =>
  1 - smooth(seg(t, FREEZE, FIXES[0].arrive)) + smooth(seg(t, FOLD + 0.4, STORY_LOOP));

const cameraAt = (t, L, aspect) => {
  let k = 0;
  while (k < CAM_KEYS.length - 2 && t >= CAM_KEYS[k + 1][0]) k++;
  const [t0, s0] = CAM_KEYS[k];
  const [t1, s1, mode] = CAM_KEYS[k + 1];
  const p = seg(t, t0, t1);
  let shot;
  let factor;
  if (s0 === s1) {
    shot = L.shots[s0];
    factor = 1 - PUSH * smooth(p);
  } else if (mode === "drift") {
    // Gentle glide at full distance, so the hold after it starts where it ends
    shot = mixShot(L.shots[s0], L.shots[s1], smooth(p));
    factor = 1;
  } else {
    const e = easeInOut(p);
    shot = mixShot(L.shots[s0], L.shots[s1], e);
    // Starts where the previous hold's push-in ended, pulls back mid-travel
    factor = lerp(1 - PUSH, 1, e) * (1 + TRAVEL_PULL * bump(p));
  }
  const dist = fitShot(shot, aspect) * factor;
  const cp = Math.cos(shot.pitch);
  const dir = [Math.sin(shot.yaw) * cp, Math.sin(shot.pitch), Math.cos(shot.yaw) * cp];
  const pos = [shot.c[0] + dir[0] * dist, shot.c[1] + dir[1] * dist, shot.c[2] + dir[2] * dist];

  // Roll the up vector about the view direction for the disorder tilt
  const roll = deg(-3.5) * tiltAt(t);
  const f = [-dir[0], -dir[1], -dir[2]];
  let r = [f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0]; // f × (0,1,0)
  const rl = Math.hypot(r[0], r[1], r[2]) || 1;
  r = r.map((v) => v / rl);
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; // r × f
  const up = u.map((v, i) => v * Math.cos(roll) + r[i] * Math.sin(roll));
  return { pos, target: shot.c.slice(), up };
};

// ── Focus ───────────────────────────────────────────────────────────────────
// Weight of each fix beat (1 while the camera is on it) and of "everything"
// (the mess and the payoff). Things not in focus fade back.
const focusWeights = (t) => {
  const fix = FIXES.map(({ arrive }) =>
    smooth(seg(t, arrive - 0.6, arrive)) * (1 - smooth(seg(t, arrive + HOLD, arrive + HOLD + 0.6))),
  );
  const all = Math.max(1 - smooth(seg(t, FREEZE + 0.6, FREEZE + 1.2)), smooth(seg(t, PAYOFF, PAYOFF + 0.6)));
  return { fix, all };
};

// ── Story ───────────────────────────────────────────────────────────────────
// Full state at real time tRaw for layout L and stage aspect.
export const storyAt = (tRaw, L, aspect) => {
  // Real seconds in, story seconds out
  const t = (((tRaw % LOOP) + LOOP) % LOOP) / PACE;
  const { fix: wFix, all: wAll } = focusWeights(t);
  const frozen = t >= FREEZE;

  // Colour drains to grey while time stops, then returns as the fix begins
  const grey = smooth(seg(t, FREEZE, FREEZE + 0.25)) * (1 - smooth(seg(t, FREEZE + 0.6, FREEZE + 1.1)));

  // Everything folds away together at the end
  const fold = crtOff(seg(t, FOLD, FOLD + 0.8));

  // Page: snaps in at the start, shrinks on narrow stages in the payoff
  const payoffP = smooth(seg(t, PAYOFF + 0.1, PAYOFF + 1.0));
  const pageIn = snap(seg(t, 0.05, 0.6));
  const pageScale = lerp(1, L.payoffScale, payoffP);

  // Reveal edge per region: 0 = all broken, 1 = all fixed. It follows the
  // slip's leading edge across the page as the slip slides in.
  const slips = [];
  const edges = [0, 0, 0];
  const dirs = [0, 0, 0];
  FIXES.forEach(({ region, arrive, dir }) => {
    const slide = easeInOut(seg(t, arrive + SLIP_IN, arrive + SLIP_ALIGN));
    const fadeIn = smooth(seg(t, arrive + SLIP_IN, arrive + SLIP_IN + 0.35));
    const lift = smooth(seg(t, arrive + SLIP_ALIGN + 0.3, arrive + SLIP_GONE));
    // Slip centre offset along x: starts a full page width out, ends aligned
    const travel = PAGE.w + 0.25;
    const off = -dir * travel * (1 - slide);
    // Leading edge of the slip, as a fraction of the page width measured
    // from the side it enters (the shader flips it for dir = -1)
    edges[region] = clamp01((PAGE.w + SLIP_PAD - travel * (1 - slide)) / PAGE.w);
    dirs[region] = dir;
    slips.push({
      // The quad's centre sits half a tab strip above the region's centre
      pos: [off, regionY(region) + SLIP_TAB / 2, 0.5 * (1 - slide) + 0.05 + 0.3 * lift],
      rot: deg(-4 * dir) * (1 - slide),
      alpha: fadeIn * (1 - lift),
      flash: bump(seg(t, arrive + SLIP_ALIGN - 0.05, arrive + SLIP_ALIGN + 0.5)),
      // Rest of the page dims while its slip works; the slip's own region stays bright
    });
  });

  // Stepped tremble on the broken page regions until the freeze
  const step = Math.floor(t * 14);
  const jitter = REGIONS.map((_, r) => (frozen ? 0 : (hash(step + r * 7.3) - 0.5) * 0.008));

  // Region brightness on the page (focus)
  const dim = [0, 1, 2].map((r) => Math.max(0.42, wFix[r], wAll));

  // Tiles: fly in from in front of the camera, dock with one overshoot
  const tiles = TILES.map((tile, j) => {
    const sameBeat = TILES.filter((x) => x.region === tile.region);
    const k = sameBeat.indexOf(tile);
    const arrive = tile.region < 3 ? FIXES[tile.region].arrive : PAYOFF + 0.25;
    const flyT = arrive + 0.05 + 0.3 * k;
    const fly = seg(t, flyT, flyT + 0.65);
    const p = snap(fly);

    // Wide rest slot, or tall row slot that follows the page scale
    const wide = L.tileRest[j];
    const stackTop = STACK_DY * 3 * pageScale * smooth(seg(t, PAYOFF + 0.4, PAYOFF + 1.4));
    const rowY =
      j < 3
        ? (PAGE.h / 2) * pageScale + stackTop + ROW_GAP + TILE.h / 2
        : -((PAGE.h / 2) * pageScale + ROW_GAP + TILE.h / 2);
    const tallRest = [ROW_X[j % 3], rowY, 0.15];

    // Tall pop-out: just above the region during its fix, then off to its row
    let tall = tallRest;
    if (tile.region < 3) {
      const popX = sameBeat.length > 1 ? (k === 0 ? -0.81 : 0.81) : 0;
      const pop = [popX, L.popY[tile.region], 0.45];
      const away = smooth(seg(t, arrive + HOLD, arrive + HOLD + 0.7));
      tall = lerp3(pop, tallRest, away);
    }
    const target = lerp3([wide[0], wide[1], 0.15], tall, L.n);
    const start = [target[0], target[1] + 0.3, target[2] + 1.8];
    const focus = fly >= 1 ? Math.max(0.35, tile.region < 3 ? wFix[tile.region] : 0, wAll) : 1;
    return {
      pos: lerp3(start, target, p),
      scale: lerp(1.3, 1, clamp01(p)),
      alpha: smooth(seg(t, flyT, flyT + 0.2)) * focus,
      lift: bump(seg(t, flyT + 0.45, flyT + 0.95)), // brightens as it lands
    };
  });

  // Chips: added one at a time in the full view, tremble in steps (building
  // up to the freeze, so each sits still as it lands), pop off with a CRT-off
  // when their region is fixed
  const chaos = frozen ? 0 : smooth(seg(t, 0.6, FREEZE));
  const chips = CHIPS.map((chip, i) => {
    const born = CHIP_START + i * CHIP_GAP;
    const pin = snap(seg(t, born, born + 0.3));
    const k = CHIPS.filter((c) => c.region === chip.region).indexOf(chip);
    const fixAt = FIXES[chip.region].arrive + SLIP_ALIGN + 0.06 * k;
    const off = crtOff(seg(t, fixAt, fixAt + 0.35));
    const [x, y] = L.chips[i];
    const jx = (hash(step * 1.7 + i * 3.1) - 0.5) * 0.05 * chaos;
    const jy = (hash(step * 2.3 + i * 5.7) - 0.5) * 0.04 * chaos;
    return {
      pos: [x + jx, y + jy, 0.3 + i * 0.01],
      sx: pin * off.sx,
      sy: pin * off.sy,
      alpha: t < born ? 0 : Math.max(0.3, wFix[chip.region], wAll),
    };
  });

  // Payoff: sibling reports rise behind the page in their colour themes
  const siblings = SIBLINGS.map((_, k) => {
    const p = snap(seg(t, PAYOFF + 0.45 + 0.25 * k, PAYOFF + 1.25 + 0.25 * k));
    const lvl = k + 1;
    return {
      pos: [0, STACK_DY * lvl * pageScale * p, STACK_DZ * lvl],
      scale: pageScale,
      alpha: smooth(seg(t, PAYOFF + 0.45 + 0.25 * k, PAYOFF + 0.7 + 0.25 * k)),
    };
  });

  return {
    t,
    cam: cameraAt(t, L, aspect),
    grey,
    fold,
    page: { scale: pageIn * pageScale, edges, dirs, jitter, dim },
    slips,
    tiles,
    chips,
    siblings,
  };
};
