// app/services/online-solutions/(heroScene)/onlineSolutionsTimeline.js
// Story, timing, layout and camera for the online solutions hero. Plain
// functions of time with no three.js or DOM, so pausing, seeking and looping
// come free. A website is built from its blueprint, becomes a portal, takes a
// payment, opens up to show the code behind it, then lands on a phone.

export const LOOP = 28;

// jump: where a step button seeks to. still: the reduced-motion frame
export const BEATS = [
  { label: "Website", start: 0, end: 6, jump: 0.4, still: 4.5 },
  { label: "Portal", start: 6, end: 11.5, jump: 6.2, still: 10 },
  { label: "Payments", start: 11.5, end: 17, jump: 11.7, still: 15.8 },
  { label: "Code", start: 17, end: 22.5, jump: 17.2, still: 21 },
  { label: "Anywhere", start: 22.5, end: LOOP, jump: 22.7, still: 25.5 },
];

export const beatAt = (t) => Math.max(0, BEATS.findIndex((b) => t < b.end));

const clamp01 = (v) => Math.min(1, Math.max(0, v));
// 0 to 1 between two times, eased at both ends
const ease = (t, from, to) => {
  const x = clamp01((t - from) / (to - from));
  return x * x * (3 - 2 * x);
};
// Fades in at `a`, holds, and is gone again by `b`
const during = (t, a, b, fade = 0.6) => ease(t, a, a + fade) * (1 - ease(t, b - fade, b));
const lerp = (a, b, p) => a + (b - a) * p;

// Camera shots: the direction looked from, the point looked at and the box
// (world units) that has to fit inside the stage
const SHOTS = {
  front: { yaw: -0.2, pitch: 0.1, x: 0, y: 0, z: 0, w: 7.3, h: 5 },
  portal: { yaw: 0.14, pitch: 0.06, x: 0, y: 0, z: 0, w: 7, h: 4.8 },
  pay: { yaw: -0.1, pitch: 0.04, x: 0.7, y: -0.2, z: 0.6, w: 7.2, h: 5 },
  stack: { yaw: -0.26, pitch: 0.12, x: 0, y: 0.2, z: 0.2, w: 8.6, h: 6 },
  devices: { yaw: 0.1, pitch: 0.07, x: 0.45, y: -0.15, z: 0.4, w: 7.8, h: 5 },
};
// [time the move starts, time it arrives, shot]
const MOVES = [
  [5.6, 7.4, "portal"],
  [11.2, 12.8, "pay"],
  [16.6, 18.6, "stack"],
  [22.2, 24, "devices"],
  [26.4, LOOP, "front"],
];

const cameraAt = (t) => {
  const shot = { ...SHOTS.front };
  MOVES.forEach(([from, to, name]) => {
    const p = ease(t, from, to);
    if (p <= 0) return;
    Object.keys(shot).forEach((key) => (shot[key] = lerp(shot[key], SHOTS[name][key], p)));
  });
  return shot;
};

export const storyAt = (t) => {
  // Surfaces drain back to the blueprint at the end, ready for the next loop
  const drain = ease(t, 26.6, 27.8);
  const explode = ease(t, 17, 18.8) * (1 - ease(t, 22.2, 23.6));
  return {
    camera: cameraAt(t),
    lines: 0.45 + 0.55 * ease(t, 0, 1.6) * (1 - ease(t, 27.4, LOOP)),
    build: ease(t, 1.2, 4) * (1 - drain),
    portal: ease(t, 6.3, 8) * (1 - drain),
    explode,
    pay: during(t, 11.6, 17.4),
    paid: ease(t, 14.2, 15),
    press: during(t, 13.6, 14.4, 0.25),
    // Data running from the payment into the systems behind it
    flow: during(t, 14.4, 22, 0.4),
    chips: [0, 1, 2].map((i) => during(t, 14.8 + i * 0.45, 22.2)),
    phone: during(t, 23, 27.2, 0.8),
    drift: Math.sin((t / LOOP) * Math.PI * 2),
  };
};
