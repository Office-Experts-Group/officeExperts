// app/microsoft-support-and-training-sydney/(svgs)/SydneySupportTileArt.jsx
// Keyed set of background illustrations for the bento tiles (original line art,
// no Microsoft icons). Each SVG is drawn to the shape of its tile so it fills
// the space: word 1:1 (large), excel and copilot 2:1 (wide), access 1:2 (tall),
// everything else 1:1 (small). Colour comes from currentColor, set by the tile.
import React from "react";

// Shared SVG attributes; preserveAspectRatio keeps the art in the bottom-right corner
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  preserveAspectRatio: "xMaxYMax meet",
  "aria-hidden": "true",
  focusable: "false",
};

// Template master with a crack, fanning out to the documents built on it
const pageXs = [52, 126, 200, 274, 348];
const Word = () => (
  <svg viewBox="0 0 400 400" {...base}>
    <rect x="40" y="36" width="170" height="110" rx="12" />
    <path d="M64 66h60M64 88h100M64 110h76" />
    <path d="M132 36l16 30-20 22 18 28-8 30" />
    <path d="M125 146V182M52 182H348" />
    {pageXs.map((x) => (
      <g key={x}>
        <path d={`M${x} 182v30`} />
        <rect x={x - 22} y="212" width="44" height="56" rx="5" />
        <path d={`M${x - 10} 232h20M${x - 10} 246h14`} />
        <path d={`M${x} 268v32`} strokeDasharray="4 6" />
        <rect x={x - 22} y="300" width="44" height="56" rx="5" />
        <path d={`M${x - 10} 320h20M${x - 10} 334h14`} />
      </g>
    ))}
  </svg>
);

// Worksheet grid with a formula trace arrow and ghosted older versions
const Excel = () => (
  <svg viewBox="0 0 400 200" {...base}>
    <rect
      x="204"
      y="26"
      width="176"
      height="124"
      rx="10"
      strokeDasharray="5 7"
    />
    <rect
      x="212"
      y="36"
      width="176"
      height="124"
      rx="10"
      strokeDasharray="5 7"
    />
    <rect x="196" y="16" width="176" height="124" rx="10" />
    <path d="M196 57h176M196 98h176M255 16v124M314 16v124" />
    <circle cx="225" cy="77" r="4" fill="currentColor" />
    <path d="M225 77C245 30 290 30 340 77" />
    <path d="M330 66l11 10-14 5" />
  </svg>
);

// Linked tables, the last one faded (the person who built it has gone)
const Access = () => (
  <svg viewBox="0 0 200 400" {...base}>
    <rect x="30" y="30" width="96" height="70" rx="8" />
    <path d="M30 54h96M30 76h96" />
    <rect x="84" y="160" width="96" height="70" rx="8" />
    <path d="M84 184h96M84 206h96" />
    <rect x="30" y="300" width="96" height="70" rx="8" strokeDasharray="5 7" />
    <path d="M30 324h96M30 346h96" strokeDasharray="5 7" />
    <path d="M78 100V130H132V160" />
    <path d="M132 230V265H78V300" strokeDasharray="5 7" />
    <path d="M70 100l8 12 8-12M124 160l8-12 8 12" />
  </svg>
);

// Stacked slides, each with its own master
const PowerPoint = () => (
  <svg viewBox="0 0 200 200" {...base}>
    <rect x="26" y="30" width="116" height="66" rx="6" opacity="0.5" />
    <rect x="42" y="52" width="116" height="66" rx="6" opacity="0.75" />
    <rect x="58" y="74" width="116" height="66" rx="6" />
    <circle cx="86" cy="96" r="8" />
    <path d="M74 128l24-18 18 12 22-16" />
  </svg>
);

// Flow with a stalled approval step in the middle
const Automate = () => (
  <svg viewBox="0 0 200 200" {...base}>
    <circle cx="34" cy="100" r="16" />
    <path d="M50 100h34" />
    <rect x="84" y="80" width="40" height="40" rx="8" />
    <path d="M98 92v16M110 92v16" />
    <path d="M124 100h14" strokeDasharray="4 6" />
    <circle cx="166" cy="100" r="16" strokeDasharray="5 6" />
  </svg>
);

// Device frame above test, review and production stages
const Apps = () => (
  <svg viewBox="0 0 200 200" {...base}>
    <rect x="118" y="24" width="56" height="108" rx="10" />
    <path d="M136 36h20" />
    <rect x="128" y="52" width="36" height="22" rx="4" />
    <rect x="128" y="82" width="36" height="22" rx="4" />
    <rect x="18" y="150" width="40" height="26" rx="6" />
    <path d="M62 163h20" />
    <rect x="86" y="150" width="40" height="26" rx="6" />
    <path d="M130 163h20" />
    <rect x="154" y="150" width="32" height="26" rx="6" />
  </svg>
);

// Growing bars with a gauge that is slowing down
const Bi = () => (
  <svg viewBox="0 0 200 200" {...base}>
    <path d="M24 170H180" />
    <rect x="36" y="130" width="22" height="40" rx="3" />
    <rect x="68" y="108" width="22" height="62" rx="3" />
    <rect x="100" y="80" width="22" height="90" rx="3" />
    <rect x="132" y="50" width="22" height="120" rx="3" />
    <path d="M30 70A34 34 0 0 1 98 70" />
    <path d="M64 70l18-18" />
  </svg>
);

// Connected hubs plus two orphans nobody owns
const M365 = () => (
  <svg viewBox="0 0 200 200" {...base}>
    <circle cx="100" cy="100" r="12" />
    <path d="M100 88V44M111 94L146 66M110 110L150 138M90 108L58 142" />
    <circle cx="100" cy="34" r="10" />
    <circle cx="154" cy="60" r="10" />
    <circle cx="160" cy="146" r="10" />
    <circle cx="50" cy="150" r="10" />
    <circle cx="30" cy="84" r="8" strokeDasharray="4 5" />
    <circle cx="116" cy="172" r="8" strokeDasharray="4 5" />
  </svg>
);

// Spark routing work out to several teams
const Copilot = () => (
  <svg viewBox="0 0 400 200" {...base}>
    <path d="M80 54L92 88L126 100L92 112L80 146L68 112L34 100L68 88Z" />
    <path d="M132 100H190" />
    <path d="M190 100C214 100 214 46 250 46H296M190 100H296M190 100C214 100 214 154 250 154H296" />
    <circle cx="306" cy="46" r="10" />
    <circle cx="306" cy="100" r="10" />
    <circle cx="306" cy="154" r="10" />
    <path d="M316 46H350M316 100H350M316 154H350" />
    <rect x="350" y="34" width="32" height="24" rx="5" />
    <rect x="350" y="88" width="32" height="24" rx="5" />
    <rect x="350" y="142" width="32" height="24" rx="5" />
  </svg>
);

// One tower under a desk, with a dashed route to a safe copy
const Legacy = () => (
  <svg viewBox="0 0 200 200" {...base}>
    <rect x="40" y="26" width="56" height="116" rx="8" />
    <path d="M52 50h32M52 66h32" />
    <circle cx="68" cy="116" r="8" />
    <path d="M20 160H120M34 160v24M106 160v24" />
    <path d="M104 84H138" strokeDasharray="4 6" />
    <path d="M130 76l8 8-8 8" />
    <rect x="146" y="62" width="40" height="44" rx="8" />
    <path d="M156 80h20M156 92h12" />
  </svg>
);

export const tileArt = {
  word: Word,
  excel: Excel,
  access: Access,
  powerpoint: PowerPoint,
  automate: Automate,
  apps: Apps,
  bi: Bi,
  m365: M365,
  copilot: Copilot,
  legacy: Legacy,
};
