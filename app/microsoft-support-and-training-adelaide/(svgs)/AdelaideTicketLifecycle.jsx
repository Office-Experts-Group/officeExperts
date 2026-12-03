// app/microsoft-support-and-training-adelaide/(svgs)/AdelaideTicketLifecycle.jsx
// Support lifecycle diagram: report → diagnose → fix → explain.
// Meaningful diagram, so it carries role="img" and a <title>.
// Connector colour comes from the parent's className via currentColor;
// nodes use $accent (#046999), labels $text-primary / $text-secondary.
import React from "react";

// One node per stage; `icon` is drawn centred on (0, 0) inside the node
const stages = [
  {
    x: 110,
    label: "Report",
    caption: "You describe the fault",
    icon: (
      <path
        d="M-13-12h26a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H-1l-8 7v-7h-4a4 4 0 0 1-4-4V-8a4 4 0 0 1 4-4z"
        strokeLinejoin="round"
      />
    ),
  },
  {
    x: 330,
    label: "Diagnose",
    caption: "We find the real cause",
    icon: (
      <>
        <circle cx="-3" cy="-3" r="9" />
        <path d="M4 4l9 9" strokeLinecap="round" />
      </>
    ),
  },
  {
    x: 550,
    label: "Fix",
    caption: "We repair and test it",
    icon: (
      <>
        <path d="M-11 11L3-3" strokeLinecap="round" />
        <circle cx="7" cy="-7" r="7" />
        <path d="M7-14v5" strokeLinecap="round" />
      </>
    ),
  },
  {
    x: 770,
    label: "Explain",
    caption: "You learn what changed",
    icon: (
      <>
        <rect x="-10" y="-14" width="20" height="28" rx="3" />
        <path d="M-5-5h10M-5 1h10M-5 7h6" strokeLinecap="round" />
      </>
    ),
  },
];

const AdelaideTicketLifecycle = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 880 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-labelledby="adelaide-lifecycle-title"
  >
    <title id="adelaide-lifecycle-title">
      Support lifecycle: you report the fault, we diagnose the cause, fix and
      test it, then explain what changed.
    </title>

    {/* Connector with a chevron between each pair of stages */}
    <path d="M150 52H730" stroke="currentColor" strokeWidth="3" />
    {[220, 440, 660].map((x) => (
      <path
        key={x}
        d={`M${x - 6} 44l8 8-8 8`}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}

    {stages.map((stage) => (
      <g key={stage.label}>
        <circle cx={stage.x} cy="52" r="36" fill="#046999" />
        <g
          transform={`translate(${stage.x} 52)`}
          stroke="#ffffff"
          strokeWidth="2.6"
        >
          {stage.icon}
        </g>
        <text
          x={stage.x}
          y="114"
          textAnchor="middle"
          fontSize="19"
          fontWeight="700"
          fill="#0d1b2a"
        >
          {stage.label}
        </text>
        <text
          x={stage.x}
          y="138"
          textAnchor="middle"
          fontSize="14"
          fontFamily="var(--font-aptos)"
          fill="#4a5568"
        >
          {stage.caption}
        </text>
      </g>
    ))}
  </svg>
);

export default AdelaideTicketLifecycle;
