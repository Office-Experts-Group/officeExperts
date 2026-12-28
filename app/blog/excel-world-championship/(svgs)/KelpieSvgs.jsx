// /app/blog/excel-world-championship/(svgs)/KelpieSvgs.jsx
// Two views of the puzzle worksheet: the starting position and the solution.
import React from "react";
import {
  ACCENT,
  ACCENT_ON_DARK,
  GRID_HEAD,
  INK,
  LINE_STRONG,
  TEXT,
  WHITE,
} from "./palette";

const COL_NAMES = ["D", "E", "F", "G", "H", "I", "J", "K"];
const ROW_NAMES = [5, 6, 7, 8, 9, 10, 11];
const HEAD_W = 36;
const HEAD_H = 28;
const CELL_W = 58;
const CELL_H = 40;
const GRID_W = HEAD_W + COL_NAMES.length * CELL_W;
const GRID_H = HEAD_H + ROW_NAMES.length * CELL_H;

// Centre of a cell, so the drawings can use real references such as "F10"
const cell = (ref) => ({
  x: HEAD_W + (COL_NAMES.indexOf(ref[0]) + 0.5) * CELL_W,
  y: HEAD_H + (ROW_NAMES.indexOf(Number(ref.slice(1))) + 0.5) * CELL_H,
});

function Worksheet() {
  return (
    <>
      <rect width={GRID_W} height={GRID_H} fill={WHITE} />
      <path
        d={`M0 0H${GRID_W}V${HEAD_H}H${HEAD_W}V${GRID_H}H0z`}
        fill={GRID_HEAD}
      />
      <g stroke={LINE_STRONG}>
        {COL_NAMES.map((c, i) => (
          <path key={c} d={`M${HEAD_W + i * CELL_W} 0V${GRID_H}`} />
        ))}
        {ROW_NAMES.map((r, i) => (
          <path key={r} d={`M0 ${HEAD_H + i * CELL_H}H${GRID_W}`} />
        ))}
        <rect
          x="0.5"
          y="0.5"
          width={GRID_W - 1}
          height={GRID_H - 1}
          fill="none"
        />
      </g>
      <g fontSize="17" textAnchor="middle" fill={TEXT}>
        {COL_NAMES.map((c, i) => (
          <text key={c} x={HEAD_W + (i + 0.5) * CELL_W} y="19">
            {c}
          </text>
        ))}
        {ROW_NAMES.map((r, i) => (
          <text key={r} x={HEAD_W / 2} y={HEAD_H + (i + 0.5) * CELL_H + 5}>
            {r}
          </text>
        ))}
      </g>
    </>
  );
}

// Kelpie's head, facing the reader
function Kelpie({ at }) {
  const { x, y } = cell(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-15-17-4-9H4L15-17 13 2Q8 12 4 15H-4Q-8 12-13 2z"
        fill={INK}
        strokeLinejoin="round"
      />
      <path d="M-5 5Q0 1 5 5L3 12Q0 15-3 12z" fill={ACCENT_ON_DARK} />
      <path d="M-2.500 8h5L0 11z" fill={INK} />
      <circle cx="-5.500" cy="-1" r="1.900" fill={WHITE} />
      <circle cx="5.500" cy="-1" r="1.900" fill={WHITE} />
    </g>
  );
}

function CellOutline({ at }) {
  const { x, y } = cell(at);
  return (
    <>
      <rect
        x={x - CELL_W / 2}
        y={y - CELL_H / 2}
        width={CELL_W}
        height={CELL_H}
        fill="none"
        stroke={ACCENT}
        strokeWidth="3"
      />
      <rect
        x={x + CELL_W / 2 - 4}
        y={y + CELL_H / 2 - 4}
        width="8"
        height="8"
        fill={ACCENT}
        stroke={WHITE}
      />
    </>
  );
}

export function KelpieStartSvg() {
  return (
    <svg
      viewBox={`0 0 640 ${GRID_H}`}
      role="img"
      aria-label="A worksheet with the kelpie in the starting cell, F10. A compass shows that north is up."
    >
      <Worksheet />
      <CellOutline at="F10" />
      <Kelpie at="F10" />
      {/* Compass */}
      <g transform="translate(572 154)">
        <circle r="34" fill={WHITE} stroke={LINE_STRONG} strokeWidth="2" />
        <path d="M0-25 8 0H-8z" fill={ACCENT} />
        <path d="M0 25 8 0H-8z" fill={LINE_STRONG} />
        <g fontSize="15" fontWeight="700" textAnchor="middle" fill={INK}>
          <text y="-42">N</text>
          <text y="54">S</text>
          <text x="48" y="5">
            E
          </text>
          <text x="-48" y="5">
            W
          </text>
        </g>
      </g>
    </svg>
  );
}

export function KelpieSolutionSvg() {
  const points = ["F10", "F8", "G8", "G6", "I6", "I9", "H9"].map(cell);
  const h9 = cell("H9");
  const i9 = cell("I9");
  const i8 = cell("I8");
  const f10 = cell("F10");
  const top = cell("G6");
  // She doubles back from H9, so that part of the trail is drawn slightly offset
  const doubleBack = `V${h9.y + 9}H${i9.x + 12}V${i8.y + 24}`;

  return (
    <svg
      viewBox={`0 0 640 ${GRID_H}`}
      role="img"
      aria-label="The kelpie's trail from F10, north to row 6, east to column I, back south to row 9 and finishing in cell I8."
    >
      <Worksheet />
      <path
        d={`M${points.map((p) => `${p.x} ${p.y}`).join("L")}${doubleBack}`}
        fill="none"
        stroke={ACCENT_ON_DARK}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={f10.x} cy={f10.y} r="9" fill={ACCENT} />
      <text
        x={f10.x + 38}
        y={f10.y + 5}
        fontSize="14"
        fontWeight="700"
        textAnchor="middle"
        fill={INK}
      >
        Start
      </text>
      <rect
        x={i8.x - CELL_W / 2}
        y={i8.y - CELL_H / 2}
        width={CELL_W}
        height={CELL_H}
        fill={WHITE}
      />
      <CellOutline at="I8" />
      <Kelpie at="I8" />
      {/* Bonus answer */}
      <path
        d={`M${GRID_W + 14} ${top.y}V${f10.y}m-6-9 6 9 6-9M${GRID_W + 8} ${top.y + 9}l6-9 6 9`}
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.500"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fontSize="14" fontWeight="700" fill={INK}>
        <text x={GRID_W + 32} y={(top.y + f10.y) / 2 - 8}>
          Furthest
        </text>
        <text x={GRID_W + 32} y={(top.y + f10.y) / 2 + 10}>
          north: 4
        </text>
      </g>
    </svg>
  );
}
