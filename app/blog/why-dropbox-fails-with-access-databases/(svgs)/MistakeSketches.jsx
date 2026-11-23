// /app/blog/why-dropbox-fails-with-access-databases/(svgs)/MistakeSketches.jsx
// Five small "Avoid" (slate, dashed, messy) vs "Do this" (accent, clean) panels.
// Hex values and the tokens they match:
//   #046999 $accent, #e8f4fa $accent-light, #0d1b2a $text-primary, #4a5568 $text-secondary,
//   #9a9da1 $text-muted, #f7f8f9 $light-bg, #e3e8ec $line, #ffffff $white,
//   #c0392b $replace-x (used once, for the nearly full size bar).
import React from "react";

const SLATE = "#4a5568";
const MUTED = "#9a9da1";
const ACCENT = "#046999";

const Frame = ({ id, title, desc, children }) => (
  <svg
    viewBox="0 0 320 176"
    role="img"
    aria-labelledby={`${id}-title ${id}-desc`}
    fontFamily="aptos"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-desc`}>{desc}</desc>
    <rect
      x="6"
      y="6"
      width="150"
      height="164"
      rx="12"
      fill="#f7f8f9"
      stroke={MUTED}
      strokeWidth="2"
      strokeDasharray="6 5"
    />
    <rect
      x="164"
      y="6"
      width="150"
      height="164"
      rx="12"
      fill="#e8f4fa"
      stroke={ACCENT}
      strokeWidth="2"
    />
    <text
      x="81"
      y="30"
      fontSize="14"
      fontWeight="700"
      fill={SLATE}
      textAnchor="middle"
    >
      Avoid
    </text>
    <text
      x="239"
      y="30"
      fontSize="14"
      fontWeight="700"
      fill={ACCENT}
      textAnchor="middle"
    >
      Do this
    </text>
    {children}
  </svg>
);

const File = ({
  x,
  y,
  w = 44,
  h = 56,
  stroke,
  fill = "#ffffff",
  dash,
  rotate = 0,
}) => (
  <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
    <path
      d={`M${x} ${y + 5}a5 5 0 0 1 5-5h${w - 19}l14 14v${h - 19}a5 5 0 0 1-5 5h${-(w - 10)}a5 5 0 0 1-5-5z`}
      fill={fill}
      stroke={stroke}
      strokeWidth="2"
      strokeDasharray={dash}
    />
    <path
      d={`M${x + w - 14} ${y}v14h14`}
      fill="none"
      stroke={stroke}
      strokeWidth="2"
    />
    <path
      d={`M${x + 9} ${y + 28}h${w - 18}M${x + 9} ${y + 38}h${w - 28}`}
      stroke={stroke}
      strokeWidth="2"
      opacity="0.5"
    />
  </g>
);

const Cylinder = ({
  x,
  y,
  w = 54,
  h = 62,
  stroke = ACCENT,
  fill = "#ffffff",
}) => {
  const rx = w / 2;
  return (
    <g>
      <path
        d={`M${x} ${y + 9}V${y + h - 9}A${rx} 9 0 0 0 ${x + w} ${y + h - 9}V${y + 9}`}
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
      <path
        d={`M${x} ${y + h / 2 - 2}A${rx} 9 0 0 0 ${x + w} ${y + h / 2 - 2}`}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        opacity="0.5"
      />
      <ellipse
        cx={x + rx}
        cy={y + 9}
        rx={rx}
        ry="9"
        fill="#e8f4fa"
        stroke={stroke}
        strokeWidth="2"
      />
    </g>
  );
};

const Person = ({ x, y, color }) => (
  <g>
    <circle cx={x} cy={y} r="7" fill="none" stroke={color} strokeWidth="2" />
    <path
      d={`M${x - 12} ${y + 22}a12 12 0 0 1 24 0`}
      fill="none"
      stroke={color}
      strokeWidth="2"
    />
  </g>
);

const Window = ({ x, y, color }) => (
  <g>
    <rect
      x={x}
      y={y}
      width="34"
      height="26"
      rx="4"
      fill="#ffffff"
      stroke={color}
      strokeWidth="2"
    />
    <path d={`M${x} ${y + 8}h34`} stroke={color} strokeWidth="2" />
    <rect
      x={x + 6}
      y={y + 14}
      width="14"
      height="4"
      rx="2"
      fill={color}
      opacity="0.5"
    />
  </g>
);

/* 1. Merging conflicted copies by hand */
export const MergeSketch = () => (
  <Frame
    id="dbx-sk-merge"
    title="Merging conflicted copies by hand versus keeping one master"
    desc="Avoid: three tilted, overlapping file copies with a scribble across them. Do this: one clean master file with the older copies set aside."
  >
    <File x={36} y={62} stroke={MUTED} rotate={-12} />
    <File x={58} y={66} stroke={MUTED} rotate={6} dash="4 3" />
    <File x={80} y={60} stroke={SLATE} rotate={-3} />
    <path
      d="M44 150l14-14 14 14 14-14 14 14 14-14"
      fill="none"
      stroke={SLATE}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <File x={206} y={58} w={52} h={66} stroke={ACCENT} fill="#ffffff" />
    <circle cx="258" cy="130" r="11" fill={ACCENT} />
    <path
      d="M252.5 130l4 4 7-8"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <File
      x={176}
      y={96}
      w={22}
      h={28}
      stroke={MUTED}
      dash="3 3"
      fill="#e8f4fa"
    />
    <path d="M176 140h120" stroke={ACCENT} strokeWidth="2" opacity="0.25" />
  </Frame>
);

/* 2. Everyone sharing one front end through the synced folder */
export const FrontEndSketch = () => (
  <Frame
    id="dbx-sk-frontend"
    title="One shared front end versus a front end per user"
    desc="Avoid: three people with tangled lines into one shared file. Do this: each person has their own front end window linked to one database."
  >
    <Person x={36} y={52} color={SLATE} />
    <Person x={81} y={52} color={SLATE} />
    <Person x={126} y={52} color={SLATE} />
    <path
      d="M36 80C40 100 72 104 81 124M81 80C78 98 60 106 56 124M126 80C120 98 98 104 90 124M81 80C84 96 104 104 108 124M36 80C50 96 96 100 108 124"
      fill="none"
      stroke={MUTED}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <File x={56} y={116} w={44} h={50} stroke={SLATE} dash="4 3" />
    <Window x={176} y={42} color={ACCENT} />
    <Window x={176} y={80} color={ACCENT} />
    <Window x={176} y={118} color={ACCENT} />
    <path
      d="M212 55H236M212 93H236M212 131H236"
      stroke={ACCENT}
      strokeWidth="2"
    />
    <Cylinder x={240} y={66} w={60} h={68} />
  </Frame>
);

/* 3. Relying on compact and repair */
export const RepairSketch = () => (
  <Frame
    id="dbx-sk-repair"
    title="Repeated repairs versus moving the data to a proper database"
    desc="Avoid: a cracked file with a wrench inside a loop of repeated repairs. Do this: the file's data moves into a database protected by a shield."
  >
    <File x={46} y={62} w={52} h={66} stroke={SLATE} />
    <path
      d="M62 62l10 22-12 8 12 14-8 14"
      fill="none"
      stroke="#c0392b"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M118 70a34 34 0 0 1 6 52M118 70l-1-12M118 70l12 4"
      fill="none"
      stroke={MUTED}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M32 140a34 34 0 0 1 8-12"
      fill="none"
      stroke={MUTED}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M120 130a34 34 0 0 1-52 22M68 152l12 1M68 152l4-11"
      fill="none"
      stroke={MUTED}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Cylinder x={186} y={52} w={62} h={76} />
    <path
      d="M276 70l-24 6v14c0 12 10 22 24 27 14-5 24-15 24-27V76z"
      transform="translate(-14 4)"
      fill={ACCENT}
    />
    <path
      d="M254 98l7 7 13-14"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M178 148h122" stroke={ACCENT} strokeWidth="2" opacity="0.25" />
  </Frame>
);

/* 4. Ignoring file growth */
export const GrowthSketch = () => (
  <Frame
    id="dbx-sk-growth"
    title="A nearly full file versus data moved out with plenty of headroom"
    desc="Avoid: a size bar almost full against the 2 GB limit. Do this: the data sits in a database with a mostly empty size bar."
  >
    <rect
      x="20"
      y="74"
      width="122"
      height="22"
      rx="11"
      fill="#ffffff"
      stroke={MUTED}
      strokeWidth="2"
    />
    <rect x="22" y="76" width="106" height="18" rx="9" fill="#c0392b" />
    <path d="M128 66v38" stroke={SLATE} strokeWidth="2" strokeDasharray="3 3" />
    <text x="81" y="126" fontSize="14" fill={SLATE} textAnchor="middle">
      Near the 2 GB cap
    </text>
    <path
      d="M30 140l8-8 8 8 8-8 8 8"
      fill="none"
      stroke={MUTED}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="178"
      y="74"
      width="122"
      height="22"
      rx="11"
      fill="#ffffff"
      stroke={ACCENT}
      strokeWidth="2"
    />
    <rect x="180" y="76" width="34" height="18" rx="9" fill={ACCENT} />
    <text x="239" y="126" fontSize="14" fill={ACCENT} textAnchor="middle">
      Plenty of headroom
    </text>
    <Cylinder x={226} y={134} w={26} h={30} />
  </Frame>
);

/* 5. Waiting for a catastrophic failure */
export const BackupSketch = () => (
  <Frame
    id="dbx-sk-backup"
    title="Waiting for failure versus planning the move with backups"
    desc="Avoid: one file with a warning triangle and no copies. Do this: a healthy file with dated backup copies and a clock showing a schedule."
  >
    <File x={52} y={60} w={52} h={66} stroke={SLATE} dash="5 4" />
    <path
      d="M118 70l18 32h-36z"
      fill="#ffffff"
      stroke="#c0392b"
      strokeWidth="2"
      strokeLinejoin="round"
      transform="translate(-8 -6)"
    />
    <path
      d="M110 84v10M110 99h.01"
      stroke="#c0392b"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M30 146l10-8 10 8 10-8 10 8"
      fill="none"
      stroke={MUTED}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <File x={170} y={96} w={34} h={42} stroke={MUTED} fill="#e8f4fa" />
    <File x={182} y={88} w={34} h={42} stroke={MUTED} fill="#e8f4fa" />
    <File x={194} y={80} w={52} h={66} stroke={ACCENT} />
    <circle
      cx="278"
      cy="76"
      r="16"
      fill="#ffffff"
      stroke={ACCENT}
      strokeWidth="2"
    />
    <path
      d="M278 66v10l7 4"
      fill="none"
      stroke={ACCENT}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Frame>
);
