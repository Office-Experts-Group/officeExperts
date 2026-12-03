// app/microsoft-support-and-training-adelaide/(svgs)/AdelaideFixIcons.jsx
// Keyed set of twelve tile illustrations (eleven platforms plus the CTA tile) for AdelaideSupportFixes, one per
// platform. Each shows the fault, not the product: a slow grid with a
// stopwatch, a broken chain, a stalled flow and so on. All are original
// drawings (no official Microsoft icons).
//
// Everything draws in currentColor, so the parent tile decides the colour
// (accent on light tiles, white on accent tiles). Secondary shapes use a low
// fillOpacity of the same colour. Decorative only, hence aria-hidden.
//
// Usage: React.createElement(fixIcons[id]) with ids matching the tiles.
import React from "react";

// Shared frame: one viewBox and stroke style for the whole set
const Frame = ({ children }) => (
  <svg
    viewBox="0 0 120 90"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {children}
  </svg>
);

// Soft filled shape in the current colour (no outline)
const Soft = (props) => (
  <rect
    {...props}
    fill="currentColor"
    fillOpacity="0.22"
    stroke="none"
  />
);

// Excel: a spreadsheet grid beside a stopwatch (slow recalculation)
const Excel = () => (
  <Frame>
    <rect x="6" y="14" width="62" height="58" rx="6" />
    <path d="M6 33h62M6 52h62M27 14v58M48 14v58" strokeWidth="2" />
    <Soft x="27" y="33" width="21" height="19" />
    <circle cx="92" cy="54" r="18" />
    <path d="M88 32h8M92 32v4M92 54V44M92 54l7 5" />
  </Frame>
);

// Word: numbered lines that restart, with a loop arrow
const Word = () => (
  <Frame>
    <rect x="14" y="8" width="62" height="74" rx="6" />
    <path d="M44 26h24M44 44h24M44 62h24" strokeWidth="2.5" />
    <g
      fill="currentColor"
      stroke="none"
      fontSize="11"
      fontWeight="700"
      fontFamily="inherit"
    >
      <text x="24" y="30">
        1.
      </text>
      <text x="24" y="48">
        2.
      </text>
      <text x="24" y="66">
        1.
      </text>
    </g>
    {/* Return arrow: the numbering jumps back to the top */}
    <path d="M106 66H96a6 6 0 0 1-6-6V28" />
    <path d="M84 36l6-8 6 8" />
  </Frame>
);

// Access: a database cylinder with a crack through it
const Access = () => (
  <Frame>
    <ellipse cx="46" cy="22" rx="30" ry="10" />
    <path d="M16 22v42c0 6 13 10 30 10s30-4 30-10V22" />
    <path d="M16 43c0 6 13 10 30 10s30-4 30-10" strokeWidth="2" />
    <path d="M96 12l-9 18 11 8-10 22" />
    <path d="M106 28l6-3M104 52l8 3" strokeWidth="2.5" />
  </Frame>
);

// PowerPoint and Outlook: a slide with a chart, and a snapped chain link
const PowerPoint = () => (
  <Frame>
    <rect x="8" y="8" width="76" height="52" rx="6" />
    <Soft x="20" y="36" width="10" height="16" />
    <Soft x="37" y="26" width="10" height="26" />
    <Soft x="54" y="42" width="10" height="10" />
    <path d="M14 56h64" strokeWidth="2" />
    <rect x="48" y="68" width="22" height="13" rx="6.5" />
    <rect x="84" y="68" width="22" height="13" rx="6.5" />
    <path d="M75 66l-2-5M79 64v-5M83 66l2-5" strokeWidth="2.5" />
  </Frame>
);

// Power Automate: a three-step flow whose last step has stalled
const Automate = () => (
  <Frame>
    <circle cx="18" cy="52" r="11" />
    <rect x="46" y="40" width="26" height="24" rx="6" />
    <circle cx="102" cy="52" r="11" strokeDasharray="4 5" />
    <path d="M29 52h17M72 52h19" />
    <path d="M96 20l12 12M108 20L96 32" />
  </Frame>
);

// Power Apps: a phone form with one field that no longer matches
const Apps = () => (
  <Frame>
    <rect x="34" y="6" width="52" height="78" rx="9" />
    <path d="M52 14h16" strokeWidth="2.5" />
    <rect x="42" y="26" width="36" height="11" rx="3" strokeWidth="2.5" />
    <rect
      x="42"
      y="45"
      width="36"
      height="11"
      rx="3"
      strokeWidth="2.5"
      strokeDasharray="4 4"
    />
    <Soft x="42" y="64" width="36" height="9" rx="3" />
    <text
      x="60"
      y="54"
      textAnchor="middle"
      fontSize="12"
      fontWeight="700"
      fontFamily="inherit"
      fill="currentColor"
      stroke="none"
    >
      ?
    </text>
  </Frame>
);

// Power BI: bars that stopped refreshing, with a clock inside a refresh arrow
const BI = () => (
  <Frame>
    <path d="M10 78h70" />
    <Soft x="16" y="48" width="12" height="30" />
    <Soft x="34" y="34" width="12" height="44" />
    <Soft x="52" y="54" width="12" height="24" />
    <Soft x="70" y="26" width="10" height="52" />
    <path d="M110 32a15 15 0 1 0 2 12" />
    <path d="M112 24v8h-8" />
    <path d="M98 36v7l5 3" strokeWidth="2.5" />
  </Frame>
);

// SharePoint: documents shared by a link to an open padlock
const SharePoint = () => (
  <Frame>
    <rect x="6" y="12" width="22" height="30" rx="4" />
    <rect x="34" y="12" width="22" height="30" rx="4" />
    <rect x="62" y="12" width="22" height="30" rx="4" />
    <path d="M12 22h10M40 22h10M68 22h10M12 30h10M40 30h10M68 30h10" strokeWidth="2" />
    <path d="M17 48v16h66" strokeDasharray="1 7" />
    <rect x="88" y="52" width="26" height="22" rx="5" />
    <path d="M94 52V43a7 7 0 0 1 14 0v3" />
    <circle cx="101" cy="63" r="3" fill="currentColor" stroke="none" />
  </Frame>
);

// AI-built tools: code brackets with a sparkle, the generated code nobody reads
const AiBuilt = () => (
  <Frame>
    <path d="M38 24L14 46l24 22M70 24l24 22-24 22" />
    <path d="M58 16L50 76" />
    <path
      d="M102 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"
      fill="currentColor"
      stroke="none"
    />
  </Frame>
);

// Copilot: a search box with a sparkle, the way licences get used
const Copilot = () => (
  <Frame>
    <rect x="8" y="32" width="104" height="30" rx="15" />
    <circle cx="28" cy="47" r="7" />
    <path d="M33 52l6 6" />
    <path d="M52 47h28" strokeWidth="2.5" />
    <path d="M90 40v14" strokeWidth="2.5" />
    <path
      d="M100 8l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z"
      fill="currentColor"
      stroke="none"
    />
  </Frame>
);

// VBA: a code window beside a "64" chip (64-bit breakages)
const Vba = () => (
  <Frame>
    <rect x="6" y="10" width="66" height="64" rx="8" />
    <path d="M6 27h66" strokeWidth="2" />
    <g fill="currentColor" stroke="none">
      <circle cx="16" cy="18.5" r="2" />
      <circle cx="25" cy="18.5" r="2" />
      <circle cx="34" cy="18.5" r="2" />
    </g>
    <path d="M17 40h28M17 52h40M17 64h20" strokeWidth="2.5" />
    <rect x="80" y="44" width="34" height="30" rx="8" />
    <text
      x="97"
      y="65"
      textAnchor="middle"
      fontSize="16"
      fontWeight="700"
      fontFamily="inherit"
      fill="currentColor"
      stroke="none"
    >
      64
    </text>
  </Frame>
);

// CTA tile: a speech bubble with a question mark ("not on the list?")
const Ask = () => (
  <Frame>
    <rect x="14" y="8" width="92" height="58" rx="14" />
    <path d="M40 66l-8 18 26-18" />
    <text
      x="60"
      y="52"
      textAnchor="middle"
      fontSize="38"
      fontWeight="700"
      fontFamily="inherit"
      fill="currentColor"
      stroke="none"
    >
      ?
    </text>
  </Frame>
);

export const fixIcons = {
  excel: Excel,
  word: Word,
  access: Access,
  powerpoint: PowerPoint,
  automate: Automate,
  apps: Apps,
  bi: BI,
  sharepoint: SharePoint,
  ai: AiBuilt,
  copilot: Copilot,
  vba: Vba,
  cta: Ask,
};
