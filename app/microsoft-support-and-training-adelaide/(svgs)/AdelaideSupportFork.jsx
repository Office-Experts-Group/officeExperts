// app/microsoft-support-and-training-adelaide/(svgs)/AdelaideSupportFork.jsx
// Decorative fork: one trunk splitting into a "fix & train" branch (this page,
// highlighted) and a "design & build" branch (the consultants page).
// Base strokes use currentColor (set by the parent's className); the
// highlighted branch uses $accent-on-dark (#6fc3e8), as it sits on a dark card.
import React from "react";

const AdelaideSupportFork = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 300 190"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Trunk */}
    <path
      d="M150 182V118"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />

    {/* Project branch (muted) */}
    <path
      d="M150 118C150 82 205 70 232 44"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray="2 12"
    />
    <circle cx="240" cy="36" r="9" stroke="currentColor" strokeWidth="3" />

    {/* Support branch (this page, highlighted) */}
    <path
      d="M150 118C150 82 95 70 68 44"
      stroke="#6fc3e8"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <circle cx="60" cy="36" r="11" fill="#6fc3e8" />
    <path
      d="M55 36l4 4 7-8"
      stroke="#111820"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Junction marker */}
    <circle cx="150" cy="118" r="6" fill="currentColor" />

    {/* Branch labels */}
    <text
      x="60"
      y="12"
      textAnchor="middle"
      fontSize="11"
      fontWeight="700"
      letterSpacing="1.5"
      fill="#6fc3e8"
    >
      FIX &amp; TRAIN
    </text>
    <text
      x="240"
      y="12"
      textAnchor="middle"
      fontSize="11"
      fontWeight="700"
      letterSpacing="1.5"
      fill="currentColor"
    >
      DESIGN &amp; BUILD
    </text>
  </svg>
);

export default AdelaideSupportFork;
