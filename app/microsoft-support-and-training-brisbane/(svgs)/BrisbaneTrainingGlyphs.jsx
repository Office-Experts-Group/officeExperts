// app/microsoft-support-and-training-brisbane/(svgs)/BrisbaneTrainingGlyphs.jsx
// Keyed set of small original glyphs for the training tabs (not Microsoft's
// product icons). Usage:
//   import { trainingGlyphs } from "../(svgs)/BrisbaneTrainingGlyphs";
//   React.createElement(trainingGlyphs[id])
// All strokes use currentColor so the tab's text colour themes them.
import React from "react";

// Shared wrapper: 24px box, decorative
const Glyph = ({ children }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

// Spreadsheet: grid with a highlighted cell
const Excel = () => (
  <Glyph>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M3 9.5h18M3 15h18M9 4v16M15 4v16" />
  </Glyph>
);

// Document with a slide peeking behind it
const WordPowerPoint = () => (
  <Glyph>
    <rect x="9" y="3" width="12" height="9" rx="2" />
    <path d="M5 7h6v14H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
    <path d="M6 12h3M6 15h3M6 18h2" />
  </Glyph>
);

// Database cylinder
const Access = () => (
  <Glyph>
    <ellipse cx="12" cy="6" rx="7" ry="2.8" />
    <path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6" />
    <path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
  </Glyph>
);

// Three connected nodes (app → flow → report)
const PowerPlatform = () => (
  <Glyph>
    <circle cx="5.5" cy="12" r="2.5" />
    <circle cx="18.5" cy="6" r="2.5" />
    <circle cx="18.5" cy="18" r="2.5" />
    <path d="M8 11l8-4M8 13l8 4" />
  </Glyph>
);

// Cloud with a folder tab
const Microsoft365 = () => (
  <Glyph>
    <path d="M7 18h10.5a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 7.3 9.6 4.2 4.2 0 0 0 7 18z" />
    <path d="M10 14.5h4" />
  </Glyph>
);

// Four-point spark with a small companion spark
const CopilotAi = () => (
  <Glyph>
    <path d="M10 3l1.6 4.9L16.5 9.5l-4.9 1.6L10 16l-1.6-4.9L3.5 9.5l4.9-1.6L10 3z" />
    <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14z" />
  </Glyph>
);

export const trainingGlyphs = {
  excel: Excel,
  wordPowerPoint: WordPowerPoint,
  access: Access,
  powerPlatform: PowerPlatform,
  microsoft365: Microsoft365,
  copilotAi: CopilotAi,
};
