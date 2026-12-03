// app/microsoft-support-and-training-canberra/(svgs)/CanberraMacroGate.jsx
// Diagram: a macro policy gate. The unsigned macro is stopped at the wall,
// the signed and reviewed macro passes through the opening and runs.
// Base colour is currentColor (set by the parent); the accent and alert
// colours are hardcoded from globals.scss ($accent-on-dark, $replace-x)
// because a class in the parent's module can't reach inside this file.
import React from "react";

const CanberraMacroGate = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 480 290"
    fill="none"
    role="img"
    aria-labelledby="macroGateTitle"
  >
    <title id="macroGateTitle">
      A macro policy gate: an unsigned macro is blocked, a signed and reviewed
      macro passes through and runs
    </title>

    {/* Policy wall with an opening at the signed macro's height */}
    <rect
      x="225"
      y="34"
      width="18"
      height="106"
      rx="4"
      fill="currentColor"
      opacity="0.22"
    />
    <rect
      x="225"
      y="200"
      width="18"
      height="64"
      rx="4"
      fill="currentColor"
      opacity="0.22"
    />
    <text
      x="234"
      y="22"
      textAnchor="middle"
      fontSize="13"
      fontWeight="700"
      fill="currentColor"
    >
      Macro policy
    </text>

    {/* Unsigned macro: stopped at the wall */}
    <rect
      x="20"
      y="45"
      width="124"
      height="50"
      rx="10"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <text
      x="82"
      y="75"
      textAnchor="middle"
      fontSize="13"
      fill="currentColor"
    >
      Unsigned macro
    </text>
    <path
      d="M144 70H206"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeDasharray="2 6"
    />
    <circle cx="214" cy="70" r="10" fill="#c0392b" />
    <path
      d="M210 66l8 8M218 66l-8 8"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <text
      x="176"
      y="104"
      textAnchor="middle"
      fontSize="12"
      fill="#c0392b"
      fontWeight="700"
    >
      Blocked
    </text>

    {/* Signed and reviewed macro: passes through */}
    <rect
      x="20"
      y="145"
      width="124"
      height="50"
      rx="10"
      stroke="#6fc3e8"
      strokeWidth="1.8"
    />
    <text
      x="82"
      y="175"
      textAnchor="middle"
      fontSize="13"
      fill="currentColor"
    >
      Signed macro
    </text>
    <path
      d="M144 170H322"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M312 162l10 8-10 8"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x="234"
      y="190"
      textAnchor="middle"
      fontSize="11"
      fill="currentColor"
      opacity="0.8"
    >
      reviewed
    </text>

    {/* Result: the tool runs */}
    <rect x="330" y="145" width="130" height="50" rx="10" fill="#6fc3e8" />
    <text
      x="395"
      y="175"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#111820"
    >
      Tool runs
    </text>
  </svg>
);

export default CanberraMacroGate;
