// app/microsoft-support-and-training-darwin/(svgs)/DarwinFileWeight.jsx
// Illustration: a heavy file made of pictures, old formatting and cached data
// (before) trimmed to just its content, with the data read from a source (after).
// Bar lengths are illustrative, not measurements. Designed for a dark panel.
// Hex values come from globals.scss: #6fc3e8 = $accent-on-dark.
import React from "react";

const DarwinFileWeight = () => (
  <svg
    viewBox="0 0 460 270"
    role="img"
    xmlns="http://www.w3.org/2000/svg"
    fontFamily="inherit"
  >
    <title>
      A heavy file made mostly of pictures, old formatting and cached data,
      trimmed down to its content and linked to its source data
    </title>

    <defs>
      {/* Rounds the ends of the segmented "before" bar */}
      <clipPath id="darwin-weight-before">
        <rect x="0" y="36" width="440" height="36" rx="10" />
      </clipPath>
    </defs>

    {/* ── Before ── */}
    <text x="0" y="24" fill="#ffffff" fontSize="13" fontWeight="700">
      Before
    </text>
    <g clipPath="url(#darwin-weight-before)">
      <rect x="0" y="36" width="190" height="36" fill="rgba(255,255,255,0.35)" />
      <rect x="190" y="36" width="110" height="36" fill="rgba(255,255,255,0.22)" />
      <rect x="300" y="36" width="90" height="36" fill="rgba(255,255,255,0.14)" />
      <rect x="390" y="36" width="50" height="36" fill="#6fc3e8" />
    </g>
    <g fontSize="10.5" fill="rgba(255,255,255,0.65)">
      <text x="0" y="92">Pasted pictures</text>
      <text x="190" y="92">Old formatting</text>
      <text x="300" y="92">Cached data</text>
    </g>
    <text x="390" y="92" fontSize="10.5" fill="#6fc3e8">
      Content
    </text>

    {/* ── Trim step ── */}
    <g fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M220 112v34" />
      <path d="M212 138l8 8 8-8" />
    </g>
    <text x="240" y="134" fill="rgba(255,255,255,0.75)" fontSize="11">
      Trim and relink
    </text>

    {/* ── After ── */}
    <text x="0" y="178" fill="#ffffff" fontSize="13" fontWeight="700">
      After
    </text>
    <rect x="0" y="190" width="50" height="36" rx="10" fill="#6fc3e8" />
    <text x="0" y="246" fontSize="10.5" fill="#6fc3e8">
      Content
    </text>

    {/* Dashed link from the small file to its source data */}
    <path
      d="M56 208H352"
      stroke="rgba(255,255,255,0.35)"
      strokeWidth="2"
      strokeDasharray="6 5"
      fill="none"
    />

    {/* Database cylinder: the data stays at the source */}
    <g
      fill="rgba(255,255,255,0.08)"
      stroke="#6fc3e8"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M360 196v36a30 8 0 0 0 60 0v-36" />
      <ellipse cx="390" cy="196" rx="30" ry="8" />
    </g>
    <text x="390" y="256" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="10.5">
      Source data
    </text>
  </svg>
);

export default DarwinFileWeight;
