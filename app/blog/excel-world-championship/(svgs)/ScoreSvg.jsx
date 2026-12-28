// /app/blog/excel-world-championship/(svgs)/ScoreSvg.jsx
// Stacked bars for the final. Values match the results table in page.js.
import React from "react";
import {
  ACCENT,
  ACCENT_ON_DARK,
  INK,
  LINE_STRONG,
  TEXT,
  WHITE,
} from "./palette";

const RESULTS = [
  { name: "Zhang Yunyi", levels: 660, bonus: 180 },
  { name: "Andrew Ngai", levels: 660, bonus: 145 },
  { name: "Sergio Trifiletti", levels: 340, bonus: 120 },
];
const START = 134; // x position of zero
const SCALE = 0.52; // pixels per point
const levelsEnd = START + 660 * SCALE;

export default function ScoreSvg() {
  return (
    <svg
      viewBox="0 0 640 200"
      role="img"
      aria-label="Final scores. Zhang and Ngai both scored 660 on the main levels. Zhang added 180 bonus points and Ngai added 145. Trifiletti scored 340 plus 120."
    >
      {/* Legend */}
      <rect x={START} y="8" width="14" height="14" rx="3" fill={ACCENT} />
      <text x={START + 21} y="20" fontSize="14" fill={TEXT}>
        Main levels
      </text>
      <rect
        x={START + 116}
        y="8"
        width="14"
        height="14"
        rx="3"
        fill={ACCENT_ON_DARK}
      />
      <text x={START + 137} y="20" fontSize="14" fill={TEXT}>
        Bonus questions
      </text>

      {RESULTS.map((r, i) => {
        const y = 48 + i * 56;
        const levels = r.levels * SCALE;
        const bonus = r.bonus * SCALE;
        const bonusX = START + levels + 2; // 2px gap between the segments
        return (
          <g key={r.name}>
            <text
              x={START - 12}
              y={y + 23}
              fontSize="14"
              textAnchor="end"
              fill={INK}
            >
              {r.name}
            </text>
            <rect x={START} y={y} width={levels} height="34" fill={ACCENT} />
            {/* Only the outer end of the bar is rounded */}
            <path
              d={`M${bonusX} ${y}h${bonus - 4}a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4h${4 - bonus}z`}
              fill={ACCENT_ON_DARK}
            />
            <text
              x={START + levels / 2}
              y={y + 23}
              fontSize="15"
              fontWeight="700"
              textAnchor="middle"
              fill={WHITE}
            >
              {r.levels}
            </text>
            <text
              x={bonusX + bonus / 2}
              y={y + 23}
              fontSize="15"
              fontWeight="700"
              textAnchor="middle"
              fill={INK}
            >
              {r.bonus}
            </text>
            <text
              x={bonusX + bonus + 10}
              y={y + 24}
              fontSize="17"
              fontWeight="700"
              fill={INK}
            >
              {r.levels + r.bonus}
            </text>
          </g>
        );
      })}

      {/* Marks where the two leaders were level */}
      <path
        d={`M${levelsEnd + 1} 40V150`}
        stroke={INK}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <path
        d={`M${levelsEnd + 1} 150v22`}
        stroke={LINE_STRONG}
        strokeWidth="1.5"
      />
      <text
        x={levelsEnd + 1}
        y="188"
        fontSize="14"
        textAnchor="middle"
        fill={TEXT}
      >
        Level at 660
      </text>
    </svg>
  );
}
