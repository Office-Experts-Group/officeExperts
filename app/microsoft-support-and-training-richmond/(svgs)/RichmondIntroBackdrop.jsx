// app/microsoft-support-and-training-richmond/(svgs)/RichmondIntroBackdrop.jsx
// Decorative backdrop for the intro: tangled lines on the left settle into tidy,
// parallel lines on the right. Colour comes from currentColor (set in the SCSS).
import React from "react";

const RichmondIntroBackdrop = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 1200 420"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
  >
    {/* Five tangled strands that straighten out at x = 640 */}
    <path d="M0 150 C 90 40, 170 260, 260 150 S 430 40, 520 130 S 600 110, 640 110 H1160" />
    <path d="M0 230 C 100 340, 180 120, 280 240 S 440 330, 530 200 S 600 160, 640 160 H1160" />
    <path d="M0 300 C 110 200, 200 380, 300 290 S 450 150, 540 250 S 600 210, 640 210 H1160" />
    <path d="M0 90 C 80 180, 190 20, 290 100 S 440 260, 520 270 S 600 260, 640 260 H1160" />
    <path d="M0 360 C 120 300, 190 330, 310 350 S 470 330, 540 330 S 610 310, 640 310 H1160" />

    {/* End nodes: every strand arrives somewhere */}
    <circle cx="1160" cy="110" r="6" />
    <circle cx="1160" cy="160" r="6" />
    <circle cx="1160" cy="210" r="6" />
    <circle cx="1160" cy="260" r="6" />
    <circle cx="1160" cy="310" r="6" />
  </svg>
);

export default RichmondIntroBackdrop;
