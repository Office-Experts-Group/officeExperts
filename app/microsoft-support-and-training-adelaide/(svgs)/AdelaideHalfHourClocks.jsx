// app/microsoft-support-and-training-adelaide/(svgs)/AdelaideHalfHourClocks.jsx
// Two clock faces: Adelaide at 8:30 beside the eastern states at 9:00.
// SA runs 30 minutes behind NSW, VIC and the ACT all year (ACST +9:30 vs
// AEST +10, and ACDT +10:30 vs AEDT +11 during daylight saving).
// Face strokes use currentColor (set by the parent's className); the Adelaide
// hands use $accent-on-dark (#6fc3e8) because the diagram sits on a dark tile.
import React from "react";

// Point on a circle, measured clockwise from 12 o'clock
const point = (cx, cy, r, deg) => {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(rad), cy - r * Math.cos(rad)];
};

// Hand angles: hours move 30° per hour (plus drift for minutes), minutes 6°
const handAngles = (h, m) => [(h % 12) * 30 + m * 0.5, m * 6];

const clocks = [
  { cx: 80, time: [8, 30], label: "ADELAIDE", sub: "8:30 am", hand: "#6fc3e8" },
  {
    cx: 260,
    time: [9, 0],
    label: "SYD · MELB · CBR",
    sub: "9:00 am",
    hand: "#ffffff",
  },
];

const CY = 90;
const R = 58;

const AdelaideHalfHourClocks = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 340 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-labelledby="adelaide-clocks-title"
  >
    <title id="adelaide-clocks-title">
      When it is 9:00 am in Sydney, Melbourne and Canberra, it is 8:30 am in
      Adelaide, all year round.
    </title>

    {clocks.map(({ cx, time, label, sub, hand }) => {
      const [hourDeg, minDeg] = handAngles(...time);
      const [hx, hy] = point(cx, CY, R * 0.55, hourDeg);
      const [mx, my] = point(cx, CY, R * 0.8, minDeg);

      return (
        <g key={label}>
          {/* Face */}
          <circle cx={cx} cy={CY} r={R} stroke="currentColor" strokeWidth="2" />

          {/* Twelve hour ticks, longer at 12, 3, 6 and 9 */}
          {Array.from({ length: 12 }, (_, i) => {
            const long = i % 3 === 0;
            const [x1, y1] = point(cx, CY, R - (long ? 11 : 6), i * 30);
            const [x2, y2] = point(cx, CY, R - 2, i * 30);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth={long ? 2.4 : 1.4}
                strokeLinecap="round"
              />
            );
          })}

          {/* Hands */}
          <line
            x1={cx}
            y1={CY}
            x2={hx}
            y2={hy}
            stroke={hand}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={cx}
            y1={CY}
            x2={mx}
            y2={my}
            stroke={hand}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={CY} r="4.5" fill={hand} />

          {/* Labels */}
          <text
            x={cx}
            y="174"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            letterSpacing="1.4"
            fill={hand}
          >
            {label}
          </text>
          <text
            x={cx}
            y="193"
            textAnchor="middle"
            fontSize="13"
            fill="#ffffff"
            fillOpacity="0.65"
          >
            {sub}
          </text>
        </g>
      );
    })}

    {/* Offset marker between the two faces */}
    <path
      d="M190 90h-40M156 84l-6 6 6 6"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x="170"
      y="76"
      textAnchor="middle"
      fontSize="12"
      fontWeight="700"
      fill="#6fc3e8"
    >
      −30 min
    </text>
  </svg>
);

export default AdelaideHalfHourClocks;
