// app/microsoft-support-and-training-central-coast-nsw/(svgs)/CentralCoastSupportTileArt.jsx
import React from "react";

// Original line illustrations (no Microsoft icons), one per bento tile. They sit
// decoratively behind the tile text, so the parent sets their colour and opacity
// through currentColor. Usage:
//   import { tileArt } from "../(svgs)/CentralCoastSupportTileArt";
//   {React.createElement(tileArt[id])}

// Shared frame: 200 x 200, rounded line style, hidden from assistive tech
const Frame = ({ children }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    stroke="currentColor"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

// A page with headings and a style ruler beside it
const WordArt = () => (
  <Frame>
    <rect x="30" y="16" width="120" height="168" rx="10" />
    <path d="M52 52h60M52 80h76M52 100h76M52 120h50M52 140h64" />
    <path d="M176 40v120M168 56h16M168 80h10M168 104h16M168 128h10" />
  </Frame>
);

// Three overlapping colour swatches inside a dashed ring
const BrandArt = () => (
  <Frame>
    <circle cx="80" cy="85" r="42" />
    <circle cx="120" cy="85" r="42" />
    <circle cx="100" cy="125" r="42" />
    <circle cx="100" cy="100" r="90" strokeDasharray="4 12" />
  </Frame>
);

// Stacked slides, the front one with a title and body line
const PowerPointArt = () => (
  <Frame>
    <rect x="52" y="30" width="130" height="86" rx="8" />
    <rect x="34" y="56" width="130" height="86" rx="8" />
    <rect x="16" y="82" width="130" height="86" rx="8" />
    <path d="M36 110h56M36 132h84" />
  </Frame>
);

// Two copies of the same grid, offset: one workbook, many versions
const ExcelArt = () => (
  <Frame>
    <rect x="16" y="30" width="104" height="104" rx="8" />
    <path d="M16 65h104M16 100h104M51 30v104M86 30v104" />
    <rect x="80" y="66" width="104" height="104" rx="8" />
    <path d="M80 101h104M80 136h104M115 66v104M150 66v104" />
  </Frame>
);

// A database cylinder with three bands
const AccessArt = () => (
  <Frame>
    <ellipse cx="100" cy="42" rx="64" ry="22" />
    <path d="M36 42v112c0 12 29 22 64 22s64-10 64-22V42" />
    <path d="M36 80c0 12 29 22 64 22s64-10 64-22M36 118c0 12 29 22 64 22s64-10 64-22" />
  </Frame>
);

// A flow: one trigger, one step, then the same message sent three times
const PowerPlatformArt = () => (
  <Frame>
    <circle cx="34" cy="100" r="20" />
    <rect x="80" y="78" width="46" height="44" rx="10" />
    <path d="M54 100h26M126 100h14M140 100L160 62M140 100H160M140 100L160 138" />
    <circle cx="172" cy="60" r="10" />
    <circle cx="172" cy="100" r="10" />
    <circle cx="172" cy="140" r="10" />
  </Frame>
);

// Bars with a trend line and a baseline
const PowerBiArt = () => (
  <Frame>
    <path d="M16 182h172" />
    <path
      d="M34 170v-56M70 170V84M106 170v-48M142 170V54M178 170v-80"
      strokeWidth="16"
    />
    <path d="M24 74l42-24 38 28 40-46 34 20" />
  </Frame>
);

// A tidy folder-style tree: root, three branches, two leaves
const Microsoft365Art = () => (
  <Frame>
    <rect x="68" y="12" width="64" height="30" rx="8" />
    <path d="M100 42v22M34 64h132M34 64v24M100 64v24M166 64v24" />
    <rect x="10" y="88" width="48" height="30" rx="8" />
    <rect x="76" y="88" width="48" height="30" rx="8" />
    <rect x="142" y="88" width="48" height="30" rx="8" />
    <path d="M34 118v28M166 118v28" />
    <rect x="10" y="146" width="48" height="26" rx="8" />
    <rect x="142" y="146" width="48" height="26" rx="8" />
  </Frame>
);

// A four-point spark with two small ones
const CopilotArt = () => (
  <Frame>
    <path d="M100 18C106 68 132 94 182 100C132 106 106 132 100 182C94 132 68 106 18 100C68 94 94 68 100 18Z" />
    <path d="M164 20v28M150 34h28M34 150v20M24 160h20" />
  </Frame>
);

// A speech bubble with two lines of text
const AskArt = () => (
  <Frame>
    <path d="M30 36h140a12 12 0 0 1 12 12v80a12 12 0 0 1-12 12H90l-34 32v-32H30a12 12 0 0 1-12-12V48a12 12 0 0 1 12-12z" />
    <path d="M50 74h100M50 102h66" />
  </Frame>
);

export const tileArt = {
  "word-templates": WordArt,
  "brand-refresh": BrandArt,
  powerpoint: PowerPointArt,
  excel: ExcelArt,
  access: AccessArt,
  "power-platform": PowerPlatformArt,
  "power-bi": PowerBiArt,
  "microsoft-365": Microsoft365Art,
  copilot: CopilotArt,
  ask: AskArt,
};
