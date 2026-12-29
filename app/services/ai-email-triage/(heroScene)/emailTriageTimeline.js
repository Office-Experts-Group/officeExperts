// app/services/ai-email-triage/(heroScene)/emailTriageTimeline.js
// Story, timing, layout and camera for the AI email triage hero.
//
// Plain module: no three.js and no DOM. The client component imports BEATS from
// here for its step labels without pulling in the 3D chunk, and the scene asks
// storyAt(t) for the state of everything at time t, so pausing, seeking,
// looping and reduced-motion stills all fall out of that.
//
// Story: unsorted mail heaps up in a shared inbox. One email is lifted out and
// read, then the whole heap streams through a glass prism, which splits it into
// four coloured lanes (the signature effect). Each tray takes its action, and
// the next morning's mail starts arriving, which is the first frame again.

export const LOOP = 30;
export const FOV = 30;

// jump is where a step button seeks to, still is the reduced-motion frame
export const BEATS = [
  { label: "Arrives", start: 0, end: 6, jump: 0, still: 5.5 },
  { label: "Reads", start: 6, end: 12, jump: 6, still: 10.4 },
  { label: "Sorts", start: 12, end: 18, jump: 12, still: 16 },
  { label: "Acts", start: 18, end: 23.5, jump: 18, still: 23 },
  { label: "Yours", start: 23.5, end: LOOP, jump: 23.5, still: 26.5 },
];

// ── Layout (world units) ────────────────────────────────────────────────────
export const FRAME = { w: 11.2, h: 7.6 }; // what the camera always fits in
export const PILE = { x: -3.9, y: -0.9 };
export const INBOX_SIGN = { x: -3.9, y: 2.45 };
export const PRISM = { x: -0.55, y: 0, entry: [-1.2, -0.05], exit: [0.15, 0.05] };
export const TRAY = { x: 3.7, w: 3.9, h: 1.45 };
export const READ = { x: -2.6, y: 0.2, w: 4.6, h: 2.7 };
export const PLATE = { x: -0.35, w: 3.1, h: 0.5, ys: [-2.15, -2.75, -3.35] };

// Top to bottom. total is how many of the morning's emails end up in the tray
export const LANES = [
  { key: "urgent", name: "Urgent", action: "Alerted in Teams", total: 3, y: 2.55 },
  { key: "invoice", name: "Invoices", action: "Filed to Accounts", total: 12, y: 0.85 },
  { key: "enquiry", name: "Enquiries", action: "Added to your CRM", total: 9, y: -0.85 },
  { key: "later", name: "Low priority", action: "Summarised for later", total: 23, y: -2.55 },
];

export const PLATES = ["Copilot in Outlook", "Power Automate + AI Builder", "Custom AI agents"];
export const MORNING = LANES.reduce((sum, lane) => sum + lane.total, 0); // 47
const OVERNIGHT = 14; // already waiting on the first frame

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const smooth = (v) => v * v * (3 - 2 * v);
const ease = (t, a, b) => smooth(seg(t, a, b));
// Fades in over a..b and out over c..d
const window4 = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
export const hash = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const beatAt = (t) => {
  const i = BEATS.findIndex((b) => t % LOOP < b.end);
  return i < 0 ? 0 : i;
};

// ── Envelopes in flight ─────────────────────────────────────────────────────
export const FLYERS = 24;
const FLIGHT = 2.4; // seconds from the heap to a tray
const FIRST_LAUNCH = 12.4;
const SPACING = 0.38;
// Mixed up, so neighbouring envelopes peel off into different lanes
const ORDER = [3, 1, 2, 3, 0, 1, 3, 2, 3, 1, 3, 2, 1, 3, 0, 2, 3, 1, 3, 2, 3, 1, 2, 3];
const PER_LANE = LANES.map((_, i) => ORDER.filter((lane) => lane === i).length);

export const flyer = (i, t) => ({
  lane: ORDER[i],
  p: seg(t, FIRST_LAUNCH + i * SPACING, FIRST_LAUNCH + i * SPACING + FLIGHT),
});

// Share of a lane's envelopes that have landed
const landed = (lane, t) => {
  let n = 0;
  for (let i = 0; i < FLYERS; i++) if (ORDER[i] === lane && flyer(i, t).p >= 1) n++;
  return n / PER_LANE[lane];
};

// Emails still unread in the heap
const unreadAt = (t) => {
  if (t < 6) return Math.round(lerp(OVERNIGHT, MORNING, ease(t, 0.4, 4.6)));
  if (t < FIRST_LAUNCH) return t < 6.6 ? MORNING : MORNING - 1; // one lifted out to read
  if (t < 28) return Math.round((MORNING - 1) * (1 - seg(t, FIRST_LAUNCH, 21.6)));
  return Math.round(OVERNIGHT * ease(t, 28.2, LOOP));
};

// ── Whole state at time t ───────────────────────────────────────────────────
export const storyAt = (time) => {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const reset = 1 - ease(t, 27.6, 28.6); // trays empty for the new day
  const reading = window4(t, 6.3, 7.3, 11.2, 12);
  const unread = unreadAt(t);

  const lanes = LANES.map((lane, i) => {
    // The email read in beat 2 is the first to reach the urgent tray
    const first = i === 0 && t >= 12 ? 1 : 0;
    const count = first + Math.round((lane.total - (i === 0 ? 1 : 0)) * landed(i, t));
    return {
      count: t < 28.6 ? count : 0,
      shown: (count > 0 ? 1 : 0) * reset,
      action: ease(t, 18.2 + i * 0.7, 18.9 + i * 0.7) * reset,
      beam: ease(t, i === 0 ? 11.4 : 12.2, i === 0 ? 12.2 : 13.4) * (1 - ease(t, 23.6, 25)),
    };
  });

  return {
    t,
    unread,
    fill: unread / MORNING,
    lanes,
    reading,
    // Read card: lifts off the heap, is highlighted, tagged, then drops into the prism
    card: {
      rise: ease(t, 6.3, 7.3),
      highlight: ease(t, 8, 9.2),
      tag: ease(t, 9.4, 9.9),
      send: ease(t, 11.1, 12),
      alpha: t > 6.3 && t < 12 ? 1 : 0,
    },
    inBeam: ease(t, 11, 12) * (1 - ease(t, 21.6, 23)),
    flare: Math.max(window4(t, 11.6, 12.1, 12.3, 13.4), 0.6 * window4(t, 12.4, 13.4, 21, 23)),
    plates: PLATES.map((_, i) => window4(t, 23.8 + i * 0.6, 24.5 + i * 0.6, 27.8, 28.6)),
    done: window4(t, 22.4, 23.4, 27.8, 28.4),
  };
};

// ── Camera: a slow sway that leans in while the email is read ───────────────
export const cameraAt = (s, aspect) => {
  const turn = (s.t / LOOP) * Math.PI * 2;
  const tan = Math.tan((FOV * Math.PI) / 360);
  const fit = Math.max(FRAME.h / 2 / tan, FRAME.w / 2 / (tan * aspect));
  const dist = fit * lerp(1, 0.96, s.reading);
  const yaw = 0.085 * Math.sin(turn);
  const target = [-0.2 * s.reading, 0, 0];
  return {
    pos: [target[0] + Math.sin(yaw) * dist, 0.35 * Math.cos(turn), Math.cos(yaw) * dist],
    target,
  };
};
