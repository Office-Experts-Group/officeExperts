// app/microsoft-support-and-training-richmond/(svgs)/RichmondDeviceSplit.jsx
// Diagram for the "Day to day" band: the same document opened on a Mac laptop and
// a Windows desktop, with the layout shifting slightly between them.
// Text-only labels (no Apple or Microsoft logos). Colour is currentColor, set by the SCSS.
import React from "react";

const RichmondDeviceSplit = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 520 290"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    role="img"
  >
    <title>
      The same document opened on a Mac and on a Windows computer, with the
      layout shifted slightly between the two
    </title>

    {/* Laptop (left) */}
    <rect x="30" y="50" width="190" height="125" rx="8" />
    <rect x="14" y="184" width="222" height="10" rx="5" />
    {/* Document as it lays out on the laptop: logo and a two-line title */}
    <circle cx="60" cy="82" r="10" />
    <path d="M82 76h88M82 90h58" />
    <path d="M52 118h138M52 134h118M52 150h132" opacity=".55" />

    {/* Desktop monitor (right) */}
    <rect x="300" y="40" width="190" height="135" rx="8" />
    <path d="M395 175v26M365 201h60" />
    {/* The same document, laid out a little differently */}
    <circle cx="330" cy="70" r="8" />
    <path d="M350 70h96" />
    <path d="M322 104h140M322 120h110M322 136h126M322 152h80" opacity=".55" />

    {/* Not-equal sign between the two */}
    <path d="M246 108h28M246 128h28M250 140l20-40" />

    {/* Labels */}
    <text
      x="125"
      y="238"
      textAnchor="middle"
      fill="currentColor"
      stroke="none"
      fontSize="16"
      fontWeight="700"
    >
      Mac
    </text>
    <text
      x="395"
      y="248"
      textAnchor="middle"
      fill="currentColor"
      stroke="none"
      fontSize="16"
      fontWeight="700"
    >
      Windows
    </text>
  </svg>
);

export default RichmondDeviceSplit;
