// app/microsoft-support-and-training-wollongong/(svgs)/WollongongSupportTileArt.jsx
import React from "react";

// One drawing per tile in the Fixes bento grid, keyed by tile id (the same id the grid
// uses for its area names). Each is one-colour line art: the tile's stylesheet sets the
// colour and the low opacity, so the drawings stay a quiet backdrop in the corner.
// preserveAspectRatio pins every drawing to the tile's bottom-right corner.
//
// Shapes are sized to the tile they live in:
//   access  - large (featured tile, spans two columns and two rows)
//   ppt, bi, m365, copilot - wide (span two columns)
//   legacy  - full-width band
//   excel, word, apps, automate - single-column tiles
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  preserveAspectRatio: "xMaxYMax meet",
  "aria-hidden": "true",
  focusable: "false",
};

// Soft fill used to give shapes some weight without a second colour
const soft = { fill: "currentColor", fillOpacity: 0.2, stroke: "none" };

// ── Access: a database close to full, then split into data and a web front end ──
const AccessArt = () => (
  <svg viewBox="0 0 420 320" {...base}>
    {/* The full database, with its level near the top */}
    <path d="M40 100 V250 A70 18 0 0 0 180 250 V100 Z" {...soft} />
    <ellipse cx="110" cy="100" rx="70" ry="18" {...soft} fillOpacity="0.3" />
    <ellipse cx="110" cy="60" rx="70" ry="18" />
    <path d="M40 60 V250 A70 18 0 0 0 180 250 V60" />
    {/* The ceiling it is heading for */}
    <path d="M16 72 H206" strokeDasharray="7 8" />
    {/* Arrow to the split version */}
    <path d="M206 160 H248 M238 150 L250 160 L238 170" />
    {/* Data on its own (SQL Server style) */}
    <ellipse cx="320" cy="96" rx="44" ry="12" />
    <path d="M276 96 V176 A44 12 0 0 0 364 176 V96" />
    <path d="M276 126 A44 12 0 0 0 364 126 M276 152 A44 12 0 0 0 364 152" />
    {/* Web front end reading it */}
    <path d="M320 188 V210" />
    <rect x="262" y="210" width="130" height="80" rx="10" />
    <path d="M262 232 H392 M278 250 H358 M278 266 H336" />
    <circle cx="275" cy="221" r="2.5" fill="currentColor" stroke="none" />
    <circle cx="286" cy="221" r="2.5" fill="currentColor" stroke="none" />
  </svg>
);

// ── Excel: one grid, two people editing the same cells ──
const ExcelArt = () => (
  <svg viewBox="0 0 240 200" {...base}>
    <rect x="20" y="30" width="200" height="140" rx="10" />
    <path d="M20 65 H220 M20 100 H220 M20 135 H220 M70 30 V170 M120 30 V170 M170 30 V170" />
    <path d="M30 30 H210 A10 10 0 0 1 220 40 V65 H20 V40 A10 10 0 0 1 30 30 Z" {...soft} />
    {/* Two overlapping selections: the second edit lands on top of the first */}
    <rect x="70" y="65" width="50" height="35" {...soft} fillOpacity="0.3" />
    <rect x="95" y="82" width="50" height="35" strokeDasharray="5 5" />
    <path
      d="M0 0 L0 17 L4.5 13 L8 21 L11.5 19.5 L8 12 L14 12 Z"
      transform="translate(104 90)"
      fill="currentColor"
    />
    <path
      d="M0 0 L0 17 L4.5 13 L8 21 L11.5 19.5 L8 12 L14 12 Z"
      transform="translate(134 106)"
      fill="currentColor"
      fillOpacity="0.5"
    />
  </svg>
);

// ── Word: a letter with merge fields, cut off from its data ──
const WordArt = () => (
  <svg viewBox="0 0 240 200" {...base}>
    <path d="M25 25 H105 L130 50 V170 H25 Z" />
    <path d="M105 25 V50 H130" />
    <path d="M40 72 H114 M40 90 H114 M40 108 H92" />
    {/* A merge field chip with its angle brackets */}
    <rect x="40" y="124" width="62" height="20" rx="10" {...soft} />
    <path d="M52 129 L46 134 L52 139 M90 129 L96 134 L90 139" />
    <path d="M60 134 H82" />
    {/* The data it should be reading, with the link broken */}
    <rect x="155" y="95" width="70" height="75" rx="8" />
    <path d="M155 120 H225 M155 145 H225 M190 95 V170" />
    <path d="M102 134 H122 M138 134 H155" />
    <path d="M124 124 L136 144" />
  </svg>
);

// ── PowerPoint and Outlook: a slide that changes between screens, plus an envelope ──
const PptArt = () => (
  <svg viewBox="0 0 400 170" {...base}>
    {/* The slide as built */}
    <rect x="20" y="16" width="150" height="96" rx="8" />
    <path d="M36 38 H112 M36 56 H140 M36 72 H120" />
    <rect x="118" y="76" width="36" height="24" rx="4" {...soft} />
    <path d="M10 124 H180" />
    {/* Arrow to the other screen */}
    <path d="M184 64 H222 M212 54 L224 64 L212 74" />
    {/* The same slide on a different machine: shifted, with a missing-font box */}
    <rect x="232" y="16" width="150" height="96" rx="8" />
    <path d="M250 42 H322 M246 62 H356 M250 80 H306" />
    <rect x="316" y="78" width="36" height="24" rx="4" strokeDasharray="4 5" />
    {/* Outlook cue: an envelope */}
    <rect x="300" y="128" width="62" height="36" rx="6" />
    <path d="M302 132 L331 152 L360 132" />
  </svg>
);

// ── Power Apps: a phone whose list no longer matches its source ──
const AppsArt = () => (
  <svg viewBox="0 0 240 200" {...base}>
    <rect x="20" y="20" width="92" height="165" rx="16" />
    <path d="M52 34 H80" />
    <rect x="32" y="52" width="68" height="26" rx="6" {...soft} />
    <rect x="32" y="88" width="68" height="26" rx="6" />
    <rect x="32" y="124" width="68" height="26" rx="6" />
    {/* The list behind it, with a renamed column and a broken link */}
    <rect x="150" y="60" width="75" height="95" rx="8" />
    <path d="M150 86 H225 M188 60 V155 M150 112 H225 M150 134 H225" />
    <path d="M188 60 H225 V86 H188 Z" {...soft} fillOpacity="0.3" />
    <path d="M112 102 H124 M138 102 H150" />
    <path d="M124 94 L137 110" />
  </svg>
);

// ── Power Automate: runs queue up at a narrow gate ──
const AutomateArt = () => (
  <svg viewBox="0 0 240 200" {...base}>
    {/* The queue */}
    <rect x="16" y="82" width="20" height="20" rx="4" {...soft} fillOpacity="0.3" />
    <rect x="42" y="82" width="20" height="20" rx="4" {...soft} fillOpacity="0.3" />
    <rect x="68" y="82" width="20" height="20" rx="4" {...soft} fillOpacity="0.3" />
    <rect x="16" y="108" width="20" height="20" rx="4" {...soft} fillOpacity="0.3" />
    <rect x="42" y="108" width="20" height="20" rx="4" {...soft} fillOpacity="0.3" />
    <rect x="16" y="134" width="20" height="20" rx="4" {...soft} fillOpacity="0.3" />
    {/* The gate */}
    <path d="M100 70 H170 L146 112 V152 H124 V112 Z" />
    {/* One run making it through */}
    <rect x="125" y="166" width="20" height="20" rx="4" />
    {/* A clock for the delay */}
    <circle cx="200" cy="44" r="22" />
    <path d="M200 44 V30 M200 44 L210 52" />
  </svg>
);

// ── Power BI: twelve months, with the year starting in July ──
const heights = [58, 72, 50, 84, 66, 92, 54, 76, 88, 62, 80, 96];

const BiArt = () => (
  <svg viewBox="0 0 400 170" {...base}>
    <path d="M14 142 H386" />
    {heights.map((height, index) => (
      <rect
        key={index}
        x={24 + index * 30}
        y={142 - height}
        width="18"
        height={height}
        rx="4"
        {...soft}
        fillOpacity={index < 6 ? 0.18 : 0.38}
      />
    ))}
    {/* The financial year as one bracket over all twelve bars */}
    <path d="M24 26 V16 H360 V26" />
    {/* A calendar-year boundary that does not line up with it */}
    <path d="M204 34 V142" strokeDasharray="6 7" />
    <path d="M168 152 V160 H240 V152" />
  </svg>
);

// ── Microsoft 365: a shared site, a door, and a guest who never leaves ──
const M365Art = () => (
  <svg viewBox="0 0 400 170" {...base}>
    {/* The site and its files */}
    <rect x="20" y="30" width="136" height="110" rx="12" />
    <path d="M20 56 H156" />
    <rect x="34" y="68" width="60" height="14" rx="4" {...soft} />
    <rect x="34" y="90" width="82" height="14" rx="4" {...soft} />
    <rect x="34" y="112" width="48" height="14" rx="4" {...soft} />
    {/* The door */}
    <path d="M156 84 V124 H172 V84" />
    {/* The guest, still connected */}
    <path d="M172 104 H222" strokeDasharray="6 7" />
    <circle cx="246" cy="80" r="15" />
    <path d="M218 138 A28 28 0 0 1 274 138" />
    {/* The clock that was never set */}
    <path d="M274 104 H304" strokeDasharray="6 7" />
    <circle cx="334" cy="104" r="26" />
    <path d="M334 104 V86 M334 104 L346 112" />
  </svg>
);

// ── Copilot and agents: documents in, an agent, a checked answer out ──
const CopilotArt = () => (
  <svg viewBox="0 0 400 170" {...base}>
    {/* Source documents, stacked */}
    <path d="M16 44 H58 V102 H16 Z" />
    <path d="M32 58 H74 V116 H32 Z" {...soft} fillOpacity="0.25" />
    <path d="M32 58 H74 V116 H32 Z" />
    <path d="M48 72 H90 V130 H48 Z" />
    <path d="M58 88 H80 M58 100 H76" />
    {/* Into the agent */}
    <path d="M100 88 H132 M122 78 L134 88 L122 98" />
    <path d="M168 50 L196 66 V100 L168 116 L140 100 V66 Z" />
    <path
      d="M168 66 L172 80 L186 84 L172 88 L168 102 L164 88 L150 84 L164 80 Z"
      fill="currentColor"
      fillOpacity="0.35"
    />
    {/* Out to a checked answer */}
    <path d="M204 88 H236 M226 78 L238 88 L226 98" />
    <rect x="246" y="38" width="138" height="96" rx="10" />
    <path d="M262 62 H350 M262 80 H336 M262 98 H318" />
    <circle cx="366" cy="56" r="8" {...soft} fillOpacity="0.4" />
    <circle cx="362" cy="116" r="12" />
    <path d="M356 116 L361 121 L369 111" />
  </svg>
);

// ── VBA and legacy: keystrokes into another system versus a proper connection ──
const LegacyArt = () => (
  <svg viewBox="0 0 800 130" {...base}>
    {/* A macro typing, as a keyboard */}
    <rect x="20" y="40" width="220" height="70" rx="10" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
      <rect key={`a${key}`} x={34 + key * 25} y="52" width="18" height="12" rx="3" {...soft} fillOpacity="0.3" />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((key) => (
      <rect key={`b${key}`} x={44 + key * 25} y="70" width="18" height="12" rx="3" {...soft} fillOpacity="0.3" />
    ))}
    <rect x="72" y="90" width="110" height="10" rx="4" {...soft} fillOpacity="0.3" />
    {/* Typing into a screen it cannot see */}
    <path d="M250 75 H300 M290 65 L302 75 L290 85" strokeDasharray="6 7" />
    <rect x="312" y="22" width="170" height="92" rx="10" />
    <path d="M312 46 H482" />
    <rect x="330" y="58" width="134" height="14" rx="4" {...soft} />
    <rect x="330" y="82" width="92" height="14" rx="4" />
    {/* The supported route: a clean connection into the data */}
    <path d="M494 68 H566" />
    <rect x="566" y="54" width="30" height="28" rx="6" />
    <path d="M596 61 H610 M596 75 H610" />
    <path d="M610 68 H640" />
    <ellipse cx="690" cy="40" rx="46" ry="12" />
    <path d="M644 40 V94 A46 12 0 0 0 736 94 V40" />
    <path d="M644 68 A46 12 0 0 0 736 68" />
  </svg>
);

export const tileArt = {
  access: AccessArt,
  excel: ExcelArt,
  word: WordArt,
  ppt: PptArt,
  apps: AppsArt,
  automate: AutomateArt,
  bi: BiArt,
  m365: M365Art,
  copilot: CopilotArt,
  legacy: LegacyArt,
};
