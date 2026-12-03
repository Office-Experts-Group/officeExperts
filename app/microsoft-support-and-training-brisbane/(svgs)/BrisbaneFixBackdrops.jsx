// app/microsoft-support-and-training-brisbane/(svgs)/BrisbaneFixBackdrops.jsx
// Keyed set of large line drawings used as tile backdrops in the Fixes bento.
// Each one illustrates its tile's problem (not a product icon). Usage:
//   import { fixBackdrops } from "../(svgs)/BrisbaneFixBackdrops";
//   React.createElement(fixBackdrops[id], { className })
// Decorative only: strokes use currentColor, so the tile's stylesheet sets
// the colour and opacity for white and accent tiles.
import React from "react";

// Shared 200×200 wrapper with line styling
const Backdrop = ({ className, children }) => (
  <svg
    className={className}
    viewBox="0 0 200 200"
    fill="none"
    stroke="currentColor"
    strokeWidth="6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

// Excel: worksheet grid with a broken chain link (external links)
const Excel = ({ className }) => (
  <Backdrop className={className}>
    <rect x="16" y="24" width="120" height="96" rx="10" />
    <path d="M16 56h120M16 88h120M56 24v96M96 24v96" />
    <path d="M118 150l14-14a18 18 0 0 1 26 26l-8 8" />
    <path d="M170 128l-6 6M178 146h-9M154 118v-9" />
    <path d="M140 176l-14 14a18 18 0 0 1-26-26l8-8" />
  </Backdrop>
);

// Word/PowerPoint/Outlook: document with an old mark swapped for a new one
const WordPowerPoint = ({ className }) => (
  <Backdrop className={className}>
    <path d="M40 20h78l32 32v128H40z" />
    <path d="M118 20v32h32" />
    <rect x="58" y="44" width="30" height="30" rx="6" strokeDasharray="4 8" />
    <path d="M62 100h70M62 122h70M62 144h46" />
    <circle cx="162" cy="150" r="22" />
    <path d="M98 59h40l-10-10M138 59l-10 10" />
  </Backdrop>
);

// Access: database cylinder beside a stopwatch (timing out)
const Access = ({ className }) => (
  <Backdrop className={className}>
    <ellipse cx="78" cy="48" rx="50" ry="18" />
    <path d="M28 48v100c0 10 22 18 50 18s50-8 50-18V48" />
    <path d="M28 98c0 10 22 18 50 18s50-8 50-18" />
    <circle cx="150" cy="150" r="34" />
    <path d="M150 128v22l14 10M142 106h16" />
  </Backdrop>
);

// Power Automate: three flow nodes, the owner node crossed out
const PowerAutomate = ({ className }) => (
  <Backdrop className={className}>
    <rect x="14" y="80" width="40" height="40" rx="10" />
    <rect x="146" y="80" width="40" height="40" rx="10" />
    <path d="M54 100h22M124 100h22" strokeDasharray="2 10" />
    <circle cx="100" cy="88" r="12" />
    <path d="M78 126c4-12 13-18 22-18s18 6 22 18" />
    <path d="M76 66l48 68" />
  </Backdrop>
);

// Power Apps: list rows with one missing, under a magnifier
const PowerApps = ({ className }) => (
  <Backdrop className={className}>
    <rect x="22" y="22" width="110" height="24" rx="6" />
    <rect x="22" y="58" width="110" height="24" rx="6" strokeDasharray="4 9" />
    <rect x="22" y="94" width="110" height="24" rx="6" />
    <rect x="22" y="130" width="110" height="24" rx="6" />
    <circle cx="138" cy="128" r="28" />
    <path d="M158 148l26 26" />
  </Backdrop>
);

// Power BI: bar chart with a "does not equal" sign
const PowerBi = ({ className }) => (
  <Backdrop className={className}>
    <path d="M20 180h160" />
    <rect x="30" y="110" width="28" height="70" rx="4" />
    <rect x="72" y="70" width="28" height="110" rx="4" />
    <rect x="114" y="126" width="28" height="54" rx="4" />
    <path d="M148 40h40M148 60h40M176 26l-16 48" />
  </Backdrop>
);

// SharePoint & Teams: a pile of mismatched folders
const SharePoint = ({ className }) => (
  <Backdrop className={className}>
    <path d="M24 70h40l10 12h60v62H24z" />
    <path d="M60 40l38-8 12 8 50-10 10 52" transform="rotate(4 110 60)" />
    <path d="M90 120h40l10 12h46v50H90z" />
  </Backdrop>
);

// Copilot Studio: chat bubble quoting an out-of-date page
const CopilotStudio = ({ className }) => (
  <Backdrop className={className}>
    <path d="M24 30h120a14 14 0 0 1 14 14v62a14 14 0 0 1-14 14H74l-30 26v-26H24a14 14 0 0 1-14-14V44a14 14 0 0 1 14-14z" />
    <path d="M40 60h88M40 86h56" />
    <path d="M122 124h50v64h-50z" />
    <path d="M134 144h26M134 162h18" />
    <path d="M118 120l58 72" />
  </Backdrop>
);

// Macros & add-ins: puzzle piece that no longer fits its socket
const Legacy = ({ className }) => (
  <Backdrop className={className}>
    <path d="M30 60h36a14 14 0 1 1 28 0h36v36a14 14 0 1 0 0 28v36H30z" />
    <path d="M150 88h36v88h-88v-36" strokeDasharray="4 10" />
    <path d="M156 40l20-20M162 58l26-8M140 36l4-26" />
  </Backdrop>
);

export const fixBackdrops = {
  excel: Excel,
  wordPowerPoint: WordPowerPoint,
  access: Access,
  powerAutomate: PowerAutomate,
  powerApps: PowerApps,
  powerBi: PowerBi,
  sharePoint: SharePoint,
  copilotStudio: CopilotStudio,
  legacy: Legacy,
};
