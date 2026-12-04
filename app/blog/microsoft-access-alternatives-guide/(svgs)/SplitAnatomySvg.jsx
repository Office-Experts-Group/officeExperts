// /app/blog/microsoft-access-alternatives-guide/(svgs)/SplitAnatomySvg.jsx
// Annotated anatomy of a split Access database: front-end, linked tables, cloud or
// server back-end, optional layers. Numbered pins with left and right callouts.
// Hex values and the tokens they match:
//   #046999 $accent, #034e72 $accent-dark, #e8f4fa $accent-light,
//   #0d1b2a $text-primary, #4a5568 $text-secondary, #94a3b8 slate (muted lines)

const PIN = { fill: "#046999" };

function Pin({ x, y, n }) {
  return (
    <g>
      <circle cx={x} cy={y} r="13" {...PIN} />
      <text
        x={x}
        y={y + 5}
        fontSize="14"
        fontWeight="700"
        fill="#fff"
        textAnchor="middle"
      >
        {n}
      </text>
    </g>
  );
}

export default function SplitAnatomySvg() {
  return (
    <svg
      viewBox="0 0 660 470"
      role="img"
      aria-labelledby="aag-anatomy-title aag-anatomy-desc"
      fontFamily="aptos"
    >
      <title id="aag-anatomy-title">Anatomy of a split Access database</title>
      <desc id="aag-anatomy-desc">
        A stack of four layers. One: each person runs their own copy of the
        Access front-end with the same forms, reports and VBA. Two: linked
        tables connect the front-end to the data. Three: SQL Server or Azure SQL
        holds the data. Four: optional mobile, dashboard and web layers can use
        the same database later.
      </desc>

      {/* Layer 1: Access front-end copies */}
      <rect
        x="266"
        y="40"
        width="160"
        height="112"
        rx="12"
        fill="#f2f8fb"
        stroke="#bcd6e4"
      />
      <rect
        x="258"
        y="32"
        width="160"
        height="112"
        rx="12"
        fill="#f2f8fb"
        stroke="#bcd6e4"
      />
      <rect
        x="250"
        y="24"
        width="160"
        height="112"
        rx="12"
        fill="#fff"
        stroke="#046999"
        strokeWidth="2"
      />
      <path
        d="M250 36a12 12 0 0 1 12-12h136a12 12 0 0 1 12 12v14H250z"
        fill="#046999"
      />
      <text x="262" y="42" fontSize="14" fontWeight="700" fill="#fff">
        Access front-end
      </text>
      <path
        d="M262 64h40M262 96h32"
        stroke="#94a3b8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="262"
        y="71"
        width="100"
        height="16"
        rx="4"
        fill="#f7f8f9"
        stroke="#cfdde6"
      />
      <rect
        x="262"
        y="103"
        width="100"
        height="16"
        rx="4"
        fill="#f7f8f9"
        stroke="#cfdde6"
      />
      <path
        d="M376 122v-18M386 122v-28M396 122v-12"
        stroke="#046999"
        strokeWidth="7"
      />

      {/* connectors */}
      <path d="M330 152v24M330 228v28" stroke="#046999" strokeWidth="2" />

      {/* Layer 2: linked tables */}
      <rect
        x="250"
        y="176"
        width="160"
        height="52"
        rx="10"
        fill="#e8f4fa"
        stroke="rgba(4,105,153,0.28)"
      />
      {[262, 314, 366].map((x) => (
        <g key={x} fill="#fff" stroke="#046999" strokeWidth="1.6">
          <rect x={x} y="190" width="32" height="24" rx="4" />
          <path d={`M${x} 198h32M${x + 16} 198v16`} fill="none" />
        </g>
      ))}
      {[298, 350].map((x) => (
        <g key={x} fill="#e8f4fa" stroke="#046999" strokeWidth="1.5">
          <rect x={x - 3} y="198" width="9" height="7" rx="3.5" />
          <rect x={x + 2} y="198" width="9" height="7" rx="3.5" />
        </g>
      ))}

      {/* Layer 3: database */}
      <path
        d="M268 256v88c0 8 28 14 62 14s62-6 62-14v-88"
        fill="#e8f4fa"
        stroke="#046999"
        strokeWidth="2"
      />
      <ellipse
        cx="330"
        cy="256"
        rx="62"
        ry="14"
        fill="#fff"
        stroke="#046999"
        strokeWidth="2"
      />
      <path
        d="M268 282c0 8 28 14 62 14s62-6 62-14"
        fill="none"
        stroke="#046999"
        strokeWidth="1.6"
      />
      <text
        x="330"
        y="318"
        fontSize="15"
        fontWeight="700"
        fill="#034e72"
        textAnchor="middle"
      >
        SQL Server or
      </text>
      <text
        x="330"
        y="336"
        fontSize="15"
        fontWeight="700"
        fill="#034e72"
        textAnchor="middle"
      >
        Azure SQL
      </text>

      {/* Layer 4: optional layers */}
      <g fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4">
        <path d="M330 358v18M274 376h112M274 376v16M330 376v16M386 376v16" />
      </g>
      <g fill="#fff" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3">
        <rect x="252" y="392" width="44" height="44" rx="10" />
        <rect x="308" y="392" width="44" height="44" rx="10" />
        <rect x="364" y="392" width="44" height="44" rx="10" />
      </g>
      <g
        fill="none"
        stroke="#046999"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="267" y="400" width="14" height="28" rx="3" />
        <path d="M272 423h4" />
        <path
          d="M322 425v-9M330 425v-17M338 425v-12"
          strokeWidth="5"
          strokeLinecap="butt"
        />
        <rect x="374" y="402" width="24" height="24" rx="3" />
        <path d="M374 409h24" />
      </g>

      {/* Pins and leaders */}
      <g stroke="#94a3b8" strokeWidth="1.5">
        <path d="M222 64h15" />
        <path d="M423 202h17" />
        <path d="M222 300h15" />
        <path d="M421 414h19" />
      </g>
      <Pin x={250} y={64} n="1" />
      <Pin x={410} y={202} n="2" />
      <Pin x={268} y={300} n="3" />
      <Pin x={408} y={414} n="4" />

      {/* Callouts */}
      <g fill="#4a5568" fontSize="14">
        <text x="12" y="48" fontSize="15" fontWeight="700" fill="#0d1b2a">
          Your Access front-end
        </text>
        <text x="12" y="70">
          Forms, reports and VBA
        </text>
        <text x="12" y="88">
          carry across, so staff
        </text>
        <text x="12" y="106">
          keep the screens they
        </text>
        <text x="12" y="124">
          already know.
        </text>

        <text x="446" y="186" fontSize="15" fontWeight="700" fill="#0d1b2a">
          Linked tables
        </text>
        <text x="446" y="206">
          Access reads and writes
        </text>
        <text x="446" y="224">
          server data through linked
        </text>
        <text x="446" y="242">
          tables, so more people can
        </text>
        <text x="446" y="260">
          work at once.
        </text>

        <text x="12" y="284" fontSize="15" fontWeight="700" fill="#0d1b2a">
          Your data, in one place
        </text>
        <text x="12" y="304">
          SQL Server or Azure SQL
        </text>
        <text x="12" y="322">
          holds the tables, with
        </text>
        <text x="12" y="340">
          proper backups, security
        </text>
        <text x="12" y="358">
          and access control.
        </text>

        <text x="446" y="398" fontSize="15" fontWeight="700" fill="#0d1b2a">
          Add layers when ready
        </text>
        <text x="446" y="418">
          Power Apps, dashboards or
        </text>
        <text x="446" y="436">
          a web front-end can all
        </text>
        <text x="446" y="454">
          use the same database.
        </text>
      </g>
    </svg>
  );
}
