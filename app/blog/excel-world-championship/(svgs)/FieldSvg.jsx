// /app/blog/excel-world-championship/(svgs)/FieldSvg.jsx
// One dot per player, showing how quickly the finals field shrinks.
import React from "react";
import { ACCENT, INK, LINE_STRONG, TEXT } from "./palette";

const STAGES = [
  { label: "Quarterfinals", players: 97, perRow: 14, centre: 130 },
  { label: "Semifinals", players: 24, perRow: 6, centre: 375 },
  { label: "Final", players: 12, perRow: 4, centre: 560 },
];
const GAP = 16;
const MIDDLE = 122; // vertical centre of every dot block

export default function FieldSvg() {
  return (
    <svg
      viewBox="0 0 640 184"
      role="img"
      aria-label="The finals field shrinks from 97 players in the quarterfinals to 24 in the semifinals and 12 in the final."
    >
      {STAGES.map((s) => {
        const rows = Math.ceil(s.players / s.perRow);
        const left = s.centre - ((s.perRow - 1) * GAP) / 2;
        const top = MIDDLE - ((rows - 1) * GAP) / 2;
        return (
          <g key={s.label}>
            <text
              x={s.centre}
              y="34"
              fontSize="30"
              fontWeight="700"
              textAnchor="middle"
              fill={INK}
            >
              {s.players}
            </text>
            <text
              x={s.centre}
              y="54"
              fontSize="15"
              textAnchor="middle"
              fill={TEXT}
            >
              {s.label}
            </text>
            {Array.from({ length: s.players }, (_, i) => (
              <circle
                key={i}
                cx={left + (i % s.perRow) * GAP}
                cy={top + Math.floor(i / s.perRow) * GAP}
                r="5.5"
                fill={ACCENT}
              />
            ))}
          </g>
        );
      })}
      <g
        fill="none"
        stroke={LINE_STRONG}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={`M268 ${MIDDLE}h36m-9-9 9 9-9 9`} />
        <path d={`M452 ${MIDDLE}h36m-9-9 9 9-9 9`} />
      </g>
    </svg>
  );
}
