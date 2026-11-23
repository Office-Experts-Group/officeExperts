// /app/services/microsoft-access/(svgs)/AccessServiceArt.jsx
// Spot illustrations for AccessServices, one per tile, drawn for the tile
// colour they sit on. Decorative: the tile heading carries the meaning.
//
// Hex values and their globals.scss tokens:
//   Light tiles:  #f7f8f9 $light-bg (tile), #ffffff $white, #e3e8ec $line,
//                 #d4d6d9 $line-strong, #046999 $accent, #034e72 $accent-dark,
//                 #e8f4fa $accent-light, #0d1b2a $text-primary,
//                 #9a9da1 $text-muted, #4a5568 $text-secondary, #0eaa0e $success
//   Accent tiles: #046999 $accent (tile), #034e72 $accent-dark, #ffffff $white,
//                 #6fc3e8 $accent-on-dark
//   Dark tiles:   #111820 $dark-bg (tile), #18232e $dark-surface,
//                 #1a2a3a $dark-mid, #6fc3e8 $accent-on-dark, #0eaa0e $success

const svgProps = {
  "aria-hidden": "true",
  focusable: "false",
  fontFamily: "aptos",
};

// Feature tile: a custom system. Form, related tables, generated document and
// email (dark tile)
export const BuildArt = () => (
  <svg viewBox="0 0 380 190" {...svgProps}>
    {/* Form */}
    <rect
      x="6"
      y="14"
      width="150"
      height="164"
      rx="12"
      fill="#18232e"
      stroke="#ffffff"
      strokeOpacity="0.16"
    />
    <path d="M6 38h150" stroke="#ffffff" strokeOpacity="0.12" />
    <text x="20" y="31" fontSize="14" fontWeight="700" fill="#ffffff">
      Jobs
    </text>
    {[52, 78, 104].map((y, i) => (
      <g key={y}>
        <rect
          x="20"
          y={y + 6}
          width="30"
          height="6"
          rx="3"
          fill="#ffffff"
          fillOpacity="0.25"
        />
        <rect
          x="58"
          y={y}
          width="84"
          height="18"
          rx="4"
          fill="#1a2a3a"
          stroke="#ffffff"
          strokeOpacity="0.12"
        />
        <rect
          x="64"
          y={y + 6}
          width={[48, 62, 36][i]}
          height="6"
          rx="3"
          fill={i === 2 ? "#6fc3e8" : "#ffffff"}
          fillOpacity={i === 2 ? 1 : 0.6}
        />
      </g>
    ))}
    <rect x="20" y="138" width="56" height="24" rx="6" fill="#046999" />
    <text
      x="48"
      y="155"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#ffffff"
    >
      Save
    </text>
    <rect
      x="84"
      y="138"
      width="58"
      height="24"
      rx="6"
      fill="none"
      stroke="#6fc3e8"
    />
    <text
      x="113"
      y="155"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#6fc3e8"
    >
      Quote
    </text>

    {/* Related tables */}
    {[
      [178, 22, "Clients"],
      [178, 82, "Jobs"],
      [178, 142, "Items"],
    ].map(([x, y, name]) => (
      <g key={name}>
        <rect
          x={x}
          y={y}
          width="92"
          height="40"
          rx="8"
          fill="#1a2a3a"
          stroke="#6fc3e8"
          strokeOpacity="0.55"
        />
        <text
          x={x + 12}
          y={y + 18}
          fontSize="14"
          fontWeight="700"
          fill="#ffffff"
        >
          {name}
        </text>
        <rect
          x={x + 12}
          y={y + 26}
          width="52"
          height="5"
          rx="2.5"
          fill="#ffffff"
          fillOpacity="0.3"
        />
      </g>
    ))}
    <path
      d="M270 42h10v60h-10M270 102h10v60h-10"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.4"
    />
    <path
      d="M156 96h22"
      stroke="#6fc3e8"
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />

    {/* Generated document */}
    <path d="M298 18h48l16 16v74h-64z" fill="#ffffff" />
    <path d="M346 18v16h16" fill="none" stroke="#d4d6d9" strokeWidth="1.4" />
    <rect x="308" y="30" width="26" height="6" rx="2" fill="#046999" />
    {[46, 56, 66].map((y, i) => (
      <rect
        key={y}
        x="308"
        y={y}
        width={[44, 36, 40][i]}
        height="5"
        rx="2.5"
        fill="#d4d6d9"
      />
    ))}
    <rect x="308" y="78" width="44" height="20" rx="3" fill="#e8f4fa" />
    <path d="M308 88h44M330 78v20" stroke="#ffffff" strokeWidth="1.4" />
    <path
      d="M280 62c8 0 10-8 18-8"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />

    {/* Email */}
    <rect
      x="298"
      y="126"
      width="64"
      height="44"
      rx="7"
      fill="#18232e"
      stroke="#6fc3e8"
      strokeWidth="1.4"
    />
    <path
      d="M302 132l28 20 28-20"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="360" cy="128" r="9" fill="#0eaa0e" />
    <path
      d="M355.5 128l3 3 5-5.5"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M280 122c8 0 10 16 18 16"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />
  </svg>
);

// Online and cloud: database inside a cloud, reached from a laptop and a phone
// (accent tile)
export const CloudArt = () => (
  <svg viewBox="0 0 190 130" {...svgProps}>
    <path
      d="M48 62a26 26 0 0 1 50-12 20 20 0 0 1 36 6 18 18 0 0 1 4 36H52a20 20 0 0 1-4-30z"
      fill="#ffffff"
      fillOpacity="0.14"
      stroke="#ffffff"
      strokeWidth="1.8"
    />
    <ellipse
      cx="96"
      cy="58"
      rx="16"
      ry="5"
      fill="#034e72"
      stroke="#ffffff"
      strokeWidth="1.4"
    />
    <path
      d="M80 58v20c0 2.8 7.2 5 16 5s16-2.2 16-5V58"
      fill="#034e72"
      stroke="#ffffff"
      strokeWidth="1.4"
    />
    <path
      d="M80 68c0 2.8 7.2 5 16 5s16-2.2 16-5"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.4"
    />
    <rect
      x="12"
      y="104"
      width="44"
      height="20"
      rx="3"
      fill="#034e72"
      stroke="#ffffff"
      strokeWidth="1.4"
    />
    <path
      d="M6 126h56"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <rect
      x="148"
      y="96"
      width="22"
      height="32"
      rx="4"
      fill="#034e72"
      stroke="#ffffff"
      strokeWidth="1.4"
    />
    <circle cx="159" cy="122" r="1.6" fill="#ffffff" />
    <path
      d="M40 102c4-8 10-10 18-10M152 94c-2-4-6-6-14-4"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.8"
      strokeDasharray="4 3"
    />
    <circle cx="58" cy="92" r="3" fill="#ffffff" />
    <circle cx="138" cy="90" r="3" fill="#ffffff" />
  </svg>
);

// SQL Server back end: Access file sending its tables to a server (light tile)
export const SqlArt = () => (
  <svg viewBox="0 0 190 130" {...svgProps}>
    <path
      d="M10 24h40l14 14v70H10z"
      fill="#ffffff"
      stroke="#d4d6d9"
      strokeWidth="1.6"
    />
    <path d="M50 24v14h14" fill="none" stroke="#d4d6d9" strokeWidth="1.6" />
    <rect x="20" y="56" width="34" height="24" rx="5" fill="#046999" />
    <text
      x="37"
      y="73"
      textAnchor="middle"
      fontSize="15"
      fontWeight="800"
      fill="#ffffff"
    >
      A
    </text>
    <text x="37" y="99" textAnchor="middle" fontSize="14" fill="#4a5568">
      Forms
    </text>
    {[46, 64, 82].map((y, i) => (
      <g key={y} transform={`translate(${78 + i * 6} ${y})`}>
        <rect
          width="34"
          height="12"
          rx="3"
          fill="#e8f4fa"
          stroke="#046999"
          strokeWidth="1.2"
        />
        <path d="M11 0v12M22 0v12" stroke="#046999" strokeWidth="1" />
      </g>
    ))}
    <path
      d="M78 104h46l-6-5M124 104l-6 5"
      fill="none"
      stroke="#046999"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <ellipse
      cx="156"
      cy="32"
      rx="26"
      ry="8"
      fill="#ffffff"
      stroke="#046999"
      strokeWidth="1.6"
    />
    <path
      d="M130 32v74c0 4.4 11.6 8 26 8s26-3.6 26-8V32"
      fill="#ffffff"
      stroke="#046999"
      strokeWidth="1.6"
    />
    <path
      d="M130 56c0 4.4 11.6 8 26 8s26-3.6 26-8M130 80c0 4.4 11.6 8 26 8s26-3.6 26-8"
      fill="none"
      stroke="#046999"
      strokeWidth="1.4"
    />
    <circle cx="170" cy="46" r="2.5" fill="#046999" />
    <circle cx="170" cy="70" r="2.5" fill="#046999" />
    <circle cx="170" cy="94" r="2.5" fill="#0eaa0e" />
  </svg>
);

// Upgrades and conversions: an old .mdb file converted to .accdb (light tile)
export const UpgradeArt = () => (
  <svg viewBox="0 0 220 110" {...svgProps}>
    <path
      d="M14 18h44l14 14v66H14z"
      fill="#ffffff"
      stroke="#d4d6d9"
      strokeWidth="1.6"
      strokeDasharray="5 3"
    />
    <path d="M58 18v14h14" fill="none" stroke="#d4d6d9" strokeWidth="1.6" />
    <text
      x="43"
      y="66"
      textAnchor="middle"
      fontSize="15"
      fontWeight="700"
      fill="#9a9da1"
    >
      .mdb
    </text>
    <path
      d="M30 80h26M30 88h18"
      stroke="#e3e8ec"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M86 58h44"
      stroke="#046999"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M122 50l9 8-9 8"
      fill="none"
      stroke="#046999"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="108" cy="34" r="12" fill="#e8f4fa" />
    <path
      d="M102 34a6 6 0 0 1 10-4M114 36a6 6 0 0 1-10 4"
      fill="none"
      stroke="#046999"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M146 18h44l14 14v66h-58z"
      fill="#ffffff"
      stroke="#046999"
      strokeWidth="1.8"
    />
    <path d="M190 18v14h14" fill="none" stroke="#046999" strokeWidth="1.8" />
    <text
      x="175"
      y="66"
      textAnchor="middle"
      fontSize="15"
      fontWeight="800"
      fill="#046999"
    >
      .accdb
    </text>
    <path
      d="M160 80h30M160 88h22"
      stroke="#e8f4fa"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

// Optimisation and repair: speed gauge in the fast zone and a spanner
// (light tile)
export const TuneArt = () => (
  <svg viewBox="0 0 220 118" {...svgProps}>
    <path
      d="M30 92a54 54 0 0 1 108 0"
      fill="none"
      stroke="#e3e8ec"
      strokeWidth="10"
      strokeLinecap="round"
    />
    <path
      d="M30 92a54 54 0 0 1 98-31"
      fill="none"
      stroke="#046999"
      strokeWidth="10"
      strokeLinecap="round"
    />
    <path
      d="M84 92l36-28"
      stroke="#0d1b2a"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <circle
      cx="84"
      cy="92"
      r="7"
      fill="#ffffff"
      stroke="#0d1b2a"
      strokeWidth="2"
    />
    <text x="24" y="115" fontSize="14" fill="#9a9da1">
      Slow
    </text>
    <text
      x="144"
      y="115"
      textAnchor="end"
      fontSize="14"
      fontWeight="700"
      fill="#046999"
    >
      Fast
    </text>
    <g transform="translate(190 30) rotate(40)">
      <path
        d="M-5 0v48a5 5 0 0 0 10 0V0"
        fill="#ffffff"
        stroke="#034e72"
        strokeWidth="1.8"
      />
      <path
        d="M-14-6a14 14 0 0 1 9-13v11h10v-11a14 14 0 0 1 9 13 14 14 0 0 1-9 13H-5a14 14 0 0 1-9-13z"
        fill="#e8f4fa"
        stroke="#034e72"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

// 3rd party integration: Access in the middle, linked to accounts, CRM, email
// and a spreadsheet (light tile)
export const IntegrateArt = () => (
  <svg viewBox="0 0 220 110" {...svgProps}>
    <path
      d="M110 55L36 24M110 55L36 86M110 55l74-31M110 55l74 31"
      stroke="#046999"
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />
    <rect x="88" y="34" width="44" height="42" rx="10" fill="#046999" />
    <text
      x="110"
      y="61"
      textAnchor="middle"
      fontSize="18"
      fontWeight="800"
      fill="#ffffff"
    >
      A
    </text>
    {/* Accounts ledger */}
    <g transform="translate(14 8)">
      <rect
        width="40"
        height="32"
        rx="6"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <text
        x="20"
        y="22"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill="#034e72"
      >
        $
      </text>
    </g>
    {/* CRM contact card */}
    <g transform="translate(14 70)">
      <rect
        width="40"
        height="32"
        rx="6"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <circle
        cx="13"
        cy="13"
        r="5"
        fill="#e8f4fa"
        stroke="#046999"
        strokeWidth="1.2"
      />
      <path
        d="M6 25c1.5-4 4-5 7-5s5.5 1 7 5M24 11h10M24 18h8"
        fill="none"
        stroke="#046999"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </g>
    {/* Email */}
    <g transform="translate(166 8)">
      <rect
        width="40"
        height="32"
        rx="6"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <path
        d="M5 8l15 11 15-11"
        fill="none"
        stroke="#046999"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
    {/* Spreadsheet */}
    <g transform="translate(166 70)">
      <rect
        width="40"
        height="32"
        rx="6"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <path
        d="M0 11h40M0 21h40M14 0v32M27 0v32"
        stroke="#d4d6d9"
        strokeWidth="1.2"
      />
      <rect
        x="14"
        y="11"
        width="13"
        height="10"
        fill="#046999"
        fillOpacity="0.3"
      />
    </g>
  </svg>
);

// Power BI: database feeding a live dashboard (dark tile)
export const ReportArt = () => (
  <svg viewBox="0 0 200 130" {...svgProps}>
    <ellipse
      cx="32"
      cy="34"
      rx="22"
      ry="7"
      fill="#1a2a3a"
      stroke="#6fc3e8"
      strokeWidth="1.4"
    />
    <path
      d="M10 34v52c0 3.9 9.8 7 22 7s22-3.1 22-7V34"
      fill="#1a2a3a"
      stroke="#6fc3e8"
      strokeWidth="1.4"
    />
    <path
      d="M10 52c0 3.9 9.8 7 22 7s22-3.1 22-7M10 70c0 3.9 9.8 7 22 7s22-3.1 22-7"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="1.2"
      strokeOpacity="0.6"
    />
    <path
      d="M58 60h20"
      stroke="#6fc3e8"
      strokeWidth="1.8"
      strokeDasharray="4 3"
    />
    <rect
      x="82"
      y="10"
      width="112"
      height="110"
      rx="12"
      fill="#18232e"
      stroke="#ffffff"
      strokeOpacity="0.16"
    />
    <circle
      cx="112"
      cy="44"
      r="18"
      fill="none"
      stroke="#1a2a3a"
      strokeWidth="9"
    />
    <circle
      cx="112"
      cy="44"
      r="18"
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="9"
      strokeDasharray="78 200"
      transform="rotate(-90 112 44)"
    />
    <rect
      x="140"
      y="28"
      width="42"
      height="6"
      rx="3"
      fill="#ffffff"
      fillOpacity="0.35"
    />
    <text x="140" y="56" fontSize="16" fontWeight="800" fill="#ffffff">
      $84k
    </text>
    {[0.45, 0.6, 0.5, 0.8, 0.7, 1].map((v, i) => (
      <rect
        key={i}
        x={96 + i * 15}
        y={108 - 34 * v}
        width="10"
        height={34 * v}
        rx="2"
        fill="#6fc3e8"
        fillOpacity={i === 5 ? 1 : 0.45}
      />
    ))}
    <path d="M92 108h96" stroke="#ffffff" strokeOpacity="0.18" />
  </svg>
);

// Help and training: headset and a conversation that ends in a tick
// (accent tile)
export const SupportArt = () => (
  <svg viewBox="0 0 200 130" {...svgProps}>
    <path
      d="M24 70V58a34 34 0 0 1 68 0v12"
      fill="none"
      stroke="#ffffff"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect
      x="16"
      y="64"
      width="18"
      height="30"
      rx="7"
      fill="#034e72"
      stroke="#ffffff"
      strokeWidth="1.6"
    />
    <rect
      x="82"
      y="64"
      width="18"
      height="30"
      rx="7"
      fill="#034e72"
      stroke="#ffffff"
      strokeWidth="1.6"
    />
    <path
      d="M91 94c0 12-10 18-24 18h-6"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <rect x="48" y="106" width="14" height="10" rx="5" fill="#ffffff" />
    <path
      d="M114 18h70a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8h-46l-14 12V60h-10a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z"
      fill="#ffffff"
      fillOpacity="0.16"
      stroke="#ffffff"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M124 32h50M124 44h34"
      stroke="#ffffff"
      strokeWidth="3"
      strokeLinecap="round"
      strokeOpacity="0.8"
    />
    <path
      d="M124 76h56a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8h-8v10l-12-10h-36a8 8 0 0 1-8-8V84a8 8 0 0 1 8-8z"
      fill="#ffffff"
      strokeLinejoin="round"
    />
    <circle cx="136" cy="93" r="8" fill="#0eaa0e" />
    <path
      d="M131.5 93l3 3 5-5.5"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M152 89h22M152 98h14"
      stroke="#046999"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);
