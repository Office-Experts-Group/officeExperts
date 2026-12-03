// app/microsoft-support-and-training-central-coast-nsw/(svgs)/CentralCoastBrandThread.jsx
import React from "react";

// Original diagram (no Microsoft icons): one set of brand styles feeding four
// everyday files. Colour comes from currentColor, which the parent sets to $accent.

// Shared card frame: a label plus whatever the file looks like inside
const Card = ({ x, y, label, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      width="250"
      height="130"
      rx="12"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="currentColor"
      strokeOpacity="0.28"
    />
    <text x="18" y="32" fontSize="20" fontWeight="700" fill="currentColor">
      {label}
    </text>
    {children}
  </g>
);

const CentralCoastBrandThread = () => (
  <svg
    viewBox="0 0 640 420"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-labelledby="ccBrandThreadTitle"
  >
    <title id="ccBrandThreadTitle">
      One set of brand styles feeding a letter, a slide, a report and an email
      signature
    </title>

    {/* The thread: master styles at the top, connectors down to each file */}
    <path
      d="M320 92V400"
      stroke="currentColor"
      strokeOpacity="0.4"
      strokeWidth="2"
      strokeDasharray="6 6"
    />
    <path
      d="M290 185H350M290 335H350"
      stroke="currentColor"
      strokeOpacity="0.4"
      strokeWidth="2"
    />

    {/* Master styles */}
    <rect
      x="190"
      y="8"
      width="260"
      height="84"
      rx="14"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeOpacity="0.4"
    />
    <circle cx="224" cy="36" r="11" fill="currentColor" />
    <circle cx="254" cy="36" r="11" fill="currentColor" fillOpacity="0.6" />
    <circle cx="284" cy="36" r="11" fill="currentColor" fillOpacity="0.3" />
    <text x="340" y="46" fontSize="30" fontWeight="700" fill="currentColor">
      Aa
    </text>
    <text
      x="320"
      y="78"
      fontSize="17"
      textAnchor="middle"
      fill="currentColor"
    >
      One set of styles
    </text>

    {/* Letter */}
    <Card x={40} y={120} label="Letter">
      <circle cx="222" cy="28" r="10" fill="currentColor" />
      <rect x="18" y="46" width="64" height="7" rx="3.5" fill="currentColor" />
      <rect x="18" y="68" width="214" height="8" rx="4" fill="currentColor" fillOpacity="0.22" />
      <rect x="18" y="86" width="180" height="8" rx="4" fill="currentColor" fillOpacity="0.22" />
      <rect x="18" y="104" width="120" height="8" rx="4" fill="currentColor" fillOpacity="0.22" />
    </Card>

    {/* Slide */}
    <Card x={350} y={120} label="Slide">
      <rect
        x="18"
        y="46"
        width="214"
        height="70"
        rx="6"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.3"
      />
      <rect x="30" y="58" width="70" height="8" rx="4" fill="currentColor" />
      <rect x="30" y="80" width="150" height="7" rx="3.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="30" y="95" width="110" height="7" rx="3.5" fill="currentColor" fillOpacity="0.22" />
    </Card>

    {/* Report header */}
    <Card x={40} y={270} label="Report">
      <rect x="18" y="46" width="64" height="7" rx="3.5" fill="currentColor" />
      <rect x="18" y="64" width="68" height="48" rx="6" fill="currentColor" fillOpacity="0.14" />
      <rect x="92" y="64" width="68" height="48" rx="6" fill="currentColor" fillOpacity="0.14" />
      <rect x="166" y="64" width="66" height="48" rx="6" fill="currentColor" fillOpacity="0.14" />
    </Card>

    {/* Email signature */}
    <Card x={350} y={270} label="Email signature">
      <circle cx="38" cy="76" r="16" fill="currentColor" />
      <rect x="64" y="64" width="150" height="8" rx="4" fill="currentColor" fillOpacity="0.22" />
      <rect x="64" y="82" width="110" height="8" rx="4" fill="currentColor" fillOpacity="0.22" />
      <rect x="18" y="108" width="214" height="3" rx="1.5" fill="currentColor" />
    </Card>
  </svg>
);

export default CentralCoastBrandThread;
