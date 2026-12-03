// app/microsoft-support-and-training-perth/(svgs)/PerthFixArt.jsx
// Decorative background artwork for the nine bento tiles in PerthSupportFixes.
// Every piece is original line art (no Microsoft product icons) drawn in
// currentColor, so each tile sets the colour and opacity from its own stylesheet.
// Sizes: excel is the large 2x2 tile, powerpoint / automate / ai are wide tiles
// and the rest are single tiles, each with a viewBox that fills its space.
import React from "react";

// Attributes shared by every piece of artwork. preserveAspectRatio pins the
// drawing to the bottom-right corner of whatever box the tile gives it.
const outline = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  preserveAspectRatio: "xMaxYMax meet",
  focusable: "false",
};

// Large tile: an oversized worksheet with a tiny scroll thumb (a very long sheet)
export const ExcelArt = () => (
  <svg viewBox="0 0 480 400" {...outline}>
    <rect x="40" y="30" width="400" height="320" rx="16" />
    <rect
      x="40"
      y="30"
      width="400"
      height="60"
      rx="16"
      fill="currentColor"
      fillOpacity="0.35"
      stroke="none"
    />
    <path d="M40 150H440M40 210H440M40 270H440M140 30V350M240 30V350M340 30V350" />
    <rect x="146" y="156" width="88" height="48" fill="currentColor" fillOpacity="0.25" stroke="none" />
    <rect x="246" y="216" width="88" height="48" fill="currentColor" fillOpacity="0.25" stroke="none" />
    <rect x="346" y="276" width="88" height="68" fill="currentColor" fillOpacity="0.25" stroke="none" />
    <path d="M60 180h60M60 240h40M160 240h60M260 180h50" />
    <rect x="40" y="376" width="400" height="12" rx="6" />
    <rect x="52" y="379" width="36" height="6" rx="3" fill="currentColor" stroke="none" />
  </svg>
);

// Single tile: bars, a trend line and a baseline
export const PowerBiArt = () => (
  <svg viewBox="0 0 200 160" {...outline}>
    <path d="M20 20V140H190" />
    <rect x="40" y="92" width="22" height="48" rx="4" />
    <rect x="76" y="64" width="22" height="76" rx="4" />
    <rect x="112" y="80" width="22" height="60" rx="4" />
    <rect x="148" y="44" width="22" height="96" rx="4" />
    <path d="M36 70L88 38L124 54L178 18" />
  </svg>
);

// Single tile: one tidy database with the stray site copies pointing back at it
export const AccessArt = () => (
  <svg viewBox="0 0 200 160" {...outline}>
    <ellipse cx="100" cy="34" rx="46" ry="14" />
    <path d="M54 34v68c0 8 20 14 46 14s46-6 46-14V34" />
    <path d="M54 68c0 8 20 14 46 14s46-6 46-14" />
    <ellipse cx="26" cy="124" rx="16" ry="6" />
    <path d="M10 124v14c0 3 7 6 16 6s16-3 16-6v-14" />
    <ellipse cx="176" cy="124" rx="16" ry="6" />
    <path d="M160 124v14c0 3 7 6 16 6s16-3 16-6v-14" />
    <path d="M38 112l22-14M162 112l-22-14" />
  </svg>
);

// Single tile: a letter with merge chevrons
export const WordArt = () => (
  <svg viewBox="0 0 200 160" {...outline}>
    <path d="M52 14h66l38 38v94H52z" />
    <path d="M118 14v38h38" />
    <path d="M72 76h60M72 94h74M72 112h38" />
    <path d="M124 114l-9 9 9 9M144 114l9 9-9 9" />
  </svg>
);

// Wide tile: a stack of slides beside an envelope
export const PowerPointArt = () => (
  <svg viewBox="0 0 420 160" {...outline}>
    <rect x="24" y="44" width="140" height="92" rx="10" />
    <rect x="44" y="28" width="140" height="92" rx="10" />
    <rect x="64" y="12" width="140" height="92" rx="10" />
    <path d="M84 34h56M84 52h92" />
    <rect x="84" y="68" width="18" height="24" rx="3" />
    <rect x="110" y="60" width="18" height="32" rx="3" />
    <rect x="136" y="72" width="18" height="20" rx="3" />
    <rect x="260" y="36" width="140" height="96" rx="10" />
    <path d="M260 48l70 56 70-56" />
  </svg>
);

// Wide tile: a flow of steps ending at a clock, because the clock is the problem
export const PowerAutomateArt = () => (
  <svg viewBox="0 0 420 160" {...outline}>
    <circle cx="36" cy="80" r="16" />
    <path d="M52 80H98" />
    <rect x="98" y="58" width="52" height="44" rx="10" />
    <path d="M150 80H196" />
    <path d="M196 80l30-30 30 30-30 30z" />
    <path d="M256 80H294" />
    <circle cx="340" cy="80" r="46" />
    <path d="M340 80V50M340 80l20 12" />
    <path d="M340 38v6M340 116v6M298 80h6M376 80h6" />
  </svg>
);

// Single tile: a tablet with touch-sized tiles
export const PowerAppsArt = () => (
  <svg viewBox="0 0 200 160" {...outline}>
    <rect x="26" y="20" width="148" height="116" rx="14" />
    <circle cx="160" cy="78" r="3" />
    <rect x="42" y="36" width="50" height="38" rx="8" />
    <rect x="100" y="36" width="44" height="38" rx="8" />
    <rect x="42" y="84" width="102" height="38" rx="8" />
  </svg>
);

// Single tile: two documents, one approved and one not
export const SharePointArt = () => (
  <svg viewBox="0 0 200 160" {...outline}>
    <rect x="18" y="24" width="72" height="96" rx="8" />
    <rect x="108" y="40" width="72" height="96" rx="8" />
    <path d="M32 44h44M122 60h44" />
    <path d="M38 84l12 12 26-28" />
    <path d="M130 90l28 28M158 90l-28 28" />
  </svg>
);

// Wide tile: a spark and a small network of connected nodes
export const CopilotAiArt = () => (
  <svg viewBox="0 0 420 160" {...outline}>
    <path d="M90 14C96 56 108 70 152 80 108 90 96 104 90 146 84 104 72 90 28 80 72 70 84 56 90 14z" />
    <circle cx="236" cy="38" r="10" />
    <circle cx="296" cy="88" r="10" />
    <circle cx="236" cy="130" r="10" />
    <circle cx="364" cy="46" r="10" />
    <circle cx="378" cy="118" r="10" />
    <path d="M244 45l44 36M288 96l-44 28M304 83l52-31M305 94l62 22" />
  </svg>
);

// Keyed set so the tiles can look their artwork up by id
export const fixArt = {
  excel: ExcelArt,
  powerbi: PowerBiArt,
  access: AccessArt,
  word: WordArt,
  powerpoint: PowerPointArt,
  automate: PowerAutomateArt,
  powerapps: PowerAppsArt,
  sharepoint: SharePointArt,
  ai: CopilotAiArt,
};
