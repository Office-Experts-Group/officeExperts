// /app/blog/your-access-database-needs-a-cloud-strategy/(svgs)/DecisionSvg.jsx
// Decision flow: which cloud backend suits your Access database.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #0d1b2a $text-primary, #4a5568 $text-secondary, #f7f8f9 $light-bg.
// Recommended outcome is solid accent, the others are light accent.

const ACCENT = "#046999";

const QUESTIONS = [
  { y: 20, a: "Many users, large tables", b: "or heavy reports?" },
  { y: 180, a: "Will Power Apps or Power Pages", b: "use the same data?" },
  { y: 340, a: "Is it simple lists and files", b: "with modest row counts?" },
];

const Pill = ({ x, y, label }) => (
  <g>
    <rect
      x={x - 22}
      y={y - 14}
      width="44"
      height="26"
      rx="13"
      fill="#ffffff"
      stroke={ACCENT}
      strokeOpacity="0.45"
    />
    <text
      x={x}
      y={y + 5}
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill={ACCENT}
    >
      {label}
    </text>
  </g>
);

const DecisionSvg = () => (
  <svg
    viewBox="0 0 760 590"
    role="img"
    aria-labelledby="acs-decision-title acs-decision-desc"
    fontFamily="aptos, sans-serif"
    style={{ width: "100%", height: "auto", display: "block" }}
  >
    <title id="acs-decision-title">
      Which cloud backend should you choose?
    </title>
    <desc id="acs-decision-desc">
      A three-question flow. If you have many users, large tables or heavy
      reports, choose Azure SQL Database. If not, and Power Apps or Power Pages
      will use the same data, choose Dataverse. If not, and the data is simple
      lists and files with modest row counts, choose SharePoint lists. Otherwise
      keep a split Access backend and review it later.
    </desc>

    <defs>
      <marker
        id="acs-decision-arrow"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="8"
        markerHeight="8"
        orient="auto-start-reverse"
      >
        <path d="M1 1l8 4-8 4z" fill={ACCENT} />
      </marker>
    </defs>

    {/* question boxes */}
    {QUESTIONS.map((q) => (
      <g key={q.y}>
        <rect
          x="20"
          y={q.y}
          width="330"
          height="90"
          rx="12"
          fill="#f7f8f9"
          stroke="#d4d6d9"
        />
        <text x="40" y={q.y + 38} fontSize="16" fontWeight="700" fill="#0d1b2a">
          {q.a}
        </text>
        <text x="40" y={q.y + 62} fontSize="16" fontWeight="700" fill="#0d1b2a">
          {q.b}
        </text>
      </g>
    ))}

    {/* yes arrows */}
    <g
      stroke={ACCENT}
      strokeWidth="2.5"
      fill="none"
      markerEnd="url(#acs-decision-arrow)"
    >
      <path d="M350 65H440" />
      <path d="M350 225H440" />
      <path d="M350 385H440" />
    </g>
    <Pill x={395} y={55} label="Yes" />
    <Pill x={395} y={215} label="Yes" />
    <Pill x={395} y={375} label="Yes" />

    {/* no arrows */}
    <g
      stroke={ACCENT}
      strokeWidth="2.5"
      fill="none"
      markerEnd="url(#acs-decision-arrow)"
    >
      <path d="M185 110V180" />
      <path d="M185 270V340" />
      <path d="M185 430V500" />
    </g>
    <Pill x={185} y={145} label="No" />
    <Pill x={185} y={305} label="No" />
    <Pill x={185} y={465} label="No" />

    {/* outcomes */}
    <rect x="440" y="20" width="300" height="90" rx="12" fill={ACCENT} />
    <text x="460" y="54" fontSize="16" fontWeight="700" fill="#ffffff">
      Azure SQL Database
    </text>
    <text x="460" y="78" fontSize="14" fill="#dbeef7">
      Our usual pick for growing systems
    </text>

    <rect
      x="440"
      y="180"
      width="300"
      height="90"
      rx="12"
      fill="#e8f4fa"
      stroke={ACCENT}
      strokeOpacity="0.4"
    />
    <text x="460" y="214" fontSize="16" fontWeight="700" fill="#0d1b2a">
      Dataverse
    </text>
    <text x="460" y="238" fontSize="14" fill="#4a5568">
      Confirm licensing before you commit
    </text>

    <rect
      x="440"
      y="340"
      width="300"
      height="90"
      rx="12"
      fill="#e8f4fa"
      stroke={ACCENT}
      strokeOpacity="0.4"
    />
    <text x="460" y="374" fontSize="16" fontWeight="700" fill="#0d1b2a">
      SharePoint lists
    </text>
    <text x="460" y="398" fontSize="14" fill="#4a5568">
      Fine for small, simple data
    </text>

    <rect
      x="20"
      y="500"
      width="330"
      height="76"
      rx="12"
      fill="#ffffff"
      stroke="#8696a8"
      strokeDasharray="6 5"
    />
    <text x="40" y="532" fontSize="16" fontWeight="700" fill="#0d1b2a">
      Keep a split Access backend
    </text>
    <text x="40" y="554" fontSize="14" fill="#4a5568">
      Tidy it up and review it later
    </text>
  </svg>
);

export default DecisionSvg;
