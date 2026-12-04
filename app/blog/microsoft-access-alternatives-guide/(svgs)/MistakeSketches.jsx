// /app/blog/microsoft-access-alternatives-guide/(svgs)/MistakeSketches.jsx
// Five small "Avoid" vs "Do this" sketches for the common mistakes section.
// Avoid panels: slate, dashed frame, messy. Do panels: accent, clean.
// Hex values and the tokens they match:
//   #046999 $accent, #e8f4fa $accent-light, #f7f8f9 $light-bg,
//   #0d1b2a $text-primary, #94a3b8 / #64748b slate neutrals

const SLATE = "#94a3b8";
const SLATE_DARK = "#64748b";
const ACCENT = "#046999";
const TINT = "#e8f4fa";

function Frame({ id, title, desc, children }) {
  return (
    <svg
      viewBox="0 0 360 150"
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
      fontFamily="aptos"
    >
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-desc`}>{desc}</desc>
      <rect
        x="8"
        y="8"
        width="164"
        height="134"
        rx="12"
        fill="#f7f8f9"
        stroke={SLATE}
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />
      <text
        x="22"
        y="32"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1"
        fill={SLATE_DARK}
      >
        AVOID
      </text>
      <rect
        x="188"
        y="8"
        width="164"
        height="134"
        rx="12"
        fill={TINT}
        stroke="rgba(4,105,153,0.28)"
        strokeWidth="1.5"
      />
      <text
        x="202"
        y="32"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1"
        fill={ACCENT}
      >
        DO THIS
      </text>
      {children}
    </svg>
  );
}

/* 1. Migrating too quickly -> assess first */
export function SketchRush() {
  return (
    <Frame
      id="aag-sketch-rush"
      title="Rushing versus assessing first"
      desc="Left: a stopwatch and a tangled arrow racing towards an unknown box. Right: a clipboard checklist inspected with a magnifying glass."
    >
      <g
        fill="none"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="76" cy="90" r="26" fill="#fff" />
        <path d="M70 58h12M76 58v6M76 90l10-12" />
        <path d="M48 124l14-8-8-6 16-6-6-8 20-2" strokeDasharray="4 4" />
        <rect
          x="116"
          y="84"
          width="40"
          height="30"
          rx="5"
          strokeDasharray="4 3"
        />
      </g>
      <text
        x="136"
        y="106"
        fontSize="18"
        fontWeight="700"
        fill={SLATE_DARK}
        textAnchor="middle"
      >
        ?
      </text>
      <g
        fill="none"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="218" y="48" width="52" height="76" rx="7" fill="#fff" />
        <path d="M232 48v-5h24v5" />
        <path d="M228 66l4 4 7-8M228 84l4 4 7-8M228 102l4 4 7-8" />
        <path d="M246 68h16M246 86h16M246 104h16" stroke="#94a3b8" />
        <circle cx="304" cy="96" r="15" fill={TINT} />
        <path d="M315 107l14 14" strokeWidth="4" />
      </g>
    </Frame>
  );
}

/* 2. Underestimating training -> plan it */
export function SketchTraining() {
  return (
    <Frame
      id="aag-sketch-training"
      title="No training versus planned training"
      desc="Left: a person with a question mark in front of an unfamiliar blank screen. Right: a person with a training plan, a progress bar and a completed tick."
    >
      <g
        fill="#fff"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="52" cy="92" r="10" />
        <path d="M32 128a20 17 0 0 1 40 0z" />
        <rect
          x="96"
          y="94"
          width="56"
          height="36"
          rx="5"
          strokeDasharray="4 3"
          fill="none"
        />
        <rect x="88" y="48" width="42" height="28" rx="9" />
        <path d="M96 76l-3 9 12-9" />
      </g>
      <text
        x="109"
        y="68"
        fontSize="18"
        fontWeight="700"
        fill={SLATE_DARK}
        textAnchor="middle"
      >
        ?
      </text>
      <g
        fill="#fff"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="228" cy="92" r="10" />
        <path d="M208 128a20 17 0 0 1 40 0z" />
        <rect x="262" y="54" width="72" height="12" rx="6" />
        <rect x="262" y="82" width="72" height="12" rx="6" />
        <rect x="262" y="110" width="72" height="12" rx="6" />
      </g>
      <g stroke="none" fill={ACCENT}>
        <rect x="262" y="54" width="72" height="12" rx="6" />
        <rect x="262" y="82" width="46" height="12" rx="6" />
        <rect x="262" y="110" width="22" height="12" rx="6" />
      </g>
    </Frame>
  );
}

/* 3. Ignoring data quality -> clean first */
export function SketchData() {
  return (
    <Frame
      id="aag-sketch-data"
      title="Moving messy data versus cleaning it first"
      desc="Left: a table with duplicated and gappy rows being moved as it is. Right: the same table cleaned, with each row ticked."
    >
      <g fill="#fff" stroke={SLATE_DARK} strokeWidth="2" strokeLinecap="round">
        <rect x="26" y="48" width="120" height="78" rx="6" />
      </g>
      <g stroke={SLATE} strokeWidth="1.5">
        <path d="M26 74h120M26 100h120M72 48v78" />
      </g>
      <g
        fill="rgba(100,116,139,0.18)"
        stroke={SLATE_DARK}
        strokeWidth="1.5"
        strokeDasharray="3 3"
      >
        <rect x="26" y="74" width="120" height="26" />
      </g>
      <path
        d="M36 61h26M82 61h54M36 87h26M82 87h54M36 113h20"
        stroke={SLATE_DARK}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M126 112l8 8M134 112l-8 8"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g fill="#fff" stroke={ACCENT} strokeWidth="2">
        <rect x="236" y="48" width="100" height="78" rx="6" />
      </g>
      <g stroke="rgba(4,105,153,0.35)" strokeWidth="1.5">
        <path d="M236 74h100M236 100h100M270 48v78" />
      </g>
      <path
        d="M278 61h48M278 87h48M278 113h48"
        stroke={ACCENT}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g
        fill="none"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M244 61l4 4 8-9M244 87l4 4 8-9M244 113l4 4 8-9" />
      </g>
    </Frame>
  );
}

/* 4. Technology over business needs -> requirements first */
export function SketchTech() {
  return (
    <Frame
      id="aag-sketch-tech"
      title="Chasing a trendy platform versus aiming at the requirement"
      desc="Left: a starburst badge marked NEW, standing for a platform picked because it is fashionable. Right: a target with an arrow in the centre, standing for a platform picked to hit the requirement."
    >
      <path
        d="M90 56l7 13 14-6-2 15 15 2-10 11 10 11-15 3 2 15-14-6-7 13-7-13-14 6 2-15-15-3 10-11-10-11 15-2-2-15 14 6z"
        transform="translate(0 -4) scale(1 .92) translate(0 10)"
        fill="#fff"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeDasharray="5 3"
      />
      <text
        x="90"
        y="96"
        fontSize="15"
        fontWeight="700"
        fill={SLATE_DARK}
        textAnchor="middle"
      >
        NEW
      </text>
      <g
        fill="none"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="262" cy="90" r="34" fill="#fff" />
        <circle cx="262" cy="90" r="22" />
        <circle cx="262" cy="90" r="9" fill={ACCENT} />
        <path d="M324 50L266 87" />
        <path d="M324 50l-1 12M324 50l-12 1" />
      </g>
    </Frame>
  );
}

/* 5. Underestimating complexity -> add a buffer */
export function SketchBuffer() {
  return (
    <Frame
      id="aag-sketch-buffer"
      title="Only seeing the visible work versus adding a buffer"
      desc="Left: an iceberg where only the tip above the waterline is counted. Right: a stacked bar of estimated work with an extra buffer segment on top."
    >
      <path
        d="M30 88h120"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M72 88l16-28 18 28z"
        fill="#fff"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M52 88h76l12 14-14 18H62L46 104z"
        fill="rgba(100,116,139,0.14)"
        stroke={SLATE_DARK}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeDasharray="5 4"
      />
      <path
        d="M34 98h8M138 94h8"
        stroke={SLATE}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g strokeLinejoin="round">
        <rect
          x="236"
          y="76"
          width="44"
          height="52"
          rx="5"
          fill={ACCENT}
          stroke={ACCENT}
          strokeWidth="2"
        />
        <rect
          x="236"
          y="44"
          width="44"
          height="32"
          rx="5"
          fill="#fff"
          stroke={ACCENT}
          strokeWidth="2"
          strokeDasharray="5 4"
        />
      </g>
      <path
        d="M292 44v84M286 44h12M286 128h12"
        stroke={ACCENT}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M304 60l8 0M304 100l8 0"
        stroke={SLATE}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Frame>
  );
}
