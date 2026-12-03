// app/microsoft-support-and-training-northern-rivers-nsw/(svgs)/NorthernRiversSupportDesk.jsx
// Large intro illustration, no text: a spreadsheet window and a document window
// stacked together, with a "fixed" tick badge, a settings gear and a chat bubble.
// Colour comes from the parent via currentColor (the accent). Hex values are
// globals.scss tokens, noted beside each, used where currentColor can't reach.
import React from "react";

const WHITE = "#ffffff"; // $white
const DARK = "#111820"; // $dark-bg

const NorthernRiversSupportDesk = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 520 440"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    {/* ── Back window: a spreadsheet with one broken cell ── */}
    <rect
      x="30"
      y="50"
      width="310"
      height="220"
      rx="16"
      fill={WHITE}
      stroke="currentColor"
      strokeWidth="3"
    />
    <rect x="31" y="92" width="308" height="36" fill="currentColor" fillOpacity="0.15" />
    <path
      d="M30 92 H340 M30 128 H340 M30 164 H340 M30 200 H340 M30 236 H340 M110 92 V270 M190 92 V270 M270 92 V270"
      stroke="currentColor"
      strokeWidth="2"
      strokeOpacity="0.35"
    />
    <circle cx="54" cy="71" r="6" fill="currentColor" />
    <circle cx="74" cy="71" r="6" fill="currentColor" fillOpacity="0.5" />
    <circle cx="94" cy="71" r="6" fill="currentColor" fillOpacity="0.25" />
    {/* The broken cell */}
    <rect
      x="190"
      y="164"
      width="80"
      height="36"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="3"
      strokeDasharray="6 6"
    />

    {/* ── Front window: a document ── */}
    <rect
      x="210"
      y="130"
      width="250"
      height="260"
      rx="16"
      fill={WHITE}
      stroke="currentColor"
      strokeWidth="3"
    />
    <path d="M210 172 H460" stroke="currentColor" strokeWidth="3" />
    <circle cx="234" cy="151" r="6" fill="currentColor" />
    <circle cx="254" cy="151" r="6" fill="currentColor" fillOpacity="0.5" />
    <circle cx="274" cy="151" r="6" fill="currentColor" fillOpacity="0.25" />
    <rect x="234" y="196" width="120" height="14" rx="7" fill="currentColor" />
    <g fill="currentColor" fillOpacity="0.25">
      <rect x="234" y="226" width="196" height="8" rx="4" />
      <rect x="234" y="246" width="170" height="8" rx="4" />
      <rect x="234" y="266" width="196" height="8" rx="4" />
      <rect x="234" y="286" width="140" height="8" rx="4" />
      <rect x="234" y="320" width="90" height="50" rx="8" fillOpacity="0.15" />
      <rect x="340" y="326" width="90" height="8" rx="4" />
      <rect x="340" y="346" width="70" height="8" rx="4" />
    </g>

    {/* ── "Fixed" tick badge ── */}
    <circle cx="110" cy="320" r="46" fill="currentColor" stroke={WHITE} strokeWidth="6" />
    <path
      d="M90 320 L104 334 L130 304"
      stroke={WHITE}
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* ── Gear ── */}
    <path
      d="M480 100 H490 M468 128 L475 135 M440 140 V150 M412 128 L405 135 M400 100 H390 M412 72 L405 65 M440 60 V50 M468 72 L475 65"
      stroke={DARK}
      strokeWidth="9"
      strokeLinecap="round"
    />
    <circle cx="440" cy="100" r="40" fill={DARK} />
    <circle cx="440" cy="100" r="14" stroke="#6fc3e8" strokeWidth="4" /> {/* $accent-on-dark */}

    {/* ── Chat bubble ── */}
    <rect x="410" y="300" width="100" height="60" rx="16" fill="currentColor" stroke={WHITE} strokeWidth="5" />
    <path d="M432 358 L424 380 L456 358 Z" fill="currentColor" />
    <circle cx="440" cy="330" r="5" fill={WHITE} />
    <circle cx="460" cy="330" r="5" fill={WHITE} />
    <circle cx="480" cy="330" r="5" fill={WHITE} />
  </svg>
);

export default NorthernRiversSupportDesk;
