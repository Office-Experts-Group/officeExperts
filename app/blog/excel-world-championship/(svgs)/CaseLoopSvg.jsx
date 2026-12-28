// /app/blog/excel-world-championship/(svgs)/CaseLoopSvg.jsx
// The loop players repeat for every level of a case.
import React from "react";
import { ACCENT, INK, LINE_STRONG, TEXT, WHITE } from "./palette";

const STEPS = [
  {
    lines: ["Read the", "level"],
    icon: "M-13-15h26v30h-26zM-7-7H7M-7 0H7M-7 7H2",
  },
  {
    lines: ["Work it out", "in Excel"],
    icon: "M-16-13h32v26h-32zM-16-4h32M-16 5h32M-5-13v26",
  },
  {
    lines: ["Submit your", "answer"],
    icon: "M0 14v-27M-10-4 0-14 10-4M-15 6v9h30V6",
  },
  {
    lines: ["Right or wrong,", "straight away"],
    icon: "M-17 1l7 7 11-14M7-2 17 8M17-2 7 8",
  },
];
const STEP_WIDTH = 160;
const NODE_Y = 52;

export default function CaseLoopSvg() {
  return (
    <svg
      viewBox="0 0 640 196"
      role="img"
      aria-label="Players read the level, work it out in Excel, submit an answer and find out straight away if it is right. Then they start the next, harder level."
    >
      {STEPS.map((s, i) => {
        const x = STEP_WIDTH / 2 + i * STEP_WIDTH;
        return (
          <g key={s.lines[0]}>
            <circle cx={x} cy={NODE_Y} r="34" fill={ACCENT} />
            <path
              d={s.icon}
              transform={`translate(${x} ${NODE_Y})`}
              fill="none"
              stroke={WHITE}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x={x}
              y="110"
              fontSize="15"
              fontWeight="700"
              textAnchor="middle"
              fill={INK}
            >
              {s.lines[0]}
              <tspan x={x} dy="19">
                {s.lines[1]}
              </tspan>
            </text>
            {i < STEPS.length - 1 && (
              <path
                d={`M${x + 50} ${NODE_Y}h58m-9-9 9 9-9 9`}
                fill="none"
                stroke={LINE_STRONG}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}

      {/* Return path from the last step to the first */}
      <path
        d="M560 142v18q0 12-12 12H410M230 172H92q-12 0-12-12v-16m-9 9 9-9 9 9"
        fill="none"
        stroke={LINE_STRONG}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="320" y="177" fontSize="15" textAnchor="middle" fill={TEXT}>
        Next level, but harder
      </text>
    </svg>
  );
}
