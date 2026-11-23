// /app/blog/why-dropbox-fails-with-access-databases/(svgs)/SplitSvg.jsx
// Split database: each user keeps their own Access front end, all linked to one back end.
// Hex values and the tokens they match:
//   #046999 $accent, #e8f4fa $accent-light, #6fc3e8 $accent-on-dark, #0d1b2a $text-primary,
//   #4a5568 $text-secondary, #f7f8f9 $light-bg, #e3e8ec $line, #ffffff $white.
import React from "react";

const FrontEnd = ({ y, label }) => (
  <g transform={`translate(20 ${y})`}>
    <rect
      x="0"
      y="0"
      width="214"
      height="78"
      rx="10"
      fill="#ffffff"
      stroke="#046999"
      strokeWidth="2"
    />
    <path
      d="M0 10a10 10 0 0 1 10-10h194a10 10 0 0 1 10 10v12H0z"
      fill="#e8f4fa"
    />
    <circle cx="16" cy="11" r="3.5" fill="#046999" opacity="0.4" />
    <circle cx="28" cy="11" r="3.5" fill="#046999" opacity="0.4" />
    <circle cx="40" cy="11" r="3.5" fill="#046999" opacity="0.4" />
    <text x="54" y="16" fontSize="14" fontWeight="700" fill="#0d1b2a">
      {label}
    </text>
    <rect x="14" y="34" width="110" height="9" rx="3" fill="#e3e8ec" />
    <rect x="14" y="50" width="76" height="9" rx="3" fill="#e3e8ec" />
    <rect x="132" y="34" width="68" height="25" rx="4" fill="#046999" />
    <rect
      x="144"
      y="43"
      width="44"
      height="7"
      rx="3"
      fill="#ffffff"
      opacity="0.85"
    />
    <rect x="14" y="64" width="90" height="5" rx="2.5" fill="#e8f4fa" />
  </g>
);

export default function SplitSvg() {
  return (
    <svg
      viewBox="0 0 640 330"
      role="img"
      aria-labelledby="dbx-split-title dbx-split-desc"
      fontFamily="aptos"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="dbx-split-title">
        Split Access database: front ends and one shared back end
      </title>
      <desc id="dbx-split-desc">
        Three staff each have their own Access front end with forms and reports.
        All three link to one database back end that holds the tables and data,
        with row-level locking and scheduled backups.
      </desc>

      <defs>
        <marker
          id="dbx-split-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path d="M1 1L9 5L1 9z" fill="#046999" />
        </marker>
      </defs>

      <text x="20" y="22" fontSize="16" fontWeight="700" fill="#0d1b2a">
        Front end (Access)
      </text>
      <text x="418" y="22" fontSize="16" fontWeight="700" fill="#0d1b2a">
        Back end (database server)
      </text>

      <FrontEnd y={36} label="Staff 1 copy" />
      <FrontEnd y={126} label="Staff 2 copy" />
      <FrontEnd y={216} label="Staff 3 copy" />

      <path
        d="M236 75C300 75 330 130 408 160"
        fill="none"
        stroke="#046999"
        strokeWidth="2"
        markerEnd="url(#dbx-split-arrow)"
      />
      <path
        d="M236 165H408"
        fill="none"
        stroke="#046999"
        strokeWidth="2"
        markerEnd="url(#dbx-split-arrow)"
      />
      <path
        d="M236 255C300 255 330 200 408 170"
        fill="none"
        stroke="#046999"
        strokeWidth="2"
        markerEnd="url(#dbx-split-arrow)"
      />

      <rect
        x="262"
        y="148"
        width="116"
        height="32"
        rx="16"
        fill="#ffffff"
        stroke="#046999"
        strokeWidth="2"
      />
      <text
        x="320"
        y="169"
        fontSize="14"
        fontWeight="700"
        fill="#046999"
        textAnchor="middle"
      >
        Linked tables
      </text>

      <g transform="translate(418 46)">
        <path d="M0 24V150A100 24 0 0 0 200 150V24" fill="#046999" />
        <path
          d="M0 70A100 24 0 0 0 200 70"
          fill="none"
          stroke="#6fc3e8"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        <path
          d="M0 116A100 24 0 0 0 200 116"
          fill="none"
          stroke="#6fc3e8"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        <ellipse
          cx="100"
          cy="24"
          rx="100"
          ry="24"
          fill="#e8f4fa"
          stroke="#046999"
          strokeWidth="2"
        />
        <rect
          x="60"
          y="18"
          width="80"
          height="7"
          rx="3.5"
          fill="#046999"
          opacity="0.4"
        />
        <text
          x="100"
          y="123"
          fontSize="16"
          fontWeight="700"
          fill="#ffffff"
          textAnchor="middle"
        >
          Tables and data
        </text>
      </g>

      <rect
        x="418"
        y="244"
        width="200"
        height="30"
        rx="15"
        fill="#e8f4fa"
        stroke="#046999"
        strokeOpacity="0.4"
      />
      <text x="518" y="264" fontSize="14" fill="#0d1b2a" textAnchor="middle">
        Row-level locking
      </text>
      <rect
        x="418"
        y="284"
        width="200"
        height="30"
        rx="15"
        fill="#e8f4fa"
        stroke="#046999"
        strokeOpacity="0.4"
      />
      <text x="518" y="304" fontSize="14" fill="#0d1b2a" textAnchor="middle">
        Scheduled backups
      </text>
    </svg>
  );
}
