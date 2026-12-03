// microsoft-support-and-training-melbourne/(svgs)/MelbourneFixArt.jsx
import React from "react";

// Keyed set of illustrations for the Fixes bento.
// - Small tiles (word, powerpoint, sharepoint, copilot): one simple glyph,
//   shown faintly in the tile background.
// - Large tiles (excel, access, powerbi, flow, vba): a bigger scene that fills
//   the empty space.
// Original shapes only (no Microsoft product icons). Colour comes from the
// parent via currentColor (set per tile theme in the Fixes SCSS).
// FLAG is the "something is broken" colour: $replace-x (#c0392b) by default,
// and the SCSS sets --flag to white on the accent tiles so it stays readable.
const FLAG = "var(--flag, #c0392b)";
const flagLine = { stroke: FLAG };
const flagArea = { fill: FLAG, fillOpacity: 0.2, stroke: FLAG };

// Shared attributes for the simple background glyphs (100 x 100 space)
const glyph = {
  viewBox: "0 0 100 100",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "3",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  xmlns: "http://www.w3.org/2000/svg",
  focusable: "false",
};

// Shared attributes for the large scenes
const scene = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  xmlns: "http://www.w3.org/2000/svg",
  focusable: "false",
};

// ── Small tiles: single simple glyphs ──

// Word: a page of text lines
const WordArt = () => (
  <svg {...glyph}>
    <rect x="24" y="10" width="52" height="80" rx="6" />
    <path d="M34 30h32M34 44h32M34 58h32M34 72h20" />
  </svg>
);

// PowerPoint: a slide with bars
const PowerPointArt = () => (
  <svg {...glyph}>
    <rect x="10" y="18" width="80" height="54" rx="6" />
    <path d="M30 60V44M46 60V34M62 60V48M50 72v14M36 86h28" />
  </svg>
);

// SharePoint / Teams: a tidy tree
const SharePointArt = () => (
  <svg {...glyph}>
    <rect x="38" y="10" width="24" height="18" rx="4" />
    <rect x="8" y="66" width="24" height="18" rx="4" />
    <rect x="38" y="66" width="24" height="18" rx="4" />
    <rect x="68" y="66" width="24" height="18" rx="4" />
    <path d="M50 28v18M20 46h60M20 46v20M50 46v20M80 46v20" />
  </svg>
);

// Copilot and AI agents: a speech bubble with a spark
const CopilotArt = () => (
  <svg {...glyph}>
    <path d="M16 18h68a6 6 0 0 1 6 6v38a6 6 0 0 1-6 6H44L26 86V68h-10a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z" />
    <path d="M50 30v24M38 42h24" />
  </svg>
);

// ── Large tiles: bigger scenes that fill the tile ──

// Excel (2 x 2 tile): a big grid with one flagged cell, highlighted results and a check row
const ExcelArt = () => (
  <svg viewBox="0 0 240 240" preserveAspectRatio="xMidYMax meet" {...scene}>
    <rect
      x="10"
      y="10"
      width="220"
      height="150"
      rx="10"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M54 10v150M98 10v150M142 10v150M186 10v150M10 40h220M10 70h220M10 100h220M10 130h220"
      strokeOpacity="0.45"
    />
    <rect
      x="142"
      y="100"
      width="44"
      height="30"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="none"
    />
    <rect
      x="186"
      y="100"
      width="44"
      height="30"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="none"
    />
    {/* The flagged hardcoded cell */}
    <rect x="98" y="70" width="44" height="30" style={flagArea} />
    <path d="M112 79l16 12m0-12l-16 12" strokeWidth="3" style={flagLine} />
    {/* Reconciliation check row and a trend line */}
    <rect
      x="10"
      y="176"
      width="220"
      height="14"
      rx="7"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="none"
    />
    <path d="M24 183l4 4 8-9" strokeWidth="3" />
    <path d="M10 230l44-20 44 8 44-18 44 12 44-22" strokeWidth="3" />
  </svg>
);

// Access (tall tile): two users colliding on one database
const AccessArt = () => (
  <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" {...scene}>
    <circle cx="40" cy="24" r="11" />
    <path d="M22 56a18 18 0 0 1 36 0" />
    <circle cx="160" cy="24" r="11" />
    <path d="M142 56a18 18 0 0 1 36 0" />
    {/* Both writing to the same place */}
    <path d="M40 66L88 112M160 66L112 112" style={flagLine} strokeWidth="3" />
    <path d="M92 80l16 16m0-16l-16 16" strokeWidth="3" style={flagLine} />
    {/* The database */}
    <path
      d="M48 124v70c0 9 23 16 52 16s52-7 52-16v-70"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path
      d="M48 160c0 9 23 16 52 16s52-7 52-16M48 190c0 9 23 16 52 16s52-7 52-16"
      strokeOpacity="0.5"
    />
    <ellipse
      cx="100"
      cy="124"
      rx="52"
      ry="16"
      fill="currentColor"
      fillOpacity="0.25"
    />
  </svg>
);

// Power BI (tall tile): bars with a trend line over them
const PowerBiArt = () => (
  <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" {...scene}>
    <path d="M10 60h180M10 110h180M10 160h180" strokeOpacity="0.2" />
    <rect
      x="22"
      y="150"
      width="24"
      height="60"
      rx="4"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <rect
      x="58"
      y="100"
      width="24"
      height="110"
      rx="4"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <rect
      x="94"
      y="130"
      width="24"
      height="80"
      rx="4"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <rect
      x="130"
      y="60"
      width="24"
      height="150"
      rx="4"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <rect
      x="166"
      y="90"
      width="24"
      height="120"
      rx="4"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <path d="M10 210h180" />
    <path d="M34 140L70 90L106 120L142 50L178 80" strokeWidth="3" />
    <circle cx="34" cy="140" r="4" fill="currentColor" />
    <circle cx="70" cy="90" r="4" fill="currentColor" />
    <circle cx="106" cy="120" r="4" fill="currentColor" />
    <circle cx="142" cy="50" r="4" fill="currentColor" />
    <circle cx="178" cy="80" r="4" fill="currentColor" />
  </svg>
);

// Power Automate / Power Apps (wide tile): a stalled step and a delegate path around it
const FlowArt = () => (
  <svg viewBox="0 0 360 130" preserveAspectRatio="xMidYMid meet" {...scene}>
    <circle cx="30" cy="90" r="16" />
    <circle cx="120" cy="90" r="16" />
    <circle cx="210" cy="90" r="16" style={flagArea} />
    <circle cx="300" cy="90" r="16" />
    <path d="M46 90h58M136 90h58" />
    <path d="M226 90h58" strokeDasharray="4 5" style={flagLine} />
    <path d="M204 82v16M216 82v16" strokeWidth="3" style={flagLine} />
    {/* Delegate path over the stalled step */}
    <path d="M120 72C150 14 270 14 300 72" strokeWidth="3" />
    <circle cx="210" cy="30" r="8" fill="currentColor" fillOpacity="0.3" />
    <path d="M293 90l6 6 12-14" strokeWidth="3" />
  </svg>
);

// VBA and legacy (wide tile): a code window with one broken line
const VbaArt = () => (
  <svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid meet" {...scene}>
    <rect
      x="10"
      y="10"
      width="340"
      height="200"
      rx="12"
      fill="currentColor"
      fillOpacity="0.06"
    />
    <path d="M10 44h340" strokeOpacity="0.45" />
    <circle
      cx="30"
      cy="27"
      r="4"
      fill="currentColor"
      fillOpacity="0.35"
      stroke="none"
    />
    <circle
      cx="46"
      cy="27"
      r="4"
      fill="currentColor"
      fillOpacity="0.35"
      stroke="none"
    />
    <circle
      cx="62"
      cy="27"
      r="4"
      fill="currentColor"
      fillOpacity="0.35"
      stroke="none"
    />
    <path d="M30 66h90" strokeOpacity="0.4" />
    <path d="M30 88h150M50 108h120M50 128h170M30 168h100" />
    {/* The broken line */}
    <rect
      x="22"
      y="138"
      width="316"
      height="22"
      rx="5"
      style={{ fill: FLAG, fillOpacity: 0.15 }}
      stroke="none"
    />
    <path d="M50 149h140" strokeWidth="3" style={flagLine} />
    <path d="M308 142l12 12m0-12l-12 12" strokeWidth="3" style={flagLine} />
    {/* Repaired badge */}
    <circle
      cx="316"
      cy="190"
      r="14"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="none"
    />
    <path d="M309 190l5 5 9-11" strokeWidth="3" />
  </svg>
);

// Lookup used by MelbourneSupportFixes (keys match the `id` of each tile)
export const fixArt = {
  excel: ExcelArt,
  word: WordArt,
  access: AccessArt,
  powerpoint: PowerPointArt,
  flow: FlowArt,
  powerbi: PowerBiArt,
  sharepoint: SharePointArt,
  copilot: CopilotArt,
  vba: VbaArt,
};
