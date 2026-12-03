// app/microsoft-support-and-training-richmond/(svgs)/RichmondFixBackdrops.jsx
// Keyed set of background illustrations for the Fixes bento tiles, one per tile.
// Each viewBox matches the shape of its tile (2 columns wide, 3, 4, or 2 x 2 tall)
// and the artwork sits to the right and bottom so the tile text stays clear.
// Original line drawings only (no Microsoft icons). Colour is currentColor.
// Usage: const Backdrop = fixBackdrops[id]; <Backdrop className={styles.backdrop} />
import React from "react";

// Props shared by every backdrop. `slice` makes the artwork fill the tile
// whatever its final size, anchored to the bottom right.
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  preserveAspectRatio: "xMaxYMax slice",
  "aria-hidden": "true",
  focusable: "false",
};

// Word: the anatomy of a template (logo, title style, body styles)
const WordBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 360 180">
    <rect x="220" y="20" width="112" height="150" rx="8" />
    <circle cx="244" cy="46" r="10" />
    <path d="M262 40h50M262 52h30" />
    <path d="M238 86h78M238 102h78M238 118h58M238 134h70" />
    <rect x="232" y="30" width="90" height="30" rx="6" strokeDasharray="4 5" />
    <rect x="150" y="34" width="44" height="18" rx="9" />
    <path d="M194 43h26" />
    <rect x="150" y="100" width="44" height="18" rx="9" />
    <path d="M194 109h40" />
  </svg>
);

// Excel: a web of workbooks that depend on each other
const ExcelBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 360 180">
    <rect x="210" y="24" width="44" height="28" rx="6" />
    <rect x="290" y="60" width="44" height="28" rx="6" />
    <rect x="200" y="112" width="44" height="28" rx="6" />
    <rect x="284" y="130" width="44" height="28" rx="6" />
    <path d="M254 38l36 28M244 126l40 8M222 52v60M312 88v42" />
    <path d="M254 44l-4 8M290 66l-8-2" />
  </svg>
);

// PowerPoint: a stack of slide layouts sharing one master
const PowerPointBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 360 180">
    <rect x="196" y="22" width="110" height="68" rx="8" />
    <rect x="216" y="52" width="110" height="68" rx="8" />
    <rect x="236" y="82" width="110" height="68" rx="8" />
    <circle cx="256" cy="102" r="8" />
    <path d="M274 98h50M274 110h30M254 130h74" />
  </svg>
);

// Access: from one computer to a shared SQL database, in stages
const AccessBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 540 180">
    <rect x="250" y="60" width="44" height="30" rx="4" />
    <path d="M272 90v14M260 104h24" />
    <path d="M308 80h40M340 72l8 8-8 8" />
    <ellipse cx="390" cy="62" rx="24" ry="9" />
    <path d="M366 62v38c0 5 11 9 24 9s24-4 24-9V62" />
    <path d="M366 80c0 5 11 9 24 9s24-4 24-9" />
    <path d="M426 80h28M446 72l8 8-8 8" />
    <rect x="466" y="48" width="30" height="22" rx="3" />
    <rect x="466" y="78" width="30" height="22" rx="3" />
    <rect x="466" y="108" width="30" height="22" rx="3" />
  </svg>
);

// Power Apps and Power Automate: a flow with a duplicated branch
const PowerPlatformBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 540 180">
    <circle cx="290" cy="90" r="12" />
    <path d="M302 90h26" />
    <rect x="328" y="74" width="32" height="32" rx="8" />
    <path d="M360 90h20c10 0 14-30 28-30M360 90h20c10 0 14 30 28 30" />
    <rect x="408" y="44" width="32" height="32" rx="8" />
    <rect x="408" y="104" width="32" height="32" rx="8" strokeDasharray="4 5" />
    <path d="M440 60c14 0 18 30 30 30M440 120c14 0 18-30 30-30" />
    <circle cx="482" cy="90" r="12" />
  </svg>
);

// Power BI: tall tile, a donut, bars and a trend line
const PowerBiBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 360 380">
    <circle cx="262" cy="96" r="44" />
    <path d="M262 52a44 44 0 0 1 44 44" strokeWidth="10" />
    <path d="M168 236v112h170" />
    <rect x="190" y="290" width="24" height="58" rx="4" />
    <rect x="228" y="256" width="24" height="92" rx="4" />
    <rect x="266" y="276" width="24" height="72" rx="4" />
    <rect x="304" y="230" width="24" height="118" rx="4" />
    <path d="M186 270l42-36 40 22 62-48" />
  </svg>
);

// Microsoft 365: a tree of channels and folders growing out of one team
const Microsoft365Backdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 720 180">
    <circle cx="430" cy="90" r="16" />
    <path d="M446 90h34V36h40M480 90V66h40M480 90h40M480 90v26h40M480 90v54h40" />
    <rect x="520" y="24" width="88" height="24" rx="6" />
    <rect x="520" y="54" width="88" height="24" rx="6" />
    <rect x="520" y="82" width="88" height="24" rx="6" />
    <rect x="520" y="106" width="88" height="24" rx="6" />
    <rect x="520" y="132" width="88" height="24" rx="6" />
    <path d="M608 36h40M608 66h60M608 94h30M608 118h50M608 144h40" />
    <rect x="652" y="98" width="20" height="16" rx="3" />
    <path d="M656 98v-5a6 6 0 0 1 12 0v5" />
  </svg>
);

// Copilot and AI agents: an inbox routed by an agent to the right people
const AiBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 360 180">
    <rect x="170" y="62" width="40" height="30" rx="4" />
    <path d="M170 68l20 14 20-14" />
    <path d="M214 78h26" />
    <circle cx="262" cy="78" r="20" />
    <path d="M262 66v24M250 78h24" />
    <path d="M282 70l26-20M282 86l26 20" />
    <circle cx="318" cy="44" r="8" />
    <path d="M304 66a14 14 0 0 1 28 0" />
    <circle cx="318" cy="114" r="8" />
    <path d="M304 136a14 14 0 0 1 28 0" />
  </svg>
);

// Upgrades and migration: one kind of file converting into another
const MigrationBackdrop = ({ className }) => (
  <svg {...base} className={className} viewBox="0 0 360 180">
    <path d="M190 40h34l16 16v66a6 6 0 0 1-6 6h-44a6 6 0 0 1-6-6V46a6 6 0 0 1 6-6z" />
    <path d="M224 40v16h16M198 78h34M198 94h34M198 110h22" />
    <path d="M254 90h34M280 82l8 8-8 8" />
    <rect x="300" y="52" width="46" height="76" rx="6" />
    <path d="M300 78h46M300 104h46M323 52v76" />
  </svg>
);

export const fixBackdrops = {
  word: WordBackdrop,
  excel: ExcelBackdrop,
  powerpoint: PowerPointBackdrop,
  access: AccessBackdrop,
  "power-platform": PowerPlatformBackdrop,
  "power-bi": PowerBiBackdrop,
  "microsoft-365": Microsoft365Backdrop,
  ai: AiBackdrop,
  migration: MigrationBackdrop,
};
