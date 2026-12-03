// app/microsoft-support-and-training-northern-rivers-nsw/(svgs)/NorthernRiversFixArt.jsx
// Original background illustrations for the Fixes bento tiles, one per tile.
// Decorative only. Colour and opacity come from the tile's CSS via currentColor.
// Access is the featured (large) tile, so it gets a larger drawing.
import React from "react";

// Shared line style for every drawing
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false",
};

// Access: a database with three copies of the same form that no longer match
const Access = ({ className }) => (
  <svg className={className} viewBox="0 0 400 400" {...line}>
    <ellipse cx="290" cy="70" rx="80" ry="26" />
    <path d="M210 70 v110 c0 14 36 26 80 26 s80 -12 80 -26 V70" />
    <path d="M210 125 c0 14 36 26 80 26 s80 -12 80 -26" />
    <rect x="20" y="170" width="200" height="120" rx="16" />
    <path d="M20 202 h200 M44 230 h110 M44 254 h150" />
    <rect x="70" y="215" width="200" height="120" rx="16" />
    <path d="M70 247 h200 M94 275 h80 M94 299 h140" />
    <rect x="120" y="260" width="200" height="120" rx="16" />
    <path d="M120 292 h200 M144 320 h150 M144 344 h60" strokeDasharray="2 10" />
  </svg>
);

// Excel: a grid with one overtyped cell struck through
const Excel = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <rect x="20" y="30" width="160" height="140" rx="10" />
    <path d="M20 76 h160 M20 123 h160 M73 30 v140 M127 30 v140" />
    <rect x="73" y="76" width="54" height="47" />
    <path d="M73 123 L127 76" />
  </svg>
);

// Word and PowerPoint: a page with a slide laid over it
const WordPowerPoint = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <rect x="25" y="20" width="100" height="140" rx="10" />
    <path d="M45 52 h60 M45 74 h60 M45 96 h40" />
    <rect x="85" y="95" width="100" height="72" rx="8" />
    <path d="M105 150 v-20 M125 150 v-32 M145 150 v-14 M165 150 v-24" />
  </svg>
);

// Outlook: an envelope with two archive boxes above it
const Outlook = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <rect x="20" y="20" width="70" height="28" rx="6" />
    <rect x="110" y="20" width="70" height="28" rx="6" />
    <rect x="35" y="75" width="130" height="95" rx="12" />
    <path d="M35 88 L100 135 L165 88" />
  </svg>
);

// Power Apps and Power Automate: a flow with a waiting step, and a phone
const PowerApps = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <circle cx="35" cy="45" r="16" />
    <rect x="82" y="29" width="36" height="32" rx="8" />
    <circle cx="165" cy="45" r="16" />
    <path d="M51 45 h31 M118 45 h31" />
    <path d="M100 75 v8 M96 83 h8" strokeDasharray="1 7" />
    <rect x="70" y="105" width="60" height="85" rx="10" />
    <path d="M91 178 h18" />
  </svg>
);

// Power BI: bars and a slow clock
const PowerBi = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <rect x="25" y="105" width="28" height="65" />
    <rect x="68" y="70" width="28" height="100" />
    <rect x="111" y="125" width="28" height="45" />
    <path d="M15 170 h130" />
    <circle cx="152" cy="52" r="26" />
    <path d="M152 36 v16 l11 7" />
  </svg>
);

// SharePoint and Microsoft 365: a folder tree with one broken link
const SharePoint = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <rect x="70" y="18" width="60" height="30" rx="7" />
    <rect x="20" y="90" width="60" height="30" rx="7" />
    <rect x="120" y="90" width="60" height="30" rx="7" />
    <rect x="20" y="152" width="60" height="30" rx="7" />
    <rect x="120" y="152" width="60" height="30" rx="7" strokeDasharray="4 8" />
    <path d="M100 48 v20 M50 68 h100 M50 68 v22 M150 68 v22 M50 120 v32" />
    <path d="M150 120 v32" strokeDasharray="4 9" />
  </svg>
);

// Copilot and AI: a sparkle above a grid with a merged cell
const CopilotAi = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <path d="M85 15 C89 50 95 56 130 60 C95 64 89 70 85 105 C81 70 75 64 40 60 C75 56 81 50 85 15 Z" />
    <path d="M155 18 v22 M144 29 h22" />
    <rect x="25" y="125" width="150" height="55" rx="8" />
    <path d="M25 152 h62 M113 152 h62 M100 125 v55" />
    <path d="M87 125 v27 h26 v-27" strokeDasharray="2 7" />
  </svg>
);

// VBA and legacy: a gear beside code brackets
const VbaLegacy = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <circle cx="65" cy="100" r="22" />
    <circle cx="65" cy="100" r="8" />
    <path d="M65 62 v14 M65 124 v14 M27 100 h14 M89 100 h14 M38 73 l10 10 M92 73 l-10 10 M38 127 l10 -10 M92 127 l-10 -10" />
    <path d="M148 62 l-22 38 l22 38 M178 62 l22 38 l-22 38" />
  </svg>
);

// CTA tile: a file dropping into a tray
const Cta = ({ className }) => (
  <svg className={className} viewBox="0 0 200 200" {...line}>
    <path d="M60 20 h56 l28 28 v70 a10 10 0 0 1 -10 10 h-74 a10 10 0 0 1 -10 -10 v-88 a10 10 0 0 1 10 -10 z" />
    <path d="M116 20 v28 h28" />
    <path d="M78 70 h42 M78 92 h42" />
    <path d="M30 150 v20 a8 8 0 0 0 8 8 h124 a8 8 0 0 0 8 -8 v-20" />
    <path d="M100 100 v36 M88 124 l12 12 12 -12" />
  </svg>
);

// Keyed by the id used in NorthernRiversSupportFixes.jsx
export const fixArt = {
  cta: Cta,
  access: Access,
  excel: Excel,
  wordPowerPoint: WordPowerPoint,
  outlook: Outlook,
  powerApps: PowerApps,
  powerBi: PowerBi,
  sharePoint: SharePoint,
  copilot: CopilotAi,
  vba: VbaLegacy,
};
