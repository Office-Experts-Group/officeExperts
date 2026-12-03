// app/microsoft-support-and-training-canberra/(svgs)/CanberraSupportIcons.jsx
// Original line glyphs for the Fixes cards. These are deliberately generic
// shapes, not Microsoft product icons. Colour comes from currentColor.
// Usage: React.createElement(supportIcons[id])
import React from "react";

// Shared drawing attributes so every glyph is stroked the same way
const base = {
  width: 28,
  height: 28,
  viewBox: "0 0 28 28",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

export const supportIcons = {
  // A page with text lines: Word templates
  template: () => (
    <svg {...base}>
      <path d="M7 3h10l5 5v17H7z" />
      <path d="M17 3v5h5" />
      <path d="M11 13h7M11 17h7M11 21h4" />
    </svg>
  ),

  // A page with a tick: accessibility remediation
  accessibility: () => (
    <svg {...base}>
      <path d="M6 3h11l5 5v17H6z" />
      <path d="M17 3v5h5" />
      <path d="M10 17l3 3 6-7" />
    </svg>
  ),

  // A table grid: Excel and Power Query
  query: () => (
    <svg {...base}>
      <rect x="4" y="5" width="20" height="18" rx="2" />
      <path d="M4 11h20M4 17h20M12 5v18" />
    </svg>
  ),

  // A shield with code brackets: macro policy
  macro: () => (
    <svg {...base}>
      <path d="M14 3l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V6z" />
      <path d="M11 12l-2 2 2 2M17 12l2 2-2 2" />
    </svg>
  ),

  // A database cylinder: Access
  database: () => (
    <svg {...base}>
      <ellipse cx="14" cy="7" rx="9" ry="3" />
      <path d="M5 7v14c0 1.7 4 3 9 3s9-1.3 9-3V7" />
      <path d="M5 14c0 1.7 4 3 9 3s9-1.3 9-3" />
    </svg>
  ),

  // A slide on a stand: PowerPoint
  slides: () => (
    <svg {...base}>
      <rect x="3" y="5" width="22" height="14" rx="2" />
      <path d="M14 19v5M9 24h10" />
      <path d="M8 15v-3M12 15v-5M16 15v-2" />
    </svg>
  ),

  // Three connected nodes: Power Automate and Power Apps
  flow: () => (
    <svg {...base}>
      <circle cx="6" cy="7" r="2.5" />
      <circle cx="22" cy="7" r="2.5" />
      <circle cx="14" cy="21" r="2.5" />
      <path d="M8.5 7h11M7.5 9l5 10M20.5 9l-5 10" />
    </svg>
  ),

  // Three bars: Power BI
  chart: () => (
    <svg {...base}>
      <rect x="4" y="14" width="5" height="9" rx="1" />
      <rect x="11.5" y="8" width="5" height="15" rx="1" />
      <rect x="19" y="4" width="5" height="19" rx="1" />
    </svg>
  ),

  // Two people: SharePoint, Teams and access
  people: () => (
    <svg {...base}>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M3 23c0-4 3-7 7-7s7 3 7 7" />
      <circle cx="20" cy="11" r="2.5" />
      <path d="M20 17c3 0 5 2.5 5 6" />
    </svg>
  ),
};
