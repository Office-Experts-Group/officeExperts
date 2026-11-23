// /app/services/microsoft-access/(svgs)/AccessSignArt.jsx
// Spot illustrations for AccessSigns, one per tile, each drawn for the tile
// colour it sits on. Decorative: the tile heading carries the meaning.
//
// Hex values and their globals.scss tokens:
//   Light tiles:  #ffffff $white, #f7f8f9 $light-bg, #e3e8ec $line,
//                 #d4d6d9 $line-strong, #046999 $accent, #e8f4fa $accent-light,
//                 #0d1b2a $text-primary, #c53030 $error, #fff5f5 $error-bg
//   Accent tile:  #046999 $accent (tile), #034e72 $accent-dark, #ffffff $white,
//                 #6fc3e8 $accent-on-dark
//   Dark tiles:   #111820 $dark-bg (tile), #18232e $dark-surface,
//                 #1a2a3a $dark-mid, #6fc3e8 $accent-on-dark, #c53030 $error,
//                 #f08a8a error tint on dark (no token)

const svgProps = {
  "aria-hidden": "true",
  focusable: "false",
  fontFamily: "aptos",
};

// Slow: a frozen form with a spinner and a stalled progress bar (light tile)
export const SlowArt = () => (
  <svg viewBox="0 0 220 130" {...svgProps}>
    <rect
      x="10"
      y="8"
      width="200"
      height="114"
      rx="12"
      fill="#ffffff"
      stroke="#d4d6d9"
      strokeWidth="1.5"
    />
    <path d="M10 30h200" stroke="#e3e8ec" />
    {[24, 36, 48].map((cx) => (
      <circle key={cx} cx={cx} cy="19" r="3.5" fill="#d4d6d9" />
    ))}
    {[44, 62, 80].map((y) => (
      <g key={y}>
        <rect x="24" y={y} width="22" height="6" rx="3" fill="#e3e8ec" />
        <rect
          x="52"
          y={y - 4}
          width="56"
          height="14"
          rx="4"
          fill="#f7f8f9"
          stroke="#e3e8ec"
        />
      </g>
    ))}
    <circle cx="160" cy="66" r="25" fill="#e8f4fa" />
    <circle
      cx="160"
      cy="66"
      r="25"
      fill="none"
      stroke="#046999"
      strokeWidth="4"
      strokeDasharray="44 200"
      strokeLinecap="round"
      transform="rotate(-60 160 66)"
    />
    <path
      d="M151 52h18M151 80h18M153 52c0 8 14 10 14 14s-14 6-14 14M167 52c0 8-14 10-14 14s14 6 14 14"
      fill="none"
      stroke="#046999"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path d="M155 76h10l-5-4z" fill="#046999" />
    <rect x="24" y="102" width="172" height="8" rx="4" fill="#e3e8ec" />
    <rect x="24" y="102" width="58" height="8" rx="4" fill="#046999" />
  </svg>
);

// Repair message: a cracked database file and a warning (accent tile)
export const RepairArt = () => (
  <svg viewBox="0 0 220 130" {...svgProps}>
    <path
      d="M74 14h50l22 22v82H74z"
      fill="#ffffff"
      fillOpacity="0.14"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M124 14v22h22"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <rect x="88" y="52" width="44" height="30" rx="6" fill="#034e72" />
    <text
      x="110"
      y="73"
      textAnchor="middle"
      fontSize="18"
      fontWeight="800"
      fill="#ffffff"
    >
      A
    </text>
    <path
      d="M104 14l-6 22 14 10-10 18 16 12-8 24 6 18"
      fill="none"
      stroke="#034e72"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path
      d="M150 74l16 4-6 14z"
      fill="#ffffff"
      fillOpacity="0.3"
      stroke="#ffffff"
      strokeWidth="1.2"
    />
    <path
      d="M60 90l-14 6 10 10z"
      fill="#ffffff"
      fillOpacity="0.3"
      stroke="#ffffff"
      strokeWidth="1.2"
    />
    <path d="M158 22l20 34h-40z" fill="#ffffff" strokeLinejoin="round" />
    <text
      x="158"
      y="52"
      textAnchor="middle"
      fontSize="18"
      fontWeight="800"
      fill="#046999"
    >
      !
    </text>
    <path
      d="M40 30l10 6M36 48h12M186 90l-10 4M188 108l-12-2"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

// Size limit: a gauge with the needle in the red near 2 GB (dark tile)
export const LimitArt = () => (
  <svg viewBox="0 0 220 130" {...svgProps}>
    <path
      d="M40 104a70 70 0 0 1 140 0"
      fill="none"
      stroke="#1a2a3a"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <path
      d="M40 104a70 70 0 0 1 112-56"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <path
      d="M152 48a70 70 0 0 1 28 56"
      fill="none"
      stroke="#c53030"
      strokeWidth="14"
      strokeLinecap="round"
    />
    {[0, 30, 60, 90, 120, 150, 180].map((deg) => {
      const a = (Math.PI * (180 - deg)) / 180;
      const x1 = 110 + Math.cos(a) * 52;
      const y1 = 104 - Math.sin(a) * 52;
      const x2 = 110 + Math.cos(a) * 46;
      const y2 = 104 - Math.sin(a) * 46;
      return (
        <path
          key={deg}
          d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`}
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
    })}
    <path
      d="M110 104L164 68"
      stroke="#ffffff"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <circle
      cx="110"
      cy="104"
      r="8"
      fill="#18232e"
      stroke="#ffffff"
      strokeWidth="2"
    />
    <text x="24" y="126" fontSize="14" fill="#ffffff" fillOpacity="0.55">
      0
    </text>
    <text
      x="196"
      y="126"
      textAnchor="end"
      fontSize="14"
      fontWeight="700"
      fill="#f08a8a"
    >
      2 GB
    </text>
  </svg>
);

// Broke after an update: an #Error field and a missing piece (dark tile)
export const UpdateArt = () => (
  <svg viewBox="0 0 180 140" {...svgProps}>
    <rect
      x="8"
      y="22"
      width="132"
      height="108"
      rx="12"
      fill="#18232e"
      stroke="#ffffff"
      strokeOpacity="0.18"
    />
    <path d="M8 42h132" stroke="#ffffff" strokeOpacity="0.12" />
    {[20, 31, 42].map((cx) => (
      <circle key={cx} cx={cx} cy="32" r="3" fill="#ffffff" fillOpacity="0.2" />
    ))}
    <rect
      x="20"
      y="54"
      width="24"
      height="6"
      rx="3"
      fill="#ffffff"
      fillOpacity="0.2"
    />
    <rect
      x="52"
      y="49"
      width="76"
      height="17"
      rx="4"
      fill="#1a2a3a"
      stroke="#ffffff"
      strokeOpacity="0.12"
    />
    <text x="58" y="62" fontSize="14" fontWeight="700" fill="#f08a8a">
      #Error
    </text>
    <rect
      x="20"
      y="80"
      width="24"
      height="6"
      rx="3"
      fill="#ffffff"
      fillOpacity="0.2"
    />
    <path
      d="M52 75h30v6a5 5 0 1 0 0 10v6H52z"
      fill="#1a2a3a"
      stroke="#ffffff"
      strokeOpacity="0.12"
    />
    <path
      d="M86 75h42v22H86v-6a5 5 0 1 0 0-10z"
      fill="none"
      stroke="#f08a8a"
      strokeWidth="1.5"
      strokeDasharray="4 3"
    />
    <g transform="translate(118 104) rotate(-14)">
      <path
        d="M0 0h42v22H0v-6a5 5 0 1 0 0-10z"
        fill="#c53030"
        fillOpacity="0.35"
        stroke="#f08a8a"
        strokeWidth="1.5"
      />
    </g>
    <circle
      cx="150"
      cy="30"
      r="22"
      fill="#111820"
      stroke="#6fc3e8"
      strokeWidth="1.5"
    />
    <path
      d="M140 26a11 11 0 0 1 19-5M160 34a11 11 0 0 1-19 5"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M159 15v6h-6M141 45v-6h6"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Remote staff: home laptop, office and a broken link between them (light tile)
export const RemoteArt = () => (
  <svg viewBox="0 0 180 140" {...svgProps}>
    <path
      d="M12 82l38-30 38 30v48H12z"
      fill="#ffffff"
      stroke="#d4d6d9"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M6 86l44-36 44 36"
      fill="none"
      stroke="#046999"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="30"
      y="98"
      width="40"
      height="24"
      rx="3"
      fill="#e8f4fa"
      stroke="#046999"
      strokeWidth="1.4"
    />
    <path
      d="M24 124h52"
      stroke="#046999"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <rect
      x="118"
      y="20"
      width="52"
      height="110"
      rx="6"
      fill="#ffffff"
      stroke="#d4d6d9"
      strokeWidth="1.6"
    />
    {[34, 52, 70, 88].map((y) =>
      [128, 148].map((x) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="12"
          height="10"
          rx="2"
          fill="#e8f4fa"
          stroke="#d4d6d9"
        />
      )),
    )}
    <rect x="136" y="110" width="16" height="20" rx="2" fill="#046999" />
    <path
      d="M74 92C86 70 96 62 104 58"
      fill="none"
      stroke="#046999"
      strokeWidth="1.8"
      strokeDasharray="5 4"
    />
    <path
      d="M112 54c4-3 6-4 8-5"
      fill="none"
      stroke="#046999"
      strokeWidth="1.8"
      strokeDasharray="5 4"
    />
    <path
      d="M100 50l6 6M106 50l-6 6"
      stroke="#c53030"
      strokeWidth="2.2"
      strokeLinecap="round"
      transform="translate(2 0)"
    />
    <path
      d="M70 34a12 12 0 0 1 23-4 9 9 0 0 1 3 18H72a8 8 0 0 1-2-14z"
      fill="#fff5f5"
      stroke="#c53030"
      strokeWidth="1.5"
    />
    <path
      d="M81 34v6M81 44v.5"
      stroke="#c53030"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
