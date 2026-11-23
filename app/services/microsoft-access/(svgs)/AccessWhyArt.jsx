// /app/services/microsoft-access/(svgs)/AccessWhyArt.jsx
// Spot illustrations and list icons for AccessWhy, drawn for its dark tiles.
// Decorative: the tile headings carry the meaning.
//
// Hex values and their globals.scss tokens:
//   #111820 $dark-bg   #18232e $dark-surface   #1a2a3a $dark-mid
//   #6fc3e8 $accent-on-dark   #046999 $accent   #034e72 $accent-dark
//   #ffffff $white (used with opacity for $white-18 / $white-35 / $white-75)
//   #0eaa0e $success

const svgProps = {
  "aria-hidden": "true",
  focusable: "false",
  fontFamily: "aptos",
};

// Specialists: a stack of databases with a rosette on top
export const SpecialistArt = () => (
  <svg viewBox="0 0 200 120" {...svgProps}>
    {[72, 50, 28].map((y, i) => (
      <g key={y}>
        <ellipse
          cx="78"
          cy={y + 22}
          rx="44"
          ry="11"
          fill="#18232e"
          stroke="#ffffff"
          strokeOpacity="0.2"
        />
        <path
          d={`M34 ${y + 22}v-12c0 6 19.7 11 44 11s44-5 44-11v12`}
          fill="#1a2a3a"
          stroke="#ffffff"
          strokeOpacity="0.2"
        />
        <ellipse
          cx="78"
          cy={y + 10}
          rx="44"
          ry="11"
          fill={i === 2 ? "#034e72" : "#1a2a3a"}
          stroke={i === 2 ? "#6fc3e8" : "#ffffff"}
          strokeOpacity={i === 2 ? 1 : 0.2}
        />
      </g>
    ))}
    <circle
      cx="154"
      cy="48"
      r="26"
      fill="#046999"
      stroke="#6fc3e8"
      strokeWidth="2"
    />
    <circle
      cx="154"
      cy="48"
      r="17"
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.6"
      strokeDasharray="3 3"
    />
    <path
      d="M146 49l6 6 11-12"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M140 70l-8 30 12-6 6 12 6-30M168 70l8 30-12-6-6 12-6-30"
      fill="#034e72"
      stroke="#6fc3e8"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

// One team for the whole stack: Access at the centre of linked tools
export const StackArt = () => (
  <svg viewBox="0 0 220 130" {...svgProps}>
    <circle
      cx="110"
      cy="65"
      r="50"
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.12"
      strokeDasharray="4 5"
    />
    <path
      d="M110 65L42 24M110 65l68-41M110 65l-68 41M110 65l68 41"
      stroke="#6fc3e8"
      strokeOpacity="0.6"
      strokeWidth="1.4"
    />
    <rect
      x="86"
      y="42"
      width="48"
      height="46"
      rx="12"
      fill="#046999"
      stroke="#6fc3e8"
      strokeWidth="1.6"
    />
    <text
      x="110"
      y="72"
      textAnchor="middle"
      fontSize="20"
      fontWeight="800"
      fill="#ffffff"
    >
      A
    </text>
    {/* Spreadsheet */}
    <g transform="translate(22 8)">
      <rect
        width="40"
        height="32"
        rx="7"
        fill="#18232e"
        stroke="#ffffff"
        strokeOpacity="0.25"
      />
      <path
        d="M0 11h40M0 21h40M14 0v32M27 0v32"
        stroke="#ffffff"
        strokeOpacity="0.2"
      />
      <rect
        x="14"
        y="11"
        width="13"
        height="10"
        fill="#6fc3e8"
        fillOpacity="0.5"
      />
    </g>
    {/* Document */}
    <g transform="translate(158 8)">
      <rect
        width="40"
        height="32"
        rx="7"
        fill="#18232e"
        stroke="#ffffff"
        strokeOpacity="0.25"
      />
      <path
        d="M9 10h22M9 16h16M9 22h20"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
    {/* Server */}
    <g transform="translate(22 90)">
      <rect
        width="40"
        height="32"
        rx="7"
        fill="#18232e"
        stroke="#ffffff"
        strokeOpacity="0.25"
      />
      <ellipse
        cx="20"
        cy="10"
        rx="9"
        ry="3"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="1.3"
      />
      <path
        d="M11 10v12c0 1.7 4 3 9 3s9-1.3 9-3V10"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="1.3"
      />
    </g>
    {/* Flow / automation */}
    <g transform="translate(158 90)">
      <rect
        width="40"
        height="32"
        rx="7"
        fill="#18232e"
        stroke="#ffffff"
        strokeOpacity="0.25"
      />
      <circle cx="11" cy="16" r="4" fill="#6fc3e8" />
      <circle
        cx="29"
        cy="10"
        r="3"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="1.3"
      />
      <circle
        cx="29"
        cy="22"
        r="3"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="1.3"
      />
      <path d="M15 15l11-4M15 17l11 4" stroke="#6fc3e8" strokeWidth="1.3" />
    </g>
  </svg>
);

// Honest advice: a speech bubble with a balance
export const HonestArt = () => (
  <svg viewBox="0 0 200 120" {...svgProps}>
    <path
      d="M30 12h140a14 14 0 0 1 14 14v56a14 14 0 0 1-14 14H82l-24 18V96H30a14 14 0 0 1-14-14V26a14 14 0 0 1 14-14z"
      fill="#18232e"
      stroke="#ffffff"
      strokeOpacity="0.2"
    />
    <path
      d="M100 28v54M80 82h40"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M62 38h76"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="100" cy="28" r="4" fill="#6fc3e8" />
    <path
      d="M62 38l-14 26h28zM138 38l-14 26h28z"
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.45"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M48 64a14 6 0 0 0 28 0z" fill="#046999" />
    <path d="M124 64a14 6 0 0 0 28 0z" fill="#046999" />
  </svg>
);

// Australia-wide: pins on a dotted map grid joined by a route
export const ReachArt = () => (
  <svg viewBox="0 0 200 120" {...svgProps}>
    {Array.from({ length: 7 }, (_, row) =>
      Array.from({ length: 11 }, (_, col) => (
        <circle
          key={`${row}-${col}`}
          cx={16 + col * 17}
          cy={12 + row * 16}
          r="1.6"
          fill="#ffffff"
          fillOpacity="0.18"
        />
      )),
    )}
    <path
      d="M40 70C62 40 92 36 112 54s38 26 58 4"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.8"
      strokeDasharray="5 4"
    />
    <path
      d="M112 54c-8 16-6 32 6 46"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.8"
      strokeDasharray="5 4"
    />
    {[
      [40, 70],
      [112, 54],
      [170, 58],
      [118, 100],
    ].map(([x, y], i) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path
          d="M0 0c-7-9-11-14-11-19a11 11 0 0 1 22 0c0 5-4 10-11 19z"
          fill={i === 1 ? "#046999" : "#1a2a3a"}
          stroke="#6fc3e8"
          strokeWidth="1.5"
        />
        <circle cy="-19" r="4" fill={i === 1 ? "#ffffff" : "#6fc3e8"} />
      </g>
    ))}
  </svg>
);

// Ways to work: quoted project
export const ProjectIcon = () => (
  <svg viewBox="0 0 40 40" {...svgProps}>
    <path
      d="M9 4h16l7 7v25H9z"
      fill="#1a2a3a"
      stroke="#6fc3e8"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M25 4v7h7" fill="none" stroke="#6fc3e8" strokeWidth="1.6" />
    <path
      d="M14 18h12M14 24h8"
      stroke="#ffffff"
      strokeOpacity="0.6"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="30" cy="31" r="7" fill="#0eaa0e" />
    <path
      d="M26.5 31l2.5 2.5 4.5-5"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Ways to work: ad hoc changes
export const ChangeIcon = () => (
  <svg viewBox="0 0 40 40" {...svgProps}>
    <rect
      x="4"
      y="8"
      width="26"
      height="24"
      rx="5"
      fill="#1a2a3a"
      stroke="#6fc3e8"
      strokeWidth="1.6"
    />
    <path
      d="M10 16h14M10 22h9"
      stroke="#ffffff"
      strokeOpacity="0.6"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M24 34l2-7 10-10 5 5-10 10z"
      fill="#046999"
      stroke="#6fc3e8"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

// Ways to work: ongoing support
export const OngoingIcon = () => (
  <svg viewBox="0 0 40 40" {...svgProps}>
    <rect
      x="5"
      y="8"
      width="30"
      height="27"
      rx="5"
      fill="#1a2a3a"
      stroke="#6fc3e8"
      strokeWidth="1.6"
    />
    <path
      d="M5 16h30M13 4v8M27 4v8"
      stroke="#6fc3e8"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M14 26a6 6 0 0 1 11-3M26 27a6 6 0 0 1-11 3"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);
