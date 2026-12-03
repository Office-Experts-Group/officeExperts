// app/microsoft-support-and-training-adelaide/(svgs)/AdelaideVintageRing.jsx
// Twelve-month ring for South Australian wine regions: vintage and crush
// (roughly February to April) [verify] versus the quieter months that suit
// training (roughly May to September).
// Neutral months use currentColor (set by the parent's className). Vintage
// uses $accent-on-dark (#6fc3e8) and training months $accent (#046999).
import React from "react";

const CX = 130;
const CY = 130;
const OUTER = 100;
const INNER = 70;

// Point on a circle, measured clockwise from 12 o'clock
const point = (r, deg) => {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)];
};

// One ring segment from a0 to a1 degrees (segments are 30°, so never a large arc)
const segment = (a0, a1) => {
  const [ox0, oy0] = point(OUTER, a0);
  const [ox1, oy1] = point(OUTER, a1);
  const [ix1, iy1] = point(INNER, a1);
  const [ix0, iy0] = point(INNER, a0);
  return `M${ox0} ${oy0}A${OUTER} ${OUTER} 0 0 1 ${ox1} ${oy1}L${ix1} ${iy1}A${INNER} ${INNER} 0 0 0 ${ix0} ${iy0}Z`;
};

// Month initials with their season: "vintage", "train" or "other"
const months = [
  ["J", "other"],
  ["F", "vintage"],
  ["M", "vintage"],
  ["A", "vintage"],
  ["M", "train"],
  ["J", "train"],
  ["J", "train"],
  ["A", "train"],
  ["S", "train"],
  ["O", "other"],
  ["N", "other"],
  ["D", "other"],
];

const fills = {
  vintage: { fill: "#6fc3e8" },
  train: { fill: "#046999" },
  other: { fill: "currentColor", fillOpacity: 0.18 },
};

const AdelaideVintageRing = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 260 285"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-labelledby="adelaide-vintage-title"
  >
    <title id="adelaide-vintage-title">
      Year ring for South Australian wine regions: vintage and crush from about
      February to April, with May to September the better months for training.
    </title>

    {months.map(([initial, season], i) => {
      const start = i * 30 + 1.5;
      const end = (i + 1) * 30 - 1.5;
      const [lx, ly] = point(OUTER + 15, i * 30 + 15);
      return (
        <g key={i}>
          <path d={segment(start, end)} {...fills[season]} />
          <text
            x={lx}
            y={ly + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#ffffff"
            fillOpacity="0.65"
          >
            {initial}
          </text>
        </g>
      );
    })}

    {/* Centre label */}
    <text
      x={CX}
      y={CY - 6}
      textAnchor="middle"
      fontSize="10"
      fontWeight="700"
      letterSpacing="1.6"
      fill="#6fc3e8"
    >
      VINTAGE
    </text>
    <text
      x={CX}
      y={CY + 16}
      textAnchor="middle"
      fontSize="18"
      fontWeight="700"
      fill="#ffffff"
    >
      Feb–Apr
    </text>

    {/* Legend */}
    <rect x="34" y="262" width="12" height="12" rx="3" fill="#6fc3e8" />
    <text x="52" y="272" fontSize="11" fill="#ffffff" fillOpacity="0.75">
      Vintage and crush
    </text>
    <rect x="150" y="262" width="12" height="12" rx="3" fill="#046999" />
    <text x="168" y="272" fontSize="11" fill="#ffffff" fillOpacity="0.75">
      Training window
    </text>
  </svg>
);

export default AdelaideVintageRing;
