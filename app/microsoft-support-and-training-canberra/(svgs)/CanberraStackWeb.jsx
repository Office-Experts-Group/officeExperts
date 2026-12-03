// app/microsoft-support-and-training-canberra/(svgs)/CanberraStackWeb.jsx
// Large diagram: a support icon (head wearing a headset with a microphone)
// at the centre, with an icon for each platform we support around it.
// The glyphs are original line drawings, not Microsoft product icons.
// Base colour is currentColor (set by the parent); the centre and node fills
// use $accent-on-dark, $dark-bg and $dark-surface from globals.scss as hex
// because a class in the parent's module can't reach inside this file.
import React from "react";

// Centre of the diagram
const cx = 280;
const cy = 260;

// 28×28 line glyphs, drawn in the node's stroke colour
const glyphs = {
  // A page with text lines: Word
  word: (
    <>
      <path d="M7 3h10l5 5v17H7z" />
      <path d="M17 3v5h5" />
      <path d="M11 13h7M11 17h7M11 21h4" />
    </>
  ),
  // A table grid: Excel
  excel: (
    <>
      <rect x="4" y="5" width="20" height="18" rx="2" />
      <path d="M4 11h20M4 17h20M12 5v18" />
    </>
  ),
  // A database cylinder: Access
  access: (
    <>
      <ellipse cx="14" cy="7" rx="9" ry="3" />
      <path d="M5 7v14c0 1.7 4 3 9 3s9-1.3 9-3V7" />
      <path d="M5 14c0 1.7 4 3 9 3s9-1.3 9-3" />
    </>
  ),
  // A slide on a stand: PowerPoint and Outlook
  slides: (
    <>
      <rect x="3" y="5" width="22" height="14" rx="2" />
      <path d="M14 19v5M9 24h10" />
      <path d="M8 15v-3M12 15v-5M16 15v-2" />
    </>
  ),
  // Three connected nodes: Power Platform
  flow: (
    <>
      <circle cx="6" cy="7" r="2.5" />
      <circle cx="22" cy="7" r="2.5" />
      <circle cx="14" cy="21" r="2.5" />
      <path d="M8.5 7h11M7.5 9l5 10M20.5 9l-5 10" />
    </>
  ),
  // Two people: SharePoint and Teams
  people: (
    <>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M3 23c0-4 3-7 7-7s7 3 7 7" />
      <circle cx="20" cy="11" r="2.5" />
      <path d="M20 17c3 0 5 2.5 5 6" />
    </>
  ),
  // A sparkle: Copilot and AI agents
  ai: (
    <>
      <path d="M13 4l2.4 6.6L22 13l-6.6 2.4L13 22l-2.4-6.6L4 13l6.6-2.4z" />
      <path d="M23 4v5M20.5 6.5h5" />
    </>
  ),
  // Code brackets: VBA and add-ins
  code: (
    <>
      <path d="M10 8l-6 6 6 6M18 8l6 6-6 6M15 5l-2 18" />
    </>
  ),
};

// Platforms placed around the centre (x, y are the node centres). Order is
// clockwise from the top: Excel, Word, Access, PowerPoint and Outlook,
// Power Platform, SharePoint and Teams, Copilot and AI, VBA and add-ins.
const nodes = [
  { id: "excel", x: 280, y: 70 },
  { id: "word", x: 421, y: 129 },
  { id: "access", x: 480, y: 260 },
  { id: "slides", x: 421, y: 391 },
  { id: "flow", x: 280, y: 450 },
  { id: "people", x: 139, y: 391 },
  { id: "ai", x: 80, y: 260 },
  { id: "code", x: 139, y: 129 },
];

const CanberraStackWeb = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 560 520"
    fill="none"
    role="img"
    aria-labelledby="stackWebTitle"
  >
    <title id="stackWebTitle">
      A support headset icon surrounded by icons for Excel, Word, Access,
      PowerPoint and Outlook, Power Platform, SharePoint and Teams, Copilot and
      AI agents, and VBA and add-ins
    </title>

    {/* Decorative rings behind the spokes */}
    <ellipse
      cx={cx}
      cy={cy}
      rx="112"
      ry="108"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="2 7"
      opacity="0.4"
    />
    <ellipse
      cx={cx}
      cy={cy}
      rx="170"
      ry="160"
      stroke="currentColor"
      strokeWidth="1"
      opacity="0.15"
    />

    {/* Spokes from the centre (drawn first so the nodes sit on top) */}
    {nodes.map((node) => (
      <line
        key={node.id}
        x1={cx}
        y1={cy}
        x2={node.x}
        y2={node.y}
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.4"
      />
    ))}

    {/* Platform icons: a round tile with the glyph centred (28px glyph × 1.5) */}
    {nodes.map((node) => (
      <g key={node.id}>
        <circle
          cx={node.x}
          cy={node.y}
          r="38"
          fill="#18232e"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <g
          transform={`translate(${node.x - 21} ${node.y - 21}) scale(1.5)`}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {glyphs[node.id]}
        </g>
      </g>
    ))}

    {/* Centre: the support icon, a head wearing a headset with a microphone */}
    <circle cx={cx} cy={cy} r="68" fill="#6fc3e8" />
    <g
      transform={`translate(${cx - 55} ${cy - 55}) scale(1.1)`}
      stroke="#111820"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Head and shoulders */}
      <circle cx="50" cy="52" r="20" />
      <path d="M20 96c0-18 13-26 30-26s30 8 30 26" />
      {/* Headband over the top and an ear cup on each side */}
      <path d="M22 50a28 28 0 0 1 56 0" />
      <rect x="13" y="46" width="11" height="20" rx="5.5" />
      <rect x="76" y="46" width="11" height="20" rx="5.5" />
      {/* Microphone boom from the right cup to the mouth */}
      <path d="M82 66c0 15-9 19-24 17" />
      <circle cx="54" cy="83" r="3.2" fill="#111820" />
      {/* A simple smile */}
      <path d="M43 61q7 5 14 0" strokeWidth="3" />
    </g>
  </svg>
);

export default CanberraStackWeb;
