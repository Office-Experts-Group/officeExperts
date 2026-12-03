// app/microsoft-support-and-training-sydney/(svgs)/SydneyDeskHub.jsx
// Decorative background for the intro: one hub (the fix) with signal rings
// reaching desks spread around it, for "one problem, hundreds of desks".
// Colour comes from currentColor, set by the parent stylesheet.
import React from "react";

const cx = 880;
const cy = 350;

// Each ring has a radius and a number of desks sitting on it
const rings = [
  { r: 110, n: 6 },
  { r: 190, n: 9 },
  { r: 270, n: 12 },
  { r: 350, n: 15 },
];

const round = (n) => Number(n.toFixed(1));

// Desk positions spread evenly round each ring, offset so rings don't line up
const desks = rings.flatMap(({ r, n }) =>
  Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2 + r / 100;
    return {
      key: `${r}-${i}`,
      x: round(cx + r * Math.cos(angle) - 12),
      y: round(cy + r * Math.sin(angle) - 8),
    };
  }),
);

const SydneyDeskHub = () => (
  <svg
    viewBox="0 0 1200 700"
    preserveAspectRatio="xMaxYMid slice"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    focusable="false"
  >
    {rings.map(({ r }) => (
      <circle key={r} cx={cx} cy={cy} r={r} />
    ))}

    <circle cx={cx} cy={cy} r="30" />
    <circle cx={cx} cy={cy} r="12" fill="currentColor" />

    {desks.map(({ key, x, y }) => (
      <rect
        key={key}
        x={x}
        y={y}
        width="24"
        height="16"
        rx="3"
        fill="currentColor"
        fillOpacity="0.5"
      />
    ))}
  </svg>
);

export default SydneyDeskHub;
