// /app/blog/why-dropbox-fails-with-access-databases/(svgs)/ConflictSvg.jsx
// Anatomy of a sync clash: two PCs, one sync folder, numbered pins with callouts.
// Hex values and the tokens they match:
//   #046999 $accent, #e8f4fa $accent-light, #0d1b2a $text-primary, #4a5568 $text-secondary,
//   #f7f8f9 $light-bg, #e3e8ec $line, #ffffff $white. #c0392b $replace-x and #fdf6f5 $before-bg
//   are used for the conflicted copy only (a small, purposeful warning accent).
import React from "react";

const Pin = ({ x, y, n }) => (
  <g>
    <circle
      cx={x}
      cy={y}
      r="12"
      fill="#046999"
      stroke="#ffffff"
      strokeWidth="2"
    />
    <text
      x={x}
      y={y + 5}
      fontSize="14"
      fontWeight="700"
      fill="#ffffff"
      textAnchor="middle"
    >
      {n}
    </text>
  </g>
);

const Card = ({ x, y, w, h, title, sub, tone }) => {
  const bad = tone === "bad";
  const dashed = tone === "lock";
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={bad ? "#fdf6f5" : tone === "lock" ? "#ffffff" : "#e8f4fa"}
        stroke={bad ? "#c0392b" : "#046999"}
        strokeWidth="2"
        strokeDasharray={bad || dashed ? "6 4" : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + 28 : y + h / 2 + 5}
        fontSize="15"
        fontWeight="700"
        fill={bad ? "#c0392b" : "#0d1b2a"}
        textAnchor="middle"
      >
        {title}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + 49}
          fontSize="14"
          fill="#4a5568"
          textAnchor="middle"
        >
          {sub}
        </text>
      )}
    </g>
  );
};

const Arrow = ({ d }) => (
  <path
    d={d}
    fill="none"
    stroke="#046999"
    strokeWidth="2"
    markerEnd="url(#dbx-conflict-arrow)"
  />
);

const CALLOUTS = [
  {
    n: 1,
    lines: ["Both open the file at 9:00 and", "work on their own local copy."],
  },
  {
    n: 2,
    lines: ["Both save. Sync uploads two", "different versions of one file."],
  },
  {
    n: 3,
    lines: ["The lock file syncs late, so", "Access can’t see the other user."],
  },
  {
    n: 4,
    lines: [
      "Sync can’t merge, so it adds a",
      "conflicted copy. Damage follows.",
    ],
  },
];

export default function ConflictSvg() {
  return (
    <svg
      viewBox="0 0 640 430"
      role="img"
      aria-labelledby="dbx-conflict-title dbx-conflict-desc"
      fontFamily="aptos"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="dbx-conflict-title">
        How a sync clash corrupts an Access file
      </title>
      <desc id="dbx-conflict-desc">
        Two staff PCs each hold a local copy of the same Access file and a lock
        file. Both save, the sync folder receives two versions, the lock file
        arrives late, and a conflicted copy appears next to the original.
      </desc>

      <defs>
        <marker
          id="dbx-conflict-arrow"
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

      {/* Staff A */}
      <rect
        x="16"
        y="24"
        width="172"
        height="190"
        rx="14"
        fill="#f7f8f9"
        stroke="#e3e8ec"
      />
      <text
        x="102"
        y="52"
        fontSize="16"
        fontWeight="700"
        fill="#0d1b2a"
        textAnchor="middle"
      >
        Staff A’s PC
      </text>
      <Card x={32} y={70} w={140} h={66} title=".accdb" sub="local copy" />
      <Card
        x={32}
        y={150}
        w={140}
        h={46}
        title=".laccdb lock file"
        tone="lock"
      />

      {/* Sync folder */}
      <rect
        x="234"
        y="24"
        width="172"
        height="246"
        rx="14"
        fill="#f7f8f9"
        stroke="#e3e8ec"
      />
      <text
        x="320"
        y="52"
        fontSize="16"
        fontWeight="700"
        fill="#0d1b2a"
        textAnchor="middle"
      >
        Sync folder
      </text>
      <Card x={250} y={70} w={140} h={66} title=".accdb" sub="last save wins" />
      <Card x={250} y={150} w={140} h={46} title="conflicted copy" tone="bad" />
      <Card x={250} y={210} w={140} h={46} title=".laccdb: late" tone="lock" />

      {/* Staff B */}
      <rect
        x="452"
        y="24"
        width="172"
        height="190"
        rx="14"
        fill="#f7f8f9"
        stroke="#e3e8ec"
      />
      <text
        x="538"
        y="52"
        fontSize="16"
        fontWeight="700"
        fill="#0d1b2a"
        textAnchor="middle"
      >
        Staff B’s PC
      </text>
      <Card x={468} y={70} w={140} h={66} title=".accdb" sub="local copy" />
      <Card
        x={468}
        y={150}
        w={140}
        h={46}
        title=".laccdb lock file"
        tone="lock"
      />

      {/* Arrows */}
      <Arrow d="M190 96H232" />
      <Arrow d="M450 96H408" />
      <Arrow d="M232 176H190" />
      <Arrow d="M408 176H450" />
      <text x="211" y="88" fontSize="14" fill="#4a5568" textAnchor="middle">
        save
      </text>
      <text x="429" y="88" fontSize="14" fill="#4a5568" textAnchor="middle">
        save
      </text>
      <text x="211" y="196" fontSize="14" fill="#4a5568" textAnchor="middle">
        sync
      </text>
      <text x="429" y="196" fontSize="14" fill="#4a5568" textAnchor="middle">
        sync
      </text>

      {/* Pins */}
      <Pin x={32} y={70} n={1} />
      <Pin x={250} y={70} n={2} />
      <Pin x={250} y={210} n={3} />
      <Pin x={250} y={150} n={4} />

      {/* Callouts */}
      {CALLOUTS.map(({ n, lines }, i) => {
        const x = i % 2 === 0 ? 16 : 328;
        const y = i < 2 ? 306 : 366;
        return (
          <g key={n}>
            <Pin x={x + 12} y={y + 8} n={n} />
            <text x={x + 36} y={y + 8} fontSize="14" fill="#0d1b2a">
              {lines[0]}
            </text>
            <text x={x + 36} y={y + 28} fontSize="14" fill="#4a5568">
              {lines[1]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
