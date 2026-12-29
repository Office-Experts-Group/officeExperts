// app/services/dashboards/(heroScene)/dashboardsTimeline.js
// Story, timing and layout for the dashboards hero.
//
// Plain module: no three.js and no DOM. The client component imports BEATS for
// its step labels without pulling in the 3D chunk, and the scene asks for the
// state of everything at time t, so pausing, seeking, looping and
// reduced-motion stills all fall out of that.
//
// Story: every block is a piece of data. It starts in one of four source
// stacks, flies in to build a dashboard (columns, ring and trend), refreshes,
// flags a problem in Queensland, answers a question about it, then flies home,
// which is the first frame again.

export const LOOP = 30;

// jump is where a step button seeks to, still is the reduced-motion frame
export const BEATS = [
  { label: "Connect", start: 0, end: 6, jump: 0, still: 5 },
  { label: "Build", start: 6, end: 13, jump: 6, still: 12.6 },
  { label: "Watch", start: 13, end: 19, jump: 13, still: 18 },
  { label: "Ask", start: 19, end: 25, jump: 19, still: 23.5 },
  { label: "Yours", start: 25, end: LOOP, jump: 25, still: 26.2 },
];

export const CUBE = 0.3; // block edge, world units
const PITCH = 0.33; // block plus the gap beside it

export const SOURCES = [
  { name: "Xero & MYOB", x: -3.9, tone: "soft" },
  { name: "SQL Server", x: -1.3, tone: "white" },
  { name: "Excel files", x: 1.3, tone: "accent" },
  { name: "Microsoft 365", x: 3.9, tone: "muted" },
];
export const SOURCE_Z = 3.7;

// Columns by state: height in blocks when first built, and after the refresh
export const COLUMNS = [
  { name: "NSW", built: 9, fresh: 10 },
  { name: "VIC", built: 8, fresh: 9 },
  { name: "QLD", built: 7, fresh: 3 },
  { name: "WA", built: 5, fresh: 6 },
  { name: "SA", built: 4, fresh: 4 },
  { name: "TAS", built: 3, fresh: 3 },
];
export const PROBLEM = 2; // the column that drops
export const columnX = (i) => -4 + i * 1.6;
export const COLUMN_Z = -2.6;
export const RING = { x: -2.6, z: 0.85, r: 1.2, segments: 22 };
export const TREND = { x: 0.6, z: 0.85, heights: [2, 2, 3, 3, 2, 4, 4, 5, 4, 5, 6, 7] };

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (v) => v * v * (3 - 2 * v);
const ease = (t, a, b) => smooth(clamp01((t - a) / (b - a)));
// Fades in over a..b and out over c..d
const span = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
const bump = (t, a, length) => Math.sin(clamp01((t - a) / length) * Math.PI);

export const beatAt = (t) => Math.max(0, BEATS.findIndex((b) => t < b.end));

// ── Blocks ──────────────────────────────────────────────────────────────────
// Every block knows where it sits on the dashboard. Column blocks above the
// built height are "extra": they only appear when the data refreshes.
const makeBlocks = () => {
  const blocks = [];
  COLUMNS.forEach((column, c) => {
    for (let level = 0; level < Math.max(column.built, column.fresh); level++) {
      for (let q = 0; q < 4; q++) {
        blocks.push({
          kind: "column",
          column: c,
          level,
          extra: level >= column.built,
          tone: "soft",
          at: [
            columnX(c) + ((q % 2) - 0.5) * PITCH,
            level * PITCH,
            COLUMN_Z + (Math.floor(q / 2) - 0.5) * PITCH,
          ],
        });
      }
    }
  });
  for (let s = 0; s < RING.segments; s++) {
    const angle = (s / RING.segments) * Math.PI * 2 - Math.PI / 2;
    const tone = s < 10 ? "soft" : s < 16 ? "accent" : "white";
    for (let level = 0; level < 2; level++) {
      blocks.push({
        kind: "ring",
        level,
        tone,
        angle,
        at: [RING.x + Math.cos(angle) * RING.r, level * PITCH, RING.z + Math.sin(angle) * RING.r],
      });
    }
  }
  TREND.heights.forEach((height, i) => {
    for (let level = 0; level < height; level++) {
      blocks.push({
        kind: "trend",
        level,
        tone: level === height - 1 ? "white" : "accent",
        at: [TREND.x + i * PITCH, level * PITCH, TREND.z],
      });
    }
  });

  // Deal the built blocks out to the four source stacks, 4 × 4 to a layer
  let order = 0;
  blocks.forEach((block) => {
    if (block.extra) return;
    const source = order % SOURCES.length;
    const slot = Math.floor(order / SOURCES.length);
    block.order = order++;
    block.source = source;
    block.home = [
      SOURCES[source].x + ((slot % 4) - 1.5) * PITCH,
      Math.floor(slot / 16) * PITCH,
      SOURCE_Z + ((Math.floor(slot / 4) % 4) - 1.5) * PITCH,
    ];
  });
  return { blocks, built: order };
};

export const { blocks: BLOCKS, built: BUILT } = makeBlocks();

const BUILD_AT = 6.2;
const BUILD_SPREAD = 4.6; // seconds between the first and last block leaving
const HOME_AT = 27.2;
const HOME_SPREAD = 1.2;
const FLIGHT = 1.5;

// 0 = in its source stack, 1 = on the dashboard
const placed = (block, t) => {
  const share = block.order / BUILT;
  const out = ease(t, BUILD_AT + share * BUILD_SPREAD, BUILD_AT + share * BUILD_SPREAD + FLIGHT);
  const back = ease(t, HOME_AT + share * HOME_SPREAD, HOME_AT + share * HOME_SPREAD + FLIGHT);
  return out * (1 - back);
};

// Position, size (0 to 1) and travel of one block at time t
export const blockAt = (block, t) => {
  // When the refresh wave reaches this part of the dashboard
  const wave = 13.6 + (block.at[0] + 4.5) * 0.17;
  const hop = 0.35 * bump(t, wave, 0.7) + 0.25 * bump(t, 25.3 + (block.at[0] + 4.5) * 0.12, 0.7);

  if (block.extra) {
    // Drops in from above with the refresh, leaves before the trip home
    const size = span(t, wave + 0.2, wave + 0.9, 26.4, 27);
    const [x, y, z] = block.at;
    return { x, y: y + (1 - size) * 1.2, z, size, p: 1 };
  }

  const p = placed(block, t);
  const [hx, hy, hz] = block.home;
  const [x, y, z] = block.at;
  let size = 1;
  // Blocks above the new height shrink away, then return before flying home
  if (block.kind === "column" && block.level >= COLUMNS[block.column].fresh) {
    size = 1 - span(t, wave + 0.2, wave + 1.1, 26.4, 27);
  }
  return {
    x: lerp(hx, x, p),
    y: lerp(hy, y, p) + Math.sin(p * Math.PI) * 2.2 + hop * p,
    z: lerp(hz, z, p),
    size,
    p,
  };
};

// Everything that isn't a single block
export const storyAt = (t) => ({
  // Source names arrive one at a time, and are on screen at the loop point
  sources: SOURCES.map((_, i) => 1 - span(t, 29.2, 29.6, 29.6 + i * 0.001, 30) * (i > 0)),
  intro: span(t, 0.2, 0.8, 5.8, 6.6), // the "scattered" message
  board: span(t, 8.6, 9.6, 27, 27.8), // labels on the dashboard
  kpis: [0, 1, 2].map((i) => span(t, 10.2 + i * 0.5, 10.8 + i * 0.5, 27, 27.6)),
  fresh: t >= 14.6 && t < 26.7,
  problem: span(t, 15.4, 16.2, 26.2, 26.9), // red column and alert
  alert: span(t, 16, 16.5, 19, 19.4),
  focus: span(t, 19.2, 20.2, 24.4, 25.2), // camera leans towards Queensland
  question: span(t, 19.5, 20, 24.6, 25),
  answer: span(t, 21.2, 21.7, 24.6, 25),
  platforms: span(t, 25.4, 26, 28.2, 28.8),
});
