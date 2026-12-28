// /app/blog/excel-world-championship/(svgs)/RoundsSvg.jsx
// 2027 Australian qualification rounds. Dates from excel-esports.com/australia
import React from "react";
import { ACCENT, INK, LINE_STRONG, TEXT, WHITE } from "./palette";

const ROUNDS = [
  { month: "Jan", days: "14 to 17" },
  { month: "Mar", days: "18 to 21" },
  { month: "May", days: "20 to 23" },
  { month: "Jul", days: "15 to 18" },
  { month: "Sep", days: "9 to 12" },
];
const GAP = 128;
const FIRST = 64;

export default function RoundsSvg() {
  return (
    <svg
      viewBox="0 0 640 116"
      role="img"
      aria-label="Five qualification rounds in 2027: 14 to 17 January, 18 to 21 March, 20 to 23 May, 15 to 18 July and 9 to 12 September."
    >
      <path
        d={`M${FIRST} 50H${FIRST + GAP * 4}`}
        stroke={LINE_STRONG}
        strokeWidth="3"
      />
      {ROUNDS.map((r, i) => {
        const x = FIRST + i * GAP;
        const next = i === 0; // the round readers can enter first
        return (
          <g key={r.month} textAnchor="middle">
            {/* Calendar page */}
            <rect
              x={x - 32}
              y="14"
              width="64"
              height="68"
              rx="9"
              fill={next ? ACCENT : WHITE}
              stroke={next ? ACCENT : LINE_STRONG}
              strokeWidth="2"
            />
            <path
              d={`M${x - 14} 8v12M${x + 14} 8v12`}
              stroke={INK}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text
              x={x}
              y="58"
              fontSize="20"
              fontWeight="700"
              fill={next ? WHITE : INK}
            >
              {r.month}
            </text>
            <text
              x={x}
              y="108"
              fontSize="15"
              fontWeight={next ? 700 : 400}
              fill={next ? INK : TEXT}
            >
              {r.days}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
