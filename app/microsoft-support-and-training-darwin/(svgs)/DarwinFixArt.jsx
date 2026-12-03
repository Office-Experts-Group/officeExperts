// app/microsoft-support-and-training-darwin/(svgs)/DarwinFixArt.jsx
// Keyed set of nine original line illustrations for the Fixes bento grid, one
// per tile, each picturing the problem on that tile. Everything is drawn in
// currentColor, so the tile's stylesheet sets the colour and opacity. No
// Microsoft product icons are used. Decorative only (aria-hidden).
//
// Usage: import { fixArt } from "../(svgs)/DarwinFixArt";
//        React.createElement(fixArt[id])
import React from "react";

// Shared SVG shell: round line style, no fill unless a shape asks for one
const Art = ({ viewBox, children }) => (
  <svg
    viewBox={viewBox}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

// A page with a folded corner, drawn at the origin (34 wide, 40 tall)
const FileIcon = () => (
  <>
    <path d="M0 0h22l12 12v28H0z" />
    <path d="M22 0v12h12" />
  </>
);

// Excel (tall tile): a sheet weighed down by pasted pictures, with a slow
// loading bar and a clock
const Excel = () => (
  <Art viewBox="0 0 300 240">
    <rect x="20" y="10" width="260" height="170" rx="14" fill="currentColor" fillOpacity="0.08" />
    <path d="M20 40h260" />
    <g strokeOpacity="0.35" strokeWidth="1.5">
      <path d="M20 70h260M20 100h260M20 130h260M20 160h260" />
      <path d="M80 40v140M150 40v140M220 40v140" />
    </g>
    {/* Two pictures pasted at full size */}
    <rect x="34" y="76" width="90" height="56" rx="6" fill="currentColor" fillOpacity="0.25" />
    <path d="M40 126l26-32 18 20 12-12 24 24z" fill="currentColor" fillOpacity="0.55" stroke="none" />
    <circle cx="104" cy="90" r="6" fill="currentColor" stroke="none" />
    <rect x="140" y="106" width="110" height="54" rx="6" fill="currentColor" fillOpacity="0.25" />
    <path d="M146 154l30-30 20 20 14-12 32 22z" fill="currentColor" fillOpacity="0.55" stroke="none" />
    <circle cx="228" cy="120" r="6" fill="currentColor" stroke="none" />
    {/* Loading bar, barely started, and a clock */}
    <rect x="20" y="206" width="210" height="14" rx="7" />
    <rect x="24" y="210" width="66" height="6" rx="3" fill="currentColor" stroke="none" />
    <circle cx="262" cy="213" r="14" />
    <path d="M262 205v8l6 4" />
  </Art>
);

// Word (small tile): one report in five copies, with a comment on the newest
const Word = () => (
  <Art viewBox="0 0 240 180">
    {[0, 1, 2, 3].map((i) => (
      <rect
        key={i}
        x={14 + i * 26}
        y="34"
        width="84"
        height="116"
        rx="8"
        strokeOpacity={0.35 + i * 0.12}
      />
    ))}
    <rect x="118" y="14" width="84" height="132" rx="8" fill="currentColor" fillOpacity="0.08" />
    <path d="M130 36h40" strokeWidth="4" />
    <path d="M130 52h60M130 64h52M130 76h56" />
    <path d="M158 100h28a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-18l-6 6v-6h-4a4 4 0 0 1-4-4v-12a4 4 0 0 1 4-4z" />
    <path d="M166 108h20M166 114h12" />
  </Art>
);

// Access (small tile): one database, three laptops each showing a different front end
const Access = () => (
  <Art viewBox="0 0 240 180">
    <path d="M24 54v72a36 12 0 0 0 72 0V54" fill="currentColor" fillOpacity="0.08" />
    <ellipse cx="60" cy="54" rx="36" ry="12" />
    <path d="M24 90a36 12 0 0 0 72 0" />
    <g strokeDasharray="4 5">
      <path d="M96 90C124 90 126 34 150 34" />
      <path d="M96 90h54" />
      <path d="M96 90C124 90 126 146 150 146" />
    </g>
    <rect x="150" y="12" width="64" height="44" rx="6" />
    <path d="M158 24h48M158 33h48M158 42h30" />
    <rect x="150" y="68" width="64" height="44" rx="6" />
    <path d="M158 80h22M186 80h20M158 90h48M158 100h30" />
    <rect x="150" y="124" width="64" height="44" rx="6" />
    <rect x="158" y="134" width="24" height="24" rx="3" />
    <path d="M190 140h16M190 150h16" />
  </Art>
);

// Microsoft 365 (wide tile): a cloud syncing two files, with a conflicted copy
const Microsoft365 = () => (
  <Art viewBox="0 0 300 180">
    <path
      d="M80 112C48 112 40 78 66 68C64 40 100 28 120 46C134 20 182 24 188 56C220 52 236 92 210 108C206 112 200 112 196 112Z"
      fill="currentColor"
      fillOpacity="0.08"
    />
    {/* Sync arrows inside the cloud */}
    <path d="M154 70a20 20 0 0 0-34 4M154 60v10h-10" />
    <path d="M122 94a20 20 0 0 0 34-4M122 104v-10h10" />
    {/* Dotted links down to the files */}
    <g strokeDasharray="3 5">
      <path d="M113 112v18" />
      <path d="M207 112v18" />
    </g>
    {/* A file and its conflicted copy */}
    <g transform="translate(96 132)">
      <FileIcon />
    </g>
    <g transform="translate(106 140)" strokeDasharray="4 4">
      <FileIcon />
    </g>
    {/* A clean file with a tick */}
    <g transform="translate(190 132)">
      <FileIcon />
      <path d="M8 24l6 6 10-12" />
    </g>
  </Art>
);

// PowerPoint & Outlook (small tile): a slide with a broken chart link, and an inbox
const PowerPoint = () => (
  <Art viewBox="0 0 240 180">
    <rect x="14" y="20" width="124" height="80" rx="8" fill="currentColor" fillOpacity="0.08" />
    <path d="M30 36h40" />
    <path d="M34 88V70M54 88V58M74 88V76M94 88V50M114 88V64" strokeWidth="7" />
    <rect x="30" y="126" width="44" height="18" rx="9" />
    <rect x="94" y="126" width="44" height="18" rx="9" />
    <path d="M82 122l4-8M84 148l4 8" />
    <rect x="156" y="26" width="70" height="48" rx="8" />
    <path d="M156 34l35 26 35-26" />
    <path d="M156 100h70M156 116h50M156 132h62" strokeOpacity="0.6" />
  </Art>
);

// Power Apps & Power Automate (tall tile): a phone form that cannot sync, and a
// flow whose middle step has stopped
const PowerPlatform = () => (
  <Art viewBox="0 0 300 250">
    <rect x="24" y="20" width="96" height="176" rx="16" fill="currentColor" fillOpacity="0.08" />
    <path d="M60 34h24" />
    <rect x="38" y="56" width="68" height="16" rx="4" />
    <rect x="38" y="82" width="68" height="16" rx="4" />
    <rect x="38" y="108" width="40" height="16" rx="4" />
    <rect x="38" y="148" width="68" height="24" rx="12" fill="currentColor" fillOpacity="0.35" />
    <path d="M64 160l6 6 10-12" />
    {/* Signal bars, crossed out */}
    <path d="M46 234v-8M56 234v-16M66 234v-24" strokeWidth="5" />
    <path d="M36 240l40-34" />
    {/* Dotted hand-off from the phone into the flow */}
    <path d="M120 100C150 100 150 42 180 42" strokeDasharray="2 6" />
    {/* Flow: running, stopped, waiting */}
    <rect x="180" y="20" width="100" height="44" rx="12" fill="currentColor" fillOpacity="0.08" />
    <circle cx="200" cy="42" r="6" />
    <path d="M214 42h50" />
    <path d="M230 64v40" />
    <rect x="180" y="104" width="100" height="44" rx="12" strokeDasharray="5 5" />
    <path d="M224 118v16M240 118v16" strokeWidth="4" />
    <path d="M230 148v40" strokeDasharray="3 5" />
    <g strokeOpacity="0.45">
      <rect x="180" y="188" width="100" height="44" rx="12" />
      <path d="M196 210h68" />
    </g>
  </Art>
);

// Power BI (small tile): a dashboard whose totals do not match, and a slow refresh
const PowerBi = () => (
  <Art viewBox="0 0 240 180">
    <rect x="14" y="20" width="150" height="110" rx="10" fill="currentColor" fillOpacity="0.08" />
    <path d="M36 112V84M56 112V64M76 112V94M96 112V52M116 112V74M136 112V92" strokeWidth="8" />
    <path d="M36 72L56 54 76 76 96 42 116 60 136 46" strokeOpacity="0.6" />
    <circle cx="200" cy="60" r="26" strokeWidth="10" strokeOpacity="0.3" />
    <path d="M200 34a26 26 0 0 1 22.5 13" strokeWidth="10" />
    <path d="M184 132h32M184 146h32M204 124l-12 32" />
    <path d="M52 156a12 12 0 1 1-4-9M52 144v8h-8" />
    <circle cx="74" cy="156" r="2" fill="currentColor" />
    <circle cx="84" cy="156" r="2" fill="currentColor" />
    <circle cx="94" cy="156" r="2" fill="currentColor" />
  </Art>
);

// Copilot & AI agents (small tile): scattered files feeding a patchy answer
const Copilot = () => (
  <Art viewBox="0 0 240 180">
    <g transform="rotate(-14 42 68)">
      <rect x="20" y="40" width="44" height="56" rx="5" />
      <path d="M28 56h28M28 66h28M28 76h18" />
    </g>
    <g transform="rotate(10 72 132)">
      <rect x="50" y="104" width="44" height="56" rx="5" />
      <path d="M58 120h28M58 130h28M58 140h18" />
    </g>
    <g transform="rotate(-4 106 56)">
      <rect x="84" y="28" width="44" height="56" rx="5" />
      <path d="M92 44h28M92 54h28M92 64h18" />
    </g>
    <g strokeDasharray="2 6">
      <path d="M62 90C100 96 110 90 140 86" />
      <path d="M94 124C112 124 124 108 140 100" />
    </g>
    <path
      d="M150 40h66a10 10 0 0 1 10 10v44a10 10 0 0 1-10 10h-40l-16 14v-14h-10a10 10 0 0 1-10-10V50a10 10 0 0 1 10-10z"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path d="M156 58h54M156 70h40" />
    <path d="M156 82h26" strokeDasharray="4 5" />
    <path d="M208 76l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="currentColor" strokeWidth="1.5" />
  </Art>
);

// VBA & legacy macros (small tile): a code window with a warning triangle
const Vba = () => (
  <Art viewBox="0 0 240 180">
    <rect x="20" y="20" width="170" height="130" rx="10" fill="currentColor" fillOpacity="0.08" />
    <path d="M20 44h170" />
    <circle cx="36" cy="32" r="3" fill="currentColor" stroke="none" />
    <circle cx="48" cy="32" r="3" fill="currentColor" stroke="none" />
    <circle cx="60" cy="32" r="3" fill="currentColor" stroke="none" />
    <path d="M36 62h34M76 62h50M48 78h60M48 94h44M98 94h30M36 110h40M36 126h56" />
    <path d="M200 100l30 52h-60z" />
    <path d="M200 120v16M200 144v.01" strokeWidth="3" />
  </Art>
);

// Keyed by the tile ids used in DarwinSupportFixes.jsx
export const fixArt = {
  excel: Excel,
  word: Word,
  access: Access,
  "microsoft-365": Microsoft365,
  powerpoint: PowerPoint,
  "power-platform": PowerPlatform,
  "power-bi": PowerBi,
  copilot: Copilot,
  vba: Vba,
};
