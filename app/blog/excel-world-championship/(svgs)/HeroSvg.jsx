// /app/blog/excel-world-championship/(svgs)/HeroSvg.jsx
// Hero art: a worksheet on an arena screen, with the podium built from cells.
import React from "react";
import {
  ACCENT,
  ACCENT_DARK,
  ACCENT_ON_DARK,
  DARK_BG,
  DARK_SURFACE,
  INK,
  WHITE,
} from "./palette";

// Worksheet geometry
const LEFT = 40;
const ROW_HEAD = 36;
const COL = 63;
const ROW = 36;
const GRID_TOP = 138;
const ROWS = 7;
const COLS = ["A", "B", "C", "D", "E", "F", "G", "H"];

const colX = (i) => LEFT + ROW_HEAD + i * COL;
const rowY = (i) => GRID_TOP + i * ROW;

// col is the zero-based first column; each step is two columns wide
const PODIUM = [
  {
    place: 2,
    name: "Ngai",
    score: 805,
    col: 1,
    height: 3,
    fill: ACCENT_ON_DARK,
    text: INK,
  },
  {
    place: 1,
    name: "Zhang",
    score: 840,
    col: 3,
    height: 4,
    fill: ACCENT,
    text: WHITE,
  },
  {
    place: 3,
    name: "Trifiletti",
    score: 460,
    col: 5,
    height: 2,
    fill: ACCENT_DARK,
    text: WHITE,
  },
];

// x position, height above the floor and whether the arms are up
const CROWD = [
  [30, 40, 0],
  [82, 54, 1],
  [136, 38, 0],
  [190, 48, 0],
  [246, 58, 1],
  [304, 40, 0],
  [360, 50, 0],
  [416, 58, 1],
  [472, 40, 0],
  [528, 52, 1],
  [586, 42, 0],
];

export default function HeroSvg() {
  const second = PODIUM[0];
  const secondY = rowY(ROWS - second.height);

  return (
    <svg
      viewBox="0 0 620 500"
      role="img"
      aria-label="A spreadsheet on an arena screen. Coloured cells form a podium: Zhang first on 840, Ngai second on 805 and Trifiletti third on 460."
    >
      <defs>
        <linearGradient id="ewcBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ACCENT_ON_DARK} stopOpacity="0.32" />
          <stop offset="1" stopColor={ACCENT_ON_DARK} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Lighting rig */}
      <rect
        x="20"
        y="6"
        width="580"
        height="6"
        rx="3"
        fill={WHITE}
        opacity="0.18"
      />
      {[90, 310, 530].map((x) => (
        <rect
          key={x}
          x={x - 13}
          y="12"
          width="26"
          height="14"
          rx="3"
          fill={WHITE}
          opacity="0.35"
        />
      ))}

      {/* Worksheet window */}
      <rect
        x={LEFT}
        y="62"
        width="540"
        height="328"
        rx="12"
        fill={DARK_SURFACE}
      />

      {/* Spotlight beams, drawn before the text so nothing is washed out */}
      <g fill="url(#ewcBeam)">
        <path d="M78 26h24L270 390H60z" />
        <path d="M298 26h24l68 364H230z" />
        <path d="M518 26h24l18 364H350z" />
      </g>

      {/* Formula bar and countdown */}
      <text
        x="58"
        y="93"
        fontSize="16"
        fontStyle="italic"
        fontWeight="700"
        fill={ACCENT_ON_DARK}
      >
        fx
      </text>
      <text
        x="86"
        y="93"
        fontSize="15"
        fontFamily="Consolas, Menlo, monospace"
        fill={WHITE}
      >
        =RANK(805,scores)
      </text>
      <rect x="478" y="73" width="86" height="28" rx="14" fill={WHITE} />
      <text
        x="521"
        y="93"
        fontSize="16"
        fontWeight="700"
        fontFamily="Consolas, Menlo, monospace"
        textAnchor="middle"
        fill={INK}
      >
        00:59
      </text>

      {/* Column and row headings */}
      <rect
        x={LEFT}
        y="110"
        width="540"
        height="28"
        fill={WHITE}
        opacity="0.08"
      />
      {COLS.map((c, i) => (
        <text
          key={c}
          x={colX(i) + COL / 2}
          y="129"
          fontSize="13"
          textAnchor="middle"
          fill={WHITE}
          opacity="0.65"
        >
          {c}
        </text>
      ))}
      {Array.from({ length: ROWS }, (_, i) => (
        <text
          key={i}
          x={LEFT + ROW_HEAD / 2}
          y={rowY(i) + 23}
          fontSize="13"
          textAnchor="middle"
          fill={WHITE}
          opacity="0.65"
        >
          {i + 1}
        </text>
      ))}

      {/* Gridlines */}
      <g stroke={WHITE} strokeOpacity="0.12">
        {COLS.map((c, i) => (
          <path key={c} d={`M${colX(i)} 110V390`} />
        ))}
        {Array.from({ length: ROWS }, (_, i) => (
          <path key={i} d={`M${LEFT} ${rowY(i)}H580`} />
        ))}
      </g>

      {/* Podium: every block is a run of individual cells */}
      {PODIUM.map((p) => {
        const top = rowY(ROWS - p.height);
        const centre = colX(p.col) + COL;
        return (
          <g key={p.place}>
            {/* The top two rows are merged so the label sits on a clear block */}
            <rect
              x={colX(p.col) + 1}
              y={top + 1}
              width={COL * 2 - 2}
              height={ROW * 2 - 2}
              fill={p.fill}
            />
            {Array.from({ length: (p.height - 2) * 2 }, (_, i) => (
              <rect
                key={i}
                x={colX(p.col + (i % 2)) + 1}
                y={top + (2 + Math.floor(i / 2)) * ROW + 1}
                width={COL - 2}
                height={ROW - 2}
                fill={p.fill}
              />
            ))}
            <text
              x={centre}
              y={top + 36}
              fontSize="30"
              fontWeight="700"
              textAnchor="middle"
              fill={p.text}
            >
              {p.score}
            </text>
            <text
              x={centre}
              y={top + 59}
              fontSize="16"
              textAnchor="middle"
              fill={p.text}
            >
              {p.name}
            </text>
          </g>
        );
      })}

      {/* Trophy above first place */}
      <g transform={`translate(${colX(3) + COL} ${rowY(3) - 82})`} fill={WHITE}>
        <path d="M-24 0h48v18c0 17-10 28-24 28s-24-11-24-28z" />
        <path
          d="M-24 6h-13c0 17 6 24 17 25M24 6h13c0 17-6 24-17 25"
          fill="none"
          stroke={WHITE}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M-4 44h8v18h-8zM-19 62h38v13h-38z" />
        <path
          d="M-9 14 0 23 9 14M-9 32 0 23 9 32"
          fill="none"
          stroke={ACCENT}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* Second place carries Excel's selected-range outline and fill handle */}
      <rect
        x={colX(second.col) - 1}
        y={secondY - 1}
        width={COL * 2 + 2}
        height={second.height * ROW + 1}
        fill="none"
        stroke={WHITE}
        strokeWidth="3"
      />
      <rect
        x={colX(second.col + 2) - 5}
        y={rowY(ROWS) - 6}
        width="10"
        height="10"
        fill={WHITE}
        stroke={DARK_SURFACE}
        strokeWidth="2"
      />

      {/* Crowd */}
      <g fill={DARK_BG} stroke={ACCENT} strokeWidth="2">
        {CROWD.map(([x, h, armsUp]) => {
          const y = 490 - h;
          return (
            <g key={x}>
              {armsUp === 1 && (
                <path
                  d={`M${x - 20} ${y + 34}L${x - 27} ${y - 14}M${x + 20} ${y + 34}L${x + 27} ${y - 14}`}
                  strokeWidth="9"
                  strokeLinecap="round"
                />
              )}
              <path
                d={`M${x - 27} 500V${y + 42}q0-18 18-18h18q18 0 18 18V500`}
              />
              <circle cx={x} cy={y + 6} r="15" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
