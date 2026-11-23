// /app/blog/why-dropbox-fails-with-access-databases/(svgs)/HeroSvg.jsx
// Hero illustration: a synced file clashing (before) becomes a real database back end (after).
// Sits directly on the dark hero background. Hex values and the tokens they match:
//   #111820 $dark-bg, #18232e $dark-surface, #1a2a3a $dark-mid, #6fc3e8 $accent-on-dark,
//   #ffffff $white, #ffffffbf $eyebrow-on-dark. #f5b5a8 / #e5604f are tiny warning accents (not tokens).
// flowClass and liveClass come from the page module, which animates them
// only inside prefers-reduced-motion: no-preference.
import React from "react";

const Laptop = ({ x, y, label, bright }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      x="10"
      y="0"
      width="120"
      height="76"
      rx="8"
      fill="#18232e"
      stroke="#6fc3e8"
      strokeOpacity={bright ? 0.9 : 0.55}
      strokeWidth="2"
    />
    <rect x="0" y="78" width="140" height="9" rx="4.5" fill="#1a2a3a" />
    <rect x="52" y="78" width="36" height="4" rx="2" fill="#111820" />
    {bright ? (
      <>
        <rect
          x="22"
          y="12"
          width="96"
          height="9"
          rx="3"
          fill="#6fc3e8"
          opacity="0.7"
        />
        <rect
          x="22"
          y="28"
          width="44"
          height="7"
          rx="3"
          fill="#ffffff"
          opacity="0.28"
        />
        <rect
          x="70"
          y="28"
          width="48"
          height="7"
          rx="3"
          fill="#ffffff"
          opacity="0.2"
        />
        <rect
          x="22"
          y="40"
          width="44"
          height="7"
          rx="3"
          fill="#ffffff"
          opacity="0.2"
        />
        <rect
          x="70"
          y="40"
          width="48"
          height="7"
          rx="3"
          fill="#ffffff"
          opacity="0.28"
        />
        <rect x="22" y="56" width="34" height="11" rx="3" fill="#6fc3e8" />
      </>
    ) : (
      <>
        <rect
          x="22"
          y="12"
          width="96"
          height="9"
          rx="3"
          fill="#6fc3e8"
          opacity="0.45"
        />
        <rect
          x="22"
          y="28"
          width="96"
          height="7"
          rx="2"
          fill="#ffffff"
          opacity="0.22"
        />
        <rect
          x="22"
          y="40"
          width="96"
          height="7"
          rx="2"
          fill="#ffffff"
          opacity="0.14"
        />
        <rect
          x="22"
          y="52"
          width="96"
          height="7"
          rx="2"
          fill="#ffffff"
          opacity="0.22"
        />
        <path
          d="M22 66h60"
          stroke="#f5b5a8"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      </>
    )}
    <text
      x="70"
      y="114"
      fontSize="14"
      fill="#ffffff"
      fillOpacity="0.85"
      textAnchor="middle"
    >
      {label}
    </text>
  </g>
);

const FileShape = ({ x, y, label, bad }) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d="M0 6a6 6 0 0 1 6-6h38l20 20v32a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z"
      fill={bad ? "#2a2028" : "#18232e"}
      stroke={bad ? "#f5b5a8" : "#6fc3e8"}
      strokeWidth="2"
      strokeDasharray={bad ? "5 4" : undefined}
    />
    <path
      d="M44 0v20h20"
      fill="none"
      stroke={bad ? "#f5b5a8" : "#6fc3e8"}
      strokeWidth="2"
    />
    <text
      x="32"
      y="44"
      fontSize="14"
      fill={bad ? "#f5b5a8" : "#ffffff"}
      textAnchor="middle"
    >
      {label}
    </text>
    {bad && (
      <g>
        <circle cx="60" cy="4" r="10" fill="#e5604f" />
        <rect x="58.5" y="-2" width="3" height="7" rx="1.5" fill="#ffffff" />
        <circle cx="60" cy="8.5" r="1.7" fill="#ffffff" />
      </g>
    )}
  </g>
);

export default function HeroSvg({ flowClass = "", liveClass = "" }) {
  return (
    <svg
      viewBox="0 0 520 520"
      role="img"
      aria-labelledby="dbx-hero-title dbx-hero-desc"
      fontFamily="aptos"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="dbx-hero-title">
        From a synced Access file to a real database back end
      </title>
      <desc id="dbx-hero-desc">
        Top: two staff laptops save to one Access file in a sync folder, which
        produces conflicted copies. Bottom: the data moves to a database back
        end that both laptops connect to safely.
      </desc>

      <defs>
        <marker
          id="dbx-hero-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path d="M1 1L9 5L1 9z" fill="#6fc3e8" />
        </marker>
      </defs>

      <text
        x="20"
        y="28"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1.5"
        fill="#ffffff"
        fillOpacity="0.75"
      >
        BEFORE: ONE FILE, SYNCED
      </text>

      <Laptop x={20} y={50} label="Staff A" />
      <Laptop x={360} y={50} label="Staff B" />

      <path
        d="M212 124C186 124 182 92 208 88C206 62 240 52 258 70C272 48 312 56 312 82C338 82 344 124 314 124Z"
        fill="#1a2a3a"
        stroke="#6fc3e8"
        strokeWidth="2"
      />
      <text x="260" y="106" fontSize="14" fill="#ffffff" textAnchor="middle">
        Sync folder
      </text>

      <path
        className={flowClass}
        d="M150 88C172 88 180 96 198 100"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeDasharray="6 8"
        markerEnd="url(#dbx-hero-arrow)"
      />
      <path
        className={flowClass}
        d="M370 88C348 88 340 96 324 100"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeDasharray="6 8"
        markerEnd="url(#dbx-hero-arrow)"
      />

      <FileShape x={158} y={150} label=".accdb" />
      <FileShape x={228} y={150} label="copy" bad />
      <FileShape x={298} y={150} label="copy" bad />
      <text x="260" y="234" fontSize="14" fill="#f5b5a8" textAnchor="middle">
        Edits can’t merge, so conflicted copies appear
      </text>

      <path
        d="M260 250V292"
        stroke="#6fc3e8"
        strokeWidth="2"
        fill="none"
        markerEnd="url(#dbx-hero-arrow)"
      />
      <rect
        x="278"
        y="256"
        width="162"
        height="30"
        rx="15"
        fill="#6fc3e8"
        fillOpacity="0.14"
        stroke="#6fc3e8"
        strokeOpacity="0.5"
      />
      <text
        x="359"
        y="276"
        fontSize="14"
        fontWeight="700"
        fill="#6fc3e8"
        textAnchor="middle"
      >
        Move the back end
      </text>

      <text
        x="20"
        y="328"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1.5"
        fill="#ffffff"
        fillOpacity="0.75"
      >
        AFTER: A REAL DATABASE BACK END
      </text>

      <Laptop x={20} y={346} label="Staff A" bright />
      <Laptop x={360} y={346} label="Staff B" bright />

      <g transform="translate(205 348)">
        <path
          d="M0 14V86A55 14 0 0 0 110 86V14"
          fill="#18232e"
          stroke="#6fc3e8"
          strokeWidth="2"
        />
        <path
          d="M0 42A55 14 0 0 0 110 42"
          fill="none"
          stroke="#6fc3e8"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        <path
          d="M0 64A55 14 0 0 0 110 64"
          fill="none"
          stroke="#6fc3e8"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        <ellipse
          cx="55"
          cy="14"
          rx="55"
          ry="14"
          fill="#1a2a3a"
          stroke="#6fc3e8"
          strokeWidth="2"
        />
        <circle className={liveClass} cx="88" cy="14" r="4.5" fill="#6fc3e8" />
        <rect
          x="28"
          y="10"
          width="40"
          height="5"
          rx="2.5"
          fill="#ffffff"
          opacity="0.3"
        />
      </g>
      <text
        x="260"
        y="468"
        fontSize="14"
        fill="#ffffff"
        fillOpacity="0.85"
        textAnchor="middle"
      >
        SQL back end
      </text>

      <path
        className={flowClass}
        d="M150 392H203"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeDasharray="6 8"
        markerEnd="url(#dbx-hero-arrow)"
      />
      <path
        className={flowClass}
        d="M370 392H317"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeDasharray="6 8"
        markerEnd="url(#dbx-hero-arrow)"
      />

      <text
        x="260"
        y="500"
        fontSize="14"
        fill="#ffffff"
        fillOpacity="0.75"
        textAnchor="middle"
      >
        Proper locking, one live copy, real backups
      </text>
    </svg>
  );
}
