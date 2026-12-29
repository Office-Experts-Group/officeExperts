// app/services/copilot/(heroScene)/copilotTimeline.js
// Story, timing and layout for the Copilot hero. Pure functions of time with no
// three.js or DOM, so pausing, seeking and looping need no extra state.
//
// Each beat is one request: it is typed, a cloud of particles condenses into
// the answer, the answer holds long enough to read, then breaks up again.

const SLOT = 6.4; // seconds per beat

// What gets asked in each app, in caption order
export const REQUESTS = [
  { app: "Word", prompt: "Draft a proposal for Harbour Cafe" },
  { app: "Excel", prompt: "How did sales track this quarter?" },
  { app: "Outlook", prompt: "Catch me up on this email thread" },
  { app: "Teams", prompt: "What did we decide in the meeting?" },
  { app: "Power Platform", prompt: "Build a flow for new enquiries" },
];

export const BEATS = REQUESTS.map(({ app }, i) => ({
  label: app === "Power Platform" ? "Power" : app,
  start: i * SLOT,
  end: (i + 1) * SLOT,
  jump: i * SLOT + 0.2, // step button: replay from the request
  still: i * SLOT + 4, // reduced motion: the finished answer
}));

export const LOOP = BEATS.length * SLOT;

// Opens on a finished answer, which is also a good first still
export const OPENING = 2.9;

// World units (1 unit = 100 design px). FRAME is what the camera must fit
export const FOV = 28;
export const FRAME = { w: 7.7, h: 7.5 };
export const TABS = { y: 3.2, h: 0.56, gap: 0.12 };
export const CARD = { w: 6, h: 4.3, y: 0.35 };
export const PROMPT = { w: 6.8, h: 0.92, y: -2.85 };

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => x * x * (3 - 2 * x);
// 0 before `from`, 1 after `to`
const seg = (t, from, to) => smooth(clamp01((t - from) / (to - from)));

export const beatAt = (time) => Math.floor((((time % LOOP) + LOOP) % LOOP) / SLOT);

// The whole state of the scene at one moment
export const storyAt = (time) => {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const beat = beatAt(t);
  const u = t - beat * SLOT;
  const leaving = seg(u, 5.6, 6.3);
  return {
    t,
    beat,
    typed: clamp01((u - 0.15) / 1.1), // share of the request typed so far
    sent: clamp01((u - 1.25) / 0.45), // ripple on the send button
    gather: u < 5.6 ? clamp01((u - 1.35) / 1.25) : 1 - clamp01((u - 5.75) / 0.6),
    content: seg(u, 2.35, 2.8) * (1 - leaving), // the crisp answer
    panel: seg(u, 1.7, 2.6) * (1 - seg(u, 5.8, 6.3)), // card behind it
  };
};
