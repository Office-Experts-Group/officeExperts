// app/microsoft-support-and-training-canberra/(svgs)/CanberraSignpost.jsx
// Decorative fork: one starting point, two paths (fix or train vs build or change).
// Colours come from currentColor (set by the parent's CSS); the left path,
// which is this page, is drawn solid and the right path is outlined.
import React from "react";

const CanberraSignpost = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 320 120"
    fill="none"
    aria-hidden="true"
  >
    {/* Trunk and the two branches */}
    <path
      d="M160 112V70C160 46 80 56 80 26"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M160 70C160 46 240 56 240 26"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="2 7"
    />

    {/* Start point */}
    <circle cx="160" cy="112" r="5" fill="currentColor" />

    {/* Left destination: this page (solid) */}
    <circle cx="80" cy="18" r="9" fill="currentColor" />
    <path
      d="M76 18l3 3 5-6"
      stroke="#111820"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Right destination: the consultants page (outlined) */}
    <circle cx="240" cy="18" r="9" stroke="currentColor" strokeWidth="2" />
    <path
      d="M236 18h8M241 14l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default CanberraSignpost;
