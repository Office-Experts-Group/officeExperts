// app/services/microsoft-power-platform/ai-with-power-platform/(heroScene)/aiPowerPlatformTimeline.js
// Story, layout and camera for the AI with Power Platform hero.
// A plain module with no three.js and no DOM: the whole scene is a pure
// function of time, so autoplay, seeking, tab clicks and reduced-motion
// stills all use the same path.
//
// The scene: a small island under a glass dome, which is the client's own
// Microsoft 365 tenant. A Copilot Studio agent glows at the centre with
// their systems around it. The visitor picks a question (or the hero cycles
// through them) and the agent reaches only into what it's allowed to use,
// then the answer rises above it. Nothing is broken and nothing gets fixed:
// it's a working day inside the tenant.

// ── Timing ──────────────────────────────────────────────────────────────────
export const PROMPT_LEN = 9; // seconds per question
export const LOOP = PROMPT_LEN * 3; // three questions, then it repeats
export const FOV = 30;

// Within each question (local seconds)
const ASK = [0.2, 1.4]; // the question travels to the agent
const THINK = [1.2, 2.3]; // the agent pulses
const ANSWER = [5.0, 8.3]; // the answer card is up
export const STILL_AT = 7.2; // reduced-motion still for each question

// ── Questions ───────────────────────────────────────────────────────────────
// Tab labels and the short answer drawn on the canvas card. The full
// question and explanation are server-rendered in AiPowerPlatformHero.jsx.
export const PROMPTS = [
  {
    tab: "Find a policy",
    glyph: "doc",
    head: "4 weeks’ annual leave",
    source: "Leave policy v4 · HR library",
  },
  {
    tab: "Process an invoice",
    glyph: "flow",
    head: "$18,742.50 to Dan",
    source: "Saved to Dataverse · approval sent",
  },
  {
    tab: "Ask a report",
    glyph: "chart",
    head: "312 refunds · $41,860",
    source: "Sales dataset · Power BI",
  },
];

// ── Island layout (world units, y up) ───────────────────────────────────────
export const ISLAND = { r: 3.0, depth: 0.36, dome: 3.45 };
export const CORE = { y: 1.0, r: 0.42 };

// Stations around the agent: azimuth in degrees (0 faces the default
// camera, positive turns right), radius, beam target height and label
const polar = (az, r) => {
  const a = (az * Math.PI) / 180;
  return [r * Math.sin(a), 0, r * Math.cos(a)];
};
export const STATIONS = {
  sharepoint: { pos: polar(-55, 2.05), top: 0.82, label: "SharePoint" },
  payroll: { pos: polar(-118, 2.1), top: 0.62, label: "Payroll" },
  asker: { pos: polar(-166, 2.3), top: 0.62, label: "You" },
  approver: { pos: polar(166, 2.3), top: 0.62, label: "Approver" },
  automate: { pos: polar(118, 2.05), top: 0.36, label: "Power Automate" },
  dataverse: { pos: polar(55, 2.05), top: 0.78, label: "Dataverse" },
  bi: { pos: polar(0, 2.2), top: 1.05, label: "Power BI" },
};
export const STATION_KEYS = Object.keys(STATIONS);

// Beams the agent sends for each question: station, start (local s), and
// where it stops (1 = reaches the station; less = stopped by permissions)
const BEAMS = [
  [
    { to: "sharepoint", s: 2.2, reach: 1 },
    { to: "payroll", s: 2.6, reach: 0.78 },
  ],
  [
    { to: "automate", s: 2.4, reach: 1 },
    { to: "dataverse", s: 3.3, reach: 1 },
    { to: "approver", s: 4.1, reach: 1 },
  ],
  [{ to: "bi", s: 2.2, reach: 1 }],
];

// Idle and peak heights for the Power BI bars (Victoria is bar 2)
export const BI_IDLE = [0.34, 0.5, 0.42, 0.58, 0.38];
const BI_PEAK = [0.46, 0.66, 1.0, 0.7, 0.52];
export const BI_HIGHLIGHT = 2;

// Camera: azimuth and elevation (degrees) while each question plays
const CAM = [
  { az: -30, el: 24 },
  { az: 42, el: 24 },
  { az: -6, el: 31 },
];

// ── Easing helpers ──────────────────────────────────────────────────────────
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
export const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
export const bump = (x) => Math.sin(Math.PI * clamp01(x));
// One small overshoot, then settle
export const snap = (x) => {
  const k = clamp01(x);
  const c1 = 1.5;
  return 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};
const TAU = Math.PI * 2;

export const promptAt = (t) =>
  Math.floor((((t % LOOP) + LOOP) % LOOP) / PROMPT_LEN);

// ── Paths ───────────────────────────────────────────────────────────────────
// A beam arcs from the agent up and over to a station's target point
export const beamCurve = (key) => {
  const st = STATIONS[key];
  const a = [0, CORE.y + 0.15, 0];
  const b = [st.pos[0], st.top, st.pos[2]];
  const c = [b[0] * 0.5, Math.max(a[1], b[1]) + 0.85, b[2] * 0.5];
  return { a, c, b };
};
// Quadratic Bézier point
export const bezier = ({ a, c, b }, u) => {
  const k = 1 - u;
  return [0, 1, 2].map((i) => k * k * a[i] + 2 * k * u * c[i] + u * u * b[i]);
};

// The invoice arrives from outside the dome, passes through it and drops
// onto the Power Automate loop
const INVOICE_PATH = {
  a: [5.6, 3.1, 3.6],
  c: [3.0, 3.6, 1.2],
  b: [STATIONS.automate.pos[0], 0.62, STATIONS.automate.pos[2]],
};
// Where it crosses the dome (for the ripple), found once by stepping along
const DOME_HIT = (() => {
  for (let u = 0; u <= 1; u += 0.005) {
    const p = bezier(INVOICE_PATH, u);
    if (Math.hypot(p[0], p[1], p[2]) <= ISLAND.dome) return { u, p };
  }
  return { u: 0.5, p: bezier(INVOICE_PATH, 0.5) };
})();

// ── Camera ──────────────────────────────────────────────────────────────────
// The camera never cuts: it drifts round the island and eases towards the
// side the current question uses. Distance fits the dome in the stage.
// nudge: [azimuth, elevation] in degrees from the pointer (parallax)
// zoom < 1 moves in closer (small stages crop the dome's sides a little)
export const cameraAt = (t, aspect, nudge = [0, 0], zoom = 0.9) => {
  const time = ((t % LOOP) + LOOP) % LOOP;
  const i = promptAt(time);
  const u = time - i * PROMPT_LEN;
  const next = (i + 1) % 3;
  // Turn towards the next question's side over the last second
  const k = easeInOut(seg(u, PROMPT_LEN - 1.1, PROMPT_LEN + 0.0001));
  const az =
    lerp(CAM[i].az, CAM[next].az, k) +
    4 * Math.sin((TAU * time) / LOOP) +
    nudge[0];
  const el = lerp(CAM[i].el, CAM[next].el, k) + nudge[1];

  // Fit a sphere round the dome into the narrower field of view
  const R = ISLAND.dome + 0.25;
  const vh = (FOV * Math.PI) / 360;
  const hh = Math.atan(Math.tan(vh) * aspect);
  const d = (R / Math.sin(Math.min(vh, hh))) * zoom;

  const target = [0, 1.05, 0];
  const azr = (az * Math.PI) / 180;
  const elr = (el * Math.PI) / 180;
  return {
    target,
    pos: [
      target[0] + d * Math.sin(azr) * Math.cos(elr),
      target[1] + d * Math.sin(elr),
      target[2] + d * Math.cos(azr) * Math.cos(elr),
    ],
  };
};

// ── Full state at time t ────────────────────────────────────────────────────
export const sceneAt = (time) => {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = promptAt(t);
  const u = t - i * PROMPT_LEN;
  const out = 1 - smooth(seg(u, 8.1, 8.8)); // everything settles before the next question

  // Island bob and the agent's idle motion (periods divide the loop, so it's seamless)
  const bob = 0.05 * Math.sin((TAU * t) / (LOOP / 4));
  const think = bump(seg(u, THINK[0], THINK[1]));
  const core = {
    pulse: think,
    glow:
      0.35 +
      0.65 * Math.max(think, bump(seg(u, ANSWER[0] - 0.4, ANSWER[0] + 0.8))),
    spin:
      ((TAU * t) / LOOP) * 6 + 2.5 * TAU * smooth(seg(u, THINK[0], ANSWER[0])),
  };

  // Beams: draw on, carry data back to the agent, fade out
  const beams = {};
  STATION_KEYS.forEach((k) => (beams[k] = { p: 0, a: 0, flow: 0, blocked: 0 }));
  BEAMS[i].forEach(({ to, s, reach }) => {
    const draw = easeOut(seg(u, s, s + 0.9)) * reach;
    beams[to] = {
      p: draw,
      a: smooth(seg(u, s, s + 0.15)) * out,
      flow: reach < 1 ? 0 : seg(u, s + 0.9, s + 2.6),
      blocked: reach < 1 ? bump(seg(u, s + 0.75, s + 1.6)) : 0,
    };
  });

  // Question mote from the asker (questions 1 and 3)
  let mote = { p: [0, 0, 0], a: 0 };
  if (i !== 1) {
    const mu = easeInOut(seg(u, ASK[0], ASK[1]));
    const st = STATIONS.asker;
    const curve = {
      a: [st.pos[0], st.top + 0.2, st.pos[2]],
      c: [st.pos[0] * 0.45, 2.2, st.pos[2] * 0.45],
      b: [0, CORE.y, 0],
    };
    mote = {
      p: bezier(curve, mu),
      a: bump(seg(u, ASK[0] - 0.1, ASK[1] + 0.1)),
    };
  }

  // Invoice (question 2): flies in through the dome, lands, then is read
  let invoice = { p: INVOICE_PATH.a, a: 0, s: 1, spin: 0 };
  let ripple = { p: DOME_HIT.p, k: 0 };
  if (i === 1) {
    const iu = easeInOut(seg(u, 0.1, 2.1));
    invoice = {
      p: bezier(INVOICE_PATH, iu),
      a: smooth(seg(u, 0.1, 0.4)) * (1 - smooth(seg(u, 3.6, 4.1))),
      s: lerp(1, 0.55, smooth(seg(u, 2.1, 4.1))),
      spin: lerp(-0.6, 0, iu),
    };
    // The moment it crosses the dome, the dome ripples
    const tHit = 0.1 + 2.0 * DOME_HIT.u; // close enough for an eased path
    ripple = { p: DOME_HIT.p, k: seg(u, tHit - 0.15, tHit + 1.1) };
  }

  // Station responses
  const stations = {
    sharepoint: {
      lift: i === 0 ? snap(seg(u, 3.0, 3.6)) * out : 0,
      glow: i === 0 ? smooth(seg(u, 2.9, 3.3)) * out : 0,
    },
    payroll: { flash: beams.payroll.blocked },
    dataverse: {
      drop: i === 1 ? seg(u, 4.0, 4.6) : 1, // new row drops into the stack
      keep: i === 1 && u >= 4.0 ? out : 0, // the new row stays until the question ends
      glow: i === 1 ? smooth(seg(u, 4.2, 4.6)) * out : 0,
    },
    bi: {
      heights: BI_IDLE.map((h, b) =>
        lerp(
          h,
          BI_PEAK[b],
          i === 2 ? snap(seg(u, 3.0 + b * 0.12, 3.7 + b * 0.12)) * out : 0,
        ),
      ),
      glow: i === 2 ? smooth(seg(u, 3.5, 3.9)) * out : 0,
    },
    automate: {
      // Idle lap plus two extra laps while the invoice runs (whole turns, so seamless)
      angle:
        ((TAU * t) / LOOP) * 3 +
        (i === 1 ? 2 * TAU * easeInOut(seg(u, 2.2, 4.4)) : 0),
      glow: i === 1 ? bump(seg(u, 2.0, 5.0)) : 0,
    },
    asker: { glow: i !== 1 ? bump(seg(u, 0, 1.4)) : 0 },
    approver: {
      tick: i === 1 ? snap(seg(u, 4.9, 5.4)) * out : 0,
      glow: i === 1 ? smooth(seg(u, 4.8, 5.2)) * out : 0,
    },
  };

  // Labels: stations in play come forward, the rest stay quiet
  const active = new Set(BEAMS[i].map((b) => b.to));
  if (i !== 1) active.add("asker");
  const inPlay = smooth(seg(u, 0.2, 0.8)) * out;
  const labels = {};
  STATION_KEYS.forEach(
    (k) => (labels[k] = active.has(k) ? lerp(0.55, 1, inPlay) : 0.55),
  );

  // Answer card
  const ca =
    smooth(seg(u, ANSWER[0], ANSWER[0] + 0.5)) *
    (1 - smooth(seg(u, ANSWER[1], ANSWER[1] + 0.5)));
  const card = {
    i,
    a: ca,
    y: 2.35 + 0.18 * (1 - easeOut(seg(u, ANSWER[0], ANSWER[0] + 0.7))),
  };

  // The agent's own label steps aside while the answer card is up
  labels.core = 1 - card.a * 0.9;

  return {
    t,
    prompt: i,
    local: u,
    bob,
    core,
    beams,
    mote,
    invoice,
    ripple,
    stations,
    labels,
    card,
  };
};
