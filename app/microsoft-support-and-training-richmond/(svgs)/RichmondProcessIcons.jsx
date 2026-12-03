// app/microsoft-support-and-training-richmond/(svgs)/RichmondProcessIcons.jsx
// Keyed set of four small line icons for the "How support works" steps.
// Original glyphs, decorative (the step titles carry the meaning). Colour is
// currentColor, set by the SCSS.
// Usage: const Icon = processIcons[id]; <Icon />
import React from "react";

// Props shared by every icon
const base = {
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false",
};

// Step 1: a message arriving
const MessageIcon = () => (
  <svg {...base}>
    <rect x="4" y="7" width="24" height="16" rx="3" />
    <path d="M10 23v4l5-4M10 13h12M10 17h7" />
  </svg>
);

// Step 2: taking a look
const LookIcon = () => (
  <svg {...base}>
    <circle cx="14" cy="14" r="8" />
    <path d="M20 20l7 7" />
  </svg>
);

// Step 3: fixed and explained
const FixIcon = () => (
  <svg {...base}>
    <circle cx="16" cy="16" r="11" />
    <path d="M11 16.5l3.5 3.5L21.5 12" />
  </svg>
);

// Step 4: a choice of paths
const NextIcon = () => (
  <svg {...base}>
    <path d="M5 16h10M15 16l9-8M15 16l9 8M20 8h4v4M20 24h4v-4" />
  </svg>
);

export const processIcons = {
  message: MessageIcon,
  look: LookIcon,
  fix: FixIcon,
  next: NextIcon,
};
