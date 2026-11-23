// /app/blog/using-power-platform-with-access-database/(svgs)/MistakeSketches.jsx
// Five small "Avoid" vs "Do this" sketches for the common mistakes section.
// Avoid = slate, dashed frame, untidy. Do this = accent, solid frame, clean.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #f7f8f9 $light-bg, #4a5568 $text-secondary, #9a9da1 $text-muted,
// #c0392b $replace-x (tiny flags only), #ffffff $white.
import React from "react";

const SLATE = "#9a9da1";
const INK = "#4a5568";
const ACCENT = "#046999";
const TINT = "#e8f4fa";
const RED = "#c0392b";

function Sketch({ children }) {
  return (
    <svg
      viewBox="0 0 240 150"
      aria-hidden="true"
      focusable="false"
      fontFamily="aptos"
    >
      <rect
        x="6"
        y="30"
        width="106"
        height="108"
        rx="10"
        fill="#f7f8f9"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <rect
        x="128"
        y="30"
        width="106"
        height="108"
        rx="10"
        fill={TINT}
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <text
        x="59"
        y="20"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill={INK}
      >
        Avoid
      </text>
      <text
        x="181"
        y="20"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill={ACCENT}
      >
        Do this
      </text>
      {children}
    </svg>
  );
}

function Cloud({ cx, cy, fill }) {
  return (
    <g fill={fill}>
      <circle cx={cx - 14} cy={cy} r="11" />
      <circle cx={cx} cy={cy - 6} r="14" />
      <circle cx={cx + 14} cy={cy} r="11" />
      <rect x={cx - 25} y={cy} width="50" height="11" rx="5.5" />
    </g>
  );
}

function Grid({ x, y, w = 20, h = 14, stroke, fill = "#ffffff", dash }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="2"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeDasharray={dash}
      />
      <path
        d={`M${x} ${y + 5} H${x + w} M${x + w / 2} ${y + 5} V${y + h}`}
        stroke={stroke}
        strokeWidth="1"
      />
    </g>
  );
}

function Can({ x, y, fill, stroke, dash }) {
  return (
    <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeDasharray={dash}>
      <path d={`M${x} ${y} v26 a16 6 0 0 0 32 0 v-26`} />
      <ellipse cx={x + 16} cy={y} rx="16" ry="6" />
    </g>
  );
}

function Phone({ x, y, stroke, fill = "#ffffff" }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="20"
        height="34"
        rx="4"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <path
        d={`M${x + 5} ${y + 10} h10 M${x + 5} ${y + 16} h10 M${x + 5} ${y + 22} h6`}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
  );
}

// 1. Moving every table at once
export function MistakeSketch1() {
  return (
    <Sketch>
      <Grid x={14} y={40} stroke={SLATE} />
      <Grid x={40} y={46} stroke={SLATE} />
      <Grid x={66} y={38} stroke={SLATE} />
      <Grid x={86} y={50} stroke={SLATE} w={18} />
      <path
        d="M24 54 L34 78 L48 94 M50 60 L58 80 L56 94 M76 52 L70 74 L64 94 M95 64 L88 84 L72 96"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="34" cy="78" r="3.5" fill={RED} />
      <circle cx="88" cy="84" r="3.5" fill={RED} />
      <Cloud cx={59} cy={112} fill={SLATE} />

      <Grid x={176} y={42} stroke={ACCENT} />
      <path
        d="M186 58 V96"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M181 92 L186 100 L191 92 z" fill={ACCENT} />
      <Grid x={138} y={44} stroke={SLATE} dash="3 3" w={18} fill="none" />
      <Grid x={138} y={66} stroke={SLATE} dash="3 3" w={18} fill="none" />
      <Grid x={206} y={44} stroke={SLATE} dash="3 3" w={18} fill="none" />
      <Cloud cx={181} cy={112} fill={ACCENT} />
    </Sketch>
  );
}

// 2. Rebuilding every Access form in Power Apps
export function MistakeSketch2() {
  return (
    <Sketch>
      <rect
        x="14"
        y="40"
        width="40"
        height="30"
        rx="3"
        fill="#ffffff"
        stroke={SLATE}
        strokeWidth="1.5"
      />
      <path
        d="M20 50 h28 M20 57 h28 M20 64 h16"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M56 50 L70 44 M56 56 L72 70 M56 62 L70 96"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <Phone x={72} y={34} stroke={SLATE} />
      <Phone x={76} y={64} stroke={SLATE} />
      <Phone x={42} y={94} stroke={SLATE} />
      <circle cx="94" cy="44" r="3.5" fill={RED} />

      <rect
        x="136"
        y="40"
        width="44"
        height="32"
        rx="3"
        fill="#ffffff"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <path
        d="M142 51 h32 M142 58 h32 M142 65 h18"
        stroke={ACCENT}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M182 56 H196"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M194 51 L201 56 L194 61 z" fill={ACCENT} />
      <Phone x={204} y={40} stroke={ACCENT} />
      <circle cx="214" cy="92" r="10" fill={ACCENT} />
      <path
        d="M209 92 l3.5 3.5 l6 -7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="140" y="88" width="50" height="8" rx="4" fill="#9fcbe0" />
      <rect x="140" y="104" width="34" height="8" rx="4" fill="#9fcbe0" />
    </Sketch>
  );
}

// 3. Ignoring data types and keys
export function MistakeSketch3() {
  return (
    <Sketch>
      <rect
        x="14"
        y="42"
        width="38"
        height="52"
        rx="3"
        fill="#ffffff"
        stroke={SLATE}
        strokeWidth="1.5"
      />
      <path
        d="M14 56 H52 M14 70 H52 M14 82 H52 M33 42 V94"
        stroke={SLATE}
        strokeWidth="1"
      />
      <rect
        x="62"
        y="42"
        width="38"
        height="52"
        rx="3"
        fill="#ffffff"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <path
        d="M62 56 H100 M62 70 H100 M62 82 H100 M81 42 V94"
        stroke={SLATE}
        strokeWidth="1"
      />
      <path d="M54 62 h6 M54 76 h6" stroke={SLATE} strokeWidth="1.5" />
      <rect x="64" y="58" width="15" height="10" fill={RED} opacity="0.85" />
      <text
        x="90"
        y="79"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill={INK}
      >
        ?
      </text>
      <path
        d="M18 112 h30 M66 112 h24"
        stroke={SLATE}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="2 5"
      />

      <rect
        x="136"
        y="42"
        width="38"
        height="52"
        rx="3"
        fill="#ffffff"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <path
        d="M136 56 H174 M136 70 H174 M136 82 H174 M155 42 V94"
        stroke={ACCENT}
        strokeWidth="1"
      />
      <rect
        x="188"
        y="42"
        width="38"
        height="52"
        rx="3"
        fill="#ffffff"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <path
        d="M188 56 H226 M188 70 H226 M188 82 H226 M207 42 V94"
        stroke={ACCENT}
        strokeWidth="1"
      />
      <path
        d="M176 62 h10 M176 76 h10"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="181" cy="112" r="9" fill={ACCENT} />
      <path
        d="M176.5 112 l3.2 3.2 l5.6 -6.4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Sketch>
  );
}

// 4. Skipping licence and capacity checks
export function MistakeSketch4() {
  return (
    <Sketch>
      <rect
        x="16"
        y="58"
        width="82"
        height="16"
        rx="8"
        fill="#ffffff"
        stroke={SLATE}
        strokeWidth="1.5"
      />
      <rect x="18" y="60" width="78" height="12" rx="6" fill={SLATE} />
      <rect x="82" y="60" width="14" height="12" rx="6" fill={RED} />
      <path
        d="M26 92 q8 -10 16 0 t16 0 t16 0"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="30"
        cy="112"
        r="7"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
      />
      <circle
        cx="46"
        cy="112"
        r="7"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
      />
      <circle
        cx="62"
        cy="112"
        r="7"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
      />
      <circle
        cx="78"
        cy="112"
        r="7"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
      />

      <rect
        x="138"
        y="58"
        width="82"
        height="16"
        rx="8"
        fill="#ffffff"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <rect x="140" y="60" width="46" height="12" rx="6" fill={ACCENT} />
      <rect
        x="146"
        y="88"
        width="68"
        height="32"
        rx="4"
        fill="#ffffff"
        stroke={ACCENT}
        strokeWidth="1.5"
      />
      <path
        d="M152 98 l3 3 l5 -6 M152 110 l3 3 l5 -6"
        fill="none"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M166 98 h40 M166 110 h30"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Sketch>
  );
}

// 5. Changing live data without testing a copy first
export function MistakeSketch5() {
  return (
    <Sketch>
      <path d="M28 46 l-10 14 h8 l-3 12 l12 -16 h-8 z" fill={SLATE} />
      <path
        d="M46 62 C 56 66 62 72 62 82"
        fill="none"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <Can x={44} y={86} fill="#ffffff" stroke={SLATE} />
      <path
        d="M80 56 l14 14 M94 56 l-14 14"
        stroke={RED}
        strokeWidth="3"
        strokeLinecap="round"
      />

      <Can x={140} y={44} fill="none" stroke={ACCENT} dash="3 3" />
      <path
        d="M156 82 V94"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M151 91 L156 99 L161 91 z" fill={ACCENT} />
      <Can x={140} y={102} fill="#ffffff" stroke={ACCENT} />
      <circle cx="206" cy="68" r="10" fill={ACCENT} />
      <path
        d="M201 68 l3.5 3.5 l6 -7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M176 60 H194"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="2 4"
      />
    </Sketch>
  );
}
