// app/services/microsoft-office-365/(heroScene)/microsoft365Timeline.js
// Story, timing, layout and camera for the Microsoft 365 hero. A plain module
// with no three.js and no DOM, so the client component can import BEATS for its
// step buttons without loading the 3D. Everything is a pure function of time,
// so pausing, seeking, looping and reduced-motion stills come free.
//
// Story: Microsoft 365 as an iceberg. Word, Excel and Outlook sit in the
// daylight. A light sinks through the ice and the camera follows it under the
// water. At each depth, fracture lines of light run out to two more tools and
// switch them on, then the camera pulls back to show the whole berg lit.

// ── Loop ────────────────────────────────────────────────────────────────────
export const LOOP = 34; // real seconds
export const FOV = 26;

// ── Content ─────────────────────────────────────────────────────────────────
// x and y are the centre of each 3D glyph, in world units, with the waterline
// at y = 0. `on` is when its light arrives (null = always lit). `sub` is the
// second line of the label, shown only when the camera is close.
export const ITEMS = [
  { key: "word", name: "Word", x: -1.02, y: 0.7, on: null },
  { key: "excel", name: "Excel", x: 0.02, y: 1.12, on: null },
  { key: "outlook", name: "Outlook", x: 1.04, y: 0.7, on: null },
  { key: "automate", name: "Power Automate", sub: "Approvals that run themselves", x: -1.18, y: -1.15, on: 7.4 },
  { key: "apps", name: "Power Apps", sub: "Paper forms, now on a phone", x: 1.18, y: -1.15, on: 8.1 },
  { key: "sharepoint", name: "SharePoint", sub: "One home for every file", x: -1.14, y: -2.62, on: 14 },
  { key: "powerbi", name: "Power BI", sub: "Reports you can trust", x: 1.14, y: -2.62, on: 14.7 },
  { key: "copilot", name: "Copilot", sub: "AI inside your apps", x: -0.92, y: -4.09, on: 20.6 },
  { key: "azure", name: "Azure", sub: "Databases and custom apps", x: 0.92, y: -4.09, on: 21.3 },
];

// `jump` is where a step button lands, `still` is the reduced-motion frame
export const BEATS = [
  { label: "Every day", start: 0, end: 5.8, jump: 0, still: 2 },
  { label: "Automate", start: 5.8, end: 12.4, jump: 6.6, still: 10.5 },
  { label: "Share", start: 12.4, end: 19, jump: 13.2, still: 17 },
  { label: "Extend", start: 19, end: 25.6, jump: 19.8, still: 23.6 },
  { label: "Everything", start: 25.6, end: LOOP, jump: 27.4, still: 30 },
];

const wrap = (t) => ((t % LOOP) + LOOP) % LOOP;

export const beatAt = (time) => {
  const t = wrap(time);
  for (let i = BEATS.length - 1; i > 0; i--) if (t >= BEATS[i].start) return i;
  return 0;
};

// ── Easing helpers ──────────────────────────────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * (3 - 2 * k);
// Long, gentle ease for the camera and the sinking light
export const glide = (k) => k * k * k * (k * (k * 6 - 15) + 10);
export const hash = (n) => {
  const s = Math.sin(n * 91.3458 + 17.23) * 47453.5453;
  return s - Math.floor(s);
};

// ── The sinking light ───────────────────────────────────────────────────────
// [time, depth]: it rests at each row while the fractures run out to the tools
const LIGHT_KEYS = [
  [4.4, 0.35],
  [6.9, -1.05],
  [11.4, -1.05],
  [13.5, -2.52],
  [18, -2.52],
  [20.1, -3.99],
];

const keyed = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) return lerp(v0, v1, glide((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
};

// When the light first passes a depth. Used to time each piece of the fracture.
export const reachedAt = (y) => {
  let t = LIGHT_KEYS[0][0];
  while (t < LIGHT_KEYS[LIGHT_KEYS.length - 1][0] && keyed(LIGHT_KEYS, t) > y) t += 0.02;
  return t;
};

// ── Ending: the lights go out from the deepest tool up, back to frame one ───
const EBB = [31.4, 33.8];
const DEEPEST = -5;
// How much light is left at a height, 1 to 0. The shaders repeat this sum.
export const ebbAt = (t, y) =>
  1 - smooth(clamp01(seg(t, EBB[0], EBB[1]) * 1.5 - ((y - DEEPEST) / -DEEPEST) * 0.5));

// ── Camera ──────────────────────────────────────────────────────────────────
// Each shot is a box to frame (centre height, width, height) and an angle.
// Two keys with the same shot are a hold with a slow push in.
const SHOTS = {
  wide: { y: -1.62, w: 6.1, h: 8.5, yaw: -9, pitch: 1 },
  automate: { y: -1.28, w: 5.9, h: 2.6, yaw: 11, pitch: 5 },
  share: { y: -2.75, w: 5.9, h: 2.6, yaw: -11, pitch: 3 },
  extend: { y: -4.22, w: 5.9, h: 2.6, yaw: 10, pitch: -3 },
};
const CAMERA_KEYS = [
  [0, "wide"],
  [4.6, "wide"],
  [7.4, "automate"],
  [11.6, "automate"],
  [14, "share"],
  [18.2, "share"],
  [20.6, "extend"],
  [24.8, "extend"],
  [27.8, "wide"],
  [LOOP, "wide"],
];
const MAX_PX_PER_UNIT = 150; // stops text ballooning on tall stages
const DEG = Math.PI / 180;

// Distance that fits the shot's box into the stage (vertical FOV, stage aspect)
const fitShot = (shot, { aspect, height }) => {
  const tv = Math.tan((FOV * DEG) / 2);
  const closest = height / (2 * tv * MAX_PX_PER_UNIT);
  return Math.max(shot.h / 2 / tv, shot.w / 2 / (tv * aspect), closest);
};

const poseOf = (id, stage) => ({ ...SHOTS[id], dist: fitShot(SHOTS[id], stage) });

const cameraAt = (t, stage) => {
  let i = 0;
  while (i < CAMERA_KEYS.length - 2 && t >= CAMERA_KEYS[i + 1][0]) i++;
  const [t0, from] = CAMERA_KEYS[i];
  const [t1, to] = CAMERA_KEYS[i + 1];
  const a = poseOf(from, stage);
  const b = poseOf(to, stage);
  const k = glide(seg(t, t0, t1));
  const mix = (name) => lerp(a[name], b[name], k);
  // A slow sway that completes whole cycles, so the loop has no seam
  const yaw = (mix("yaw") + 3 * Math.sin((t / LOOP) * Math.PI * 4)) * DEG;
  const pitch = mix("pitch") * DEG;
  const dist = mix("dist");
  const y = mix("y");
  return {
    pos: [
      Math.sin(yaw) * Math.cos(pitch) * dist,
      y + Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist,
    ],
    target: [0, y, 0],
    // 0 in the wide shot, 1 close up: fades the second line of the labels
    near: (from === "wide" ? 0 : 1 - k) + (to === "wide" ? 0 : k),
  };
};

// ── Full state at time t ────────────────────────────────────────────────────
export const storyAt = (time, stage) => {
  const t = wrap(time);
  const cam = cameraAt(t, stage);
  const items = ITEMS.map((item) => {
    if (item.on === null) return { lit: 1, work: 1, label: 1, near: 0 };
    const left = ebbAt(t, item.y);
    return {
      lit: smooth(seg(t, item.on, item.on + 0.9)) * left,
      // Drives each glyph's own small movement (bars growing, a page rising)
      work: glide(seg(t, item.on + 0.2, item.on + 1.9)) * left,
      label: smooth(seg(t, item.on + 0.15, item.on + 0.8)) * left,
      // Second line of the label: only for the row the camera is visiting
      near: seg(cam.near, 0.6, 0.9) * (1 - smooth(seg(Math.abs(cam.target[1] - item.y), 0.4, 0.9))),
    };
  });
  return {
    t,
    cam,
    items,
    light: {
      y: keyed(LIGHT_KEYS, t),
      alpha: smooth(seg(t, 4.2, 5)) * (1 - smooth(seg(t, 24.6, 26.4))),
    },
    ebb: seg(t, EBB[0], EBB[1]),
    // Pulses run through the whole network once everything is on
    flow: smooth(seg(t, 26.4, 28)) * (1 - seg(t, EBB[0], EBB[0] + 0.8)),
  };
};
