// /app/services/microsoft-access/(svgs)/AccessIntroDiagram.jsx
// Informative diagram for AccessIntro: how a split Access database fits
// together. Team (own front end copies) → Access front end (forms, queries,
// reports, VBA code) → linked tables → back end tables with relationships
// (SQL Server, Azure SQL or a shared file) → results (Excel, email, Power BI).
// Light palette, sits on a white section.
//
// Hex values and their globals.scss tokens:
//   #0d1b2a $text-primary   #4a5568 $text-secondary   #9a9da1 $text-muted
//   #046999 $accent         #034e72 $accent-dark      #e8f4fa $accent-light
//   #f7f8f9 $light-bg       #e3e8ec $line             #d4d6d9 $line-strong
//   #ffffff $white          #111820 $dark-bg          #6fc3e8 $accent-on-dark

const TEAM = [
  { label: "Office", y: 160 },
  { label: "Site office", y: 240 },
  { label: "From home", y: 320 },
];

const TABLES = [
  { name: "tblClients", y: 124 },
  { name: "tblJobs", y: 204 },
  { name: "tblInvoices", y: 284 },
];

const OUTPUTS = [
  { label: "Excel", y: 160 },
  { label: "Email", y: 240 },
  { label: "Power BI", y: 320 },
];

// One tile in the front end card: title plus its own little drawing
const Tile = ({ x, y, title, children }) => (
  <g>
    <rect
      x={x}
      y={y}
      width="126"
      height="116"
      rx="12"
      fill="#ffffff"
      stroke="#e3e8ec"
    />
    <text x={x + 14} y={y + 26} fontSize="14" fontWeight="700" fill="#0d1b2a">
      {title}
    </text>
    <g transform={`translate(${x} ${y})`}>{children}</g>
  </g>
);

const AccessIntroDiagram = () => (
  <svg
    viewBox="0 46 1000 374"
    role="img"
    aria-labelledby="access-intro-diagram-title access-intro-diagram-desc"
    fontFamily="aptos"
  >
    <title id="access-intro-diagram-title">
      How a split Microsoft Access database works
    </title>
    <desc id="access-intro-diagram-desc">
      Each person in the office, a site office or at home runs their own copy of
      the Access front end, which holds the forms, queries, reports and VBA
      code. Linked tables connect every copy to one back end that holds the data
      in related tables such as clients, jobs and invoices, on SQL Server, Azure
      SQL or a shared Access file. From there the data flows out to Excel, email
      and Power BI.
    </desc>

    {/* ── Column titles ── */}
    <text x="20" y="88" fontSize="16" fontWeight="700" fill="#0d1b2a">
      Your team
    </text>
    <text x="20" y="108" fontSize="14" fill="#4a5568">
      Each with a copy
    </text>

    {/* ── Team ── */}
    {TEAM.map((person) => (
      <g key={person.label}>
        <rect
          x="22"
          y={person.y - 24}
          width="58"
          height="38"
          rx="6"
          fill="#ffffff"
          stroke="#d4d6d9"
          strokeWidth="1.5"
        />
        <rect
          x="30"
          y={person.y - 16}
          width="42"
          height="6"
          rx="3"
          fill="#e8f4fa"
        />
        <rect
          x="30"
          y={person.y - 6}
          width="28"
          height="5"
          rx="2.5"
          fill="#d4d6d9"
        />
        <rect
          x="30"
          y={person.y + 2}
          width="34"
          height="5"
          rx="2.5"
          fill="#d4d6d9"
        />
        <path
          d={`M44 ${person.y + 14}v8M36 ${person.y + 24}h22`}
          stroke="#d4d6d9"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text
          x="94"
          y={person.y - 2}
          fontSize="14"
          fontWeight="700"
          fill="#0d1b2a"
        >
          {person.label}
        </text>
        <text x="94" y={person.y + 18} fontSize="14" fill="#4a5568">
          Front end copy
        </text>
        <path
          d={`M204 ${person.y}C236 ${person.y} 240 220 268 220`}
          fill="none"
          stroke="#046999"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
      </g>
    ))}

    {/* ── Front end card ── */}
    <rect
      x="270"
      y="56"
      width="300"
      height="350"
      rx="18"
      fill="#f7f8f9"
      stroke="#e3e8ec"
    />
    <text x="290" y="88" fontSize="16" fontWeight="700" fill="#0d1b2a">
      Access front end
    </text>
    <text x="290" y="108" fontSize="14" fill="#4a5568">
      What your team sees and uses
    </text>

    <Tile x={290} y={128} title="Forms">
      {[44, 64, 84].map((ty) => (
        <g key={ty}>
          <rect x="14" y={ty} width="26" height="6" rx="3" fill="#d4d6d9" />
          <rect
            x="46"
            y={ty - 4}
            width="66"
            height="14"
            rx="4"
            fill="#ffffff"
            stroke="#d4d6d9"
          />
        </g>
      ))}
      <rect x="72" y="100" width="40" height="10" rx="3" fill="#046999" />
    </Tile>

    <Tile x={424} y={128} title="Queries">
      <path
        d="M14 42h34l-12 14v14l-10 6V56z"
        fill="#e8f4fa"
        stroke="#046999"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {[44, 62, 80, 98].map((ty, i) => (
        <rect
          key={ty}
          x="58"
          y={ty}
          width={i === 1 ? 54 : 40 + i * 4}
          height="8"
          rx="4"
          fill={i === 1 ? "#046999" : "#d4d6d9"}
        />
      ))}
    </Tile>

    <Tile x={290} y={254} title="Reports">
      <path
        d="M16 40h44l10 10v56H16z"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <path d="M60 40v10h10" fill="none" stroke="#d4d6d9" strokeWidth="1.5" />
      {[
        [24, 18],
        [34, 28],
        [44, 22],
        [54, 36],
      ].map(([bx, bh]) => (
        <rect
          key={bx}
          x={bx}
          y={98 - bh}
          width="7"
          height={bh}
          rx="1.5"
          fill="#046999"
        />
      ))}
      <rect x="80" y="54" width="32" height="6" rx="3" fill="#d4d6d9" />
      <rect x="80" y="68" width="24" height="6" rx="3" fill="#d4d6d9" />
      <rect x="80" y="82" width="30" height="6" rx="3" fill="#d4d6d9" />
    </Tile>

    <Tile x={424} y={254} title="VBA code">
      <rect x="12" y="38" width="102" height="68" rx="8" fill="#111820" />
      <path
        d="M24 52l-6 5 6 5M102 52l6 5-6 5"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="34" y="54" width="40" height="5" rx="2.5" fill="#6fc3e8" />
      <rect
        x="40"
        y="66"
        width="48"
        height="5"
        rx="2.5"
        fill="#ffffff"
        fillOpacity="0.55"
      />
      <rect
        x="40"
        y="78"
        width="32"
        height="5"
        rx="2.5"
        fill="#ffffff"
        fillOpacity="0.55"
      />
      <rect x="34" y="90" width="22" height="5" rx="2.5" fill="#6fc3e8" />
    </Tile>

    {/* ── Linked tables ── */}
    {[
      [170, 150],
      [220, 230],
      [270, 310],
    ].map(([from, to]) => (
      <path
        key={from}
        d={`M572 ${from}C606 ${from} 606 ${to} 638 ${to}`}
        fill="none"
        stroke="#046999"
        strokeWidth="1.8"
      />
    ))}
    <text
      x="605"
      y="392"
      fontSize="14"
      fontWeight="700"
      fill="#046999"
      textAnchor="middle"
    >
      Linked
    </text>
    <text
      x="605"
      y="410"
      fontSize="14"
      fontWeight="700"
      fill="#046999"
      textAnchor="middle"
    >
      tables
    </text>
    <path
      d="M605 374V330"
      stroke="#046999"
      strokeWidth="1.4"
      strokeDasharray="3 3"
    />

    {/* ── Back end panel ── */}
    <rect
      x="640"
      y="56"
      width="210"
      height="350"
      rx="18"
      fill="#e8f4fa"
      stroke="#cfe5f1"
    />
    <g transform="translate(818 74)">
      <ellipse
        cx="10"
        cy="4"
        rx="10"
        ry="4"
        fill="#ffffff"
        stroke="#046999"
        strokeWidth="1.4"
      />
      <path
        d="M0 4v18c0 2.2 4.5 4 10 4s10-1.8 10-4V4"
        fill="#ffffff"
        stroke="#046999"
        strokeWidth="1.4"
      />
      <path
        d="M0 13c0 2.2 4.5 4 10 4s10-1.8 10-4"
        fill="none"
        stroke="#046999"
        strokeWidth="1.4"
      />
    </g>
    <text x="660" y="88" fontSize="16" fontWeight="700" fill="#0d1b2a">
      Back end
    </text>
    <text x="660" y="108" fontSize="14" fill="#4a5568">
      Where the data lives
    </text>

    {TABLES.map((table, i) => (
      <g key={table.name}>
        <rect
          x="660"
          y={table.y}
          width="140"
          height="62"
          rx="10"
          fill="#ffffff"
          stroke="#cfe5f1"
        />
        <text
          x="674"
          y={table.y + 22}
          fontSize="14"
          fontWeight="700"
          fill="#0d1b2a"
        >
          {table.name}
        </text>
        <circle
          cx="678"
          cy={table.y + 38}
          r="3.5"
          fill="none"
          stroke="#046999"
          strokeWidth="1.4"
        />
        <path d={`M681 ${table.y + 38}h6`} stroke="#046999" strokeWidth="1.4" />
        <rect
          x="692"
          y={table.y + 35}
          width={i === 1 ? 70 : 56}
          height="6"
          rx="3"
          fill="#046999"
        />
        <rect
          x="674"
          y={table.y + 48}
          width={i === 2 ? 64 : 84}
          height="6"
          rx="3"
          fill="#d4d6d9"
        />
      </g>
    ))}
    {/* One-to-many relationships */}
    {[
      [146, 214],
      [252, 306],
    ].map(([a, b]) => (
      <g key={a}>
        <path
          d={`M800 ${a}H812V${b}H800`}
          fill="none"
          stroke="#034e72"
          strokeWidth="1.4"
        />
        <text x="818" y={a + 5} fontSize="14" fontWeight="700" fill="#034e72">
          1
        </text>
        <text x="816" y={b + 5} fontSize="14" fontWeight="700" fill="#034e72">
          ∞
        </text>
      </g>
    ))}
    <text x="660" y="372" fontSize="14" fontWeight="700" fill="#034e72">
      SQL Server or Azure SQL
    </text>
    <text x="660" y="392" fontSize="14" fill="#4a5568">
      or a shared Access file
    </text>

    {/* ── Results ── */}
    <text x="880" y="88" fontSize="16" fontWeight="700" fill="#0d1b2a">
      Results
    </text>
    {OUTPUTS.map((out) => (
      <path
        key={out.label}
        d={`M852 ${out.y}H878`}
        stroke="#046999"
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
    ))}
    {/* Spreadsheet */}
    <g transform="translate(880 142)">
      <rect
        width="40"
        height="36"
        rx="5"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <path
        d="M0 12h40M0 24h40M14 0v36M27 0v36"
        stroke="#d4d6d9"
        strokeWidth="1.2"
      />
      <rect
        x="14"
        y="12"
        width="13"
        height="12"
        fill="#046999"
        fillOpacity="0.25"
      />
    </g>
    {/* Email */}
    <g transform="translate(880 224)">
      <rect
        width="40"
        height="32"
        rx="5"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <path
        d="M3 4l17 14L37 4"
        fill="none"
        stroke="#046999"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </g>
    {/* Dashboard */}
    <g transform="translate(880 302)">
      <rect
        width="40"
        height="36"
        rx="5"
        fill="#ffffff"
        stroke="#d4d6d9"
        strokeWidth="1.5"
      />
      <rect x="7" y="20" width="6" height="10" rx="1" fill="#6fc3e8" />
      <rect x="17" y="13" width="6" height="17" rx="1" fill="#046999" />
      <rect x="27" y="7" width="6" height="23" rx="1" fill="#034e72" />
    </g>
    {OUTPUTS.map((out) => (
      <text
        key={out.label}
        x="928"
        y={out.y + 5}
        fontSize="14"
        fontWeight="700"
        fill="#0d1b2a"
      >
        {out.label}
      </text>
    ))}
  </svg>
);

export default AccessIntroDiagram;
