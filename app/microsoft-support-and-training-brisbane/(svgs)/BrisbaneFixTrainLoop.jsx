// app/microsoft-support-and-training-brisbane/(svgs)/BrisbaneFixTrainLoop.jsx
// Four-stage loop: report → fix → explain → train, with "stays fixed" at the
// centre. Meaningful diagram, so it carries role="img" and a <title>.
// Ring and nodes use currentColor (set to $accent in the Fixes stylesheet);
// neutral greys are $line (#e3e8ec) and $text-primary (#0d1b2a).
import React from "react";

// Node positions around the ring (top, right, bottom, left)
const stages = [
  { label: "Report", x: 140, y: 30 },
  { label: "Fix", x: 250, y: 140 },
  { label: "Explain", x: 140, y: 250 },
  { label: "Train", x: 30, y: 140 },
];

const BrisbaneFixTrainLoop = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 280 280"
    fill="none"
    role="img"
    aria-labelledby="brisbaneFixTrainLoopTitle"
  >
    <title id="brisbaneFixTrainLoopTitle">
      Support loop: report the problem, fix it, explain the cause, train the
      people who use it, so it stays fixed
    </title>

    {/* Base ring */}
    <circle cx="140" cy="140" r="110" stroke="#e3e8ec" strokeWidth="10" />

    {/* Progress arc: three quarters of the ring, report through to train */}
    <circle
      cx="140"
      cy="140"
      r="110"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      strokeDasharray="518 691"
      transform="rotate(-90 140 140)"
    />

    {/* Direction arrow on the ring just past the "Fix" node, pointing clockwise */}
    <path
      d="M234 176l6 10 10-6"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Stage nodes and labels */}
    {stages.map((stage) => (
      <g key={stage.label}>
        <circle
          cx={stage.x}
          cy={stage.y}
          r="22"
          fill="#ffffff"
          stroke="currentColor"
          strokeWidth="3"
        />
        <text
          x={stage.x}
          y={stage.y + 4}
          textAnchor="middle"
          fill="#0d1b2a"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="var(--font-aptos)"
        >
          {stage.label}
        </text>
      </g>
    ))}

    {/* Centre: tick plus "stays fixed" */}
    <circle cx="140" cy="128" r="20" fill="currentColor" fillOpacity="0.1" />
    <path
      d="M131 128l6 6 12-12"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x="140"
      y="168"
      textAnchor="middle"
      fill="#0d1b2a"
      fontSize="13"
      fontWeight="700"
    >
      Stays fixed
    </text>
  </svg>
);

export default BrisbaneFixTrainLoop;
