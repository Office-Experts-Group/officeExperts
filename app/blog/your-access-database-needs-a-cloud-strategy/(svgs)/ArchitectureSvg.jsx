// /app/blog/your-access-database-needs-a-cloud-strategy/(svgs)/ArchitectureSvg.jsx
// Anatomy diagram: a hybrid Access + cloud system with numbered pins.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #0d1b2a $text-primary, #4a5568 $text-secondary, #111820 $dark-bg.
// Generic shapes only, no brand logos.

const ACCENT = "#046999";

const Pin = ({ x, y, n }) => (
  <g>
    <circle
      cx={x}
      cy={y}
      r="14"
      fill={ACCENT}
      stroke="#ffffff"
      strokeWidth="2.5"
    />
    <text
      x={x}
      y={y + 5}
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#ffffff"
    >
      {n}
    </text>
  </g>
);

const Callout = ({ x, y, anchor = "start", title, lines }) => (
  <g>
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize="16"
      fontWeight="700"
      fill="#0d1b2a"
    >
      {title}
    </text>
    {lines.map((l, i) => (
      <text
        key={l}
        x={x}
        y={y + 24 + i * 20}
        textAnchor={anchor}
        fontSize="14"
        fill="#4a5568"
      >
        {l}
      </text>
    ))}
  </g>
);

const ArchitectureSvg = () => (
  <svg
    viewBox="0 0 900 540"
    role="img"
    aria-labelledby="acs-anatomy-title acs-anatomy-desc"
    fontFamily="aptos, sans-serif"
    style={{ width: "100%", height: "auto", display: "block" }}
  >
    <title id="acs-anatomy-title">
      Anatomy of a hybrid Access and cloud system
    </title>
    <desc id="acs-anatomy-desc">
      Two laptops and a phone at the top. Each laptop runs its own Access front
      end and connects through linked tables to a cloud container. The container
      holds the database, security controls and Power Platform tools. Five
      numbered pins explain each part.
    </desc>

    {/* devices */}
    <g
      stroke={ACCENT}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* laptop A */}
      <rect x="296" y="36" width="76" height="50" rx="6" fill="#ffffff" />
      <rect
        x="304"
        y="44"
        width="60"
        height="34"
        rx="3"
        fill="#e8f4fa"
        strokeWidth="1.5"
      />
      <path d="M286 92h96l-7 11h-82z" fill="#e8f4fa" />
      {/* laptop B */}
      <rect x="412" y="36" width="76" height="50" rx="6" fill="#ffffff" />
      <rect
        x="420"
        y="44"
        width="60"
        height="34"
        rx="3"
        fill="#e8f4fa"
        strokeWidth="1.5"
      />
      <path d="M402 92h96l-7 11h-82z" fill="#e8f4fa" />
      {/* phone */}
      <rect x="548" y="30" width="38" height="72" rx="8" fill="#ffffff" />
      <rect
        x="554"
        y="40"
        width="26"
        height="44"
        rx="3"
        fill="#e8f4fa"
        strokeWidth="1.5"
      />
    </g>
    {/* tiny form sketches on screens */}
    <g stroke={ACCENT} strokeWidth="2" strokeLinecap="round">
      <path d="M312 56h30M312 64h44M312 72h22" />
      <path d="M428 56h30M428 64h44M428 72h22" />
      <path d="M559 52h16M559 60h16M559 68h10" />
    </g>

    {/* connectors down */}
    <g fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round">
      <path d="M334 106v62" />
      <path d="M450 106v62" />
      <path d="M567 106V138Q567 148 557 148H460" />
    </g>

    {/* linked tables bar */}
    <rect x="290" y="168" width="320" height="38" rx="19" fill="#111820" />
    <text
      x="450"
      y="192"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#ffffff"
    >
      Linked tables (ODBC)
    </text>
    <path
      d="M450 206v32"
      stroke={ACCENT}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
    />

    {/* cloud container */}
    <rect
      x="270"
      y="238"
      width="360"
      height="270"
      rx="22"
      fill="#e8f4fa"
      stroke={ACCENT}
      strokeOpacity="0.4"
      strokeWidth="2"
    />
    <text
      x="290"
      y="268"
      fontSize="14"
      fontWeight="700"
      fill={ACCENT}
      letterSpacing="1.5"
    >
      MICROSOFT CLOUD
    </text>

    {/* database zone */}
    <g stroke={ACCENT} strokeWidth="2.5">
      <path d="M298 330v66c0 11 16 18 36 18s36-7 36-18v-66" fill="#ffffff" />
      <ellipse cx="334" cy="330" rx="36" ry="12" fill="#e8f4fa" />
      <path d="M298 352c0 11 16 18 36 18s36-7 36-18" fill="none" />
      <path d="M298 374c0 11 16 18 36 18s36-7 36-18" fill="none" />
    </g>
    <text
      x="334"
      y="450"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#0d1b2a"
    >
      Database
    </text>

    {/* security zone */}
    <g
      stroke={ACCENT}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M450 308l36 14v30c0 24-14 40-36 50-22-10-36-26-36-50v-30z"
        fill="#ffffff"
      />
      <path d="M434 354l12 12 22-24" fill="none" />
    </g>
    <text
      x="450"
      y="450"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#0d1b2a"
    >
      Security
    </text>

    {/* power platform zone */}
    <g
      stroke={ACCENT}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect x="532" y="316" width="34" height="56" rx="7" fill="#ffffff" />
      <path d="M541 328h16M541 338h16M541 348h9" strokeWidth="2" fill="none" />
      <rect x="574" y="332" width="30" height="40" rx="5" fill="#ffffff" />
      <path
        d="M582 364v-14M589 364v-24M596 364v-18"
        strokeWidth="2.5"
        fill="none"
      />
    </g>
    <text
      x="568"
      y="450"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fill="#0d1b2a"
    >
      Power Platform
    </text>

    {/* pins */}
    <Pin x={296} y={36} n="1" />
    <Pin x={334} y={137} n="2" />
    <Pin x={364} y={316} n="3" />
    <Pin x={486} y={316} n="4" />
    <Pin x={604} y={330} n="5" />

    {/* leader lines */}
    <g stroke="#8696a8" strokeWidth="1.5" fill="none" strokeDasharray="3 4">
      <path d="M282 36H230" />
      <path d="M320 137H230" />
      <path d="M350 316H236" />
      <path d="M494 306L520 236H648" />
      <path d="M618 330H648" />
    </g>

    {/* left callouts */}
    <Callout
      x={20}
      y={44}
      title="Access front end"
      lines={["Every user keeps their own", "copy of forms and reports."]}
    />
    <Callout
      x={20}
      y={146}
      title="Linked tables"
      lines={["Access reads and writes", "cloud data over the internet."]}
    />
    <Callout
      x={20}
      y={322}
      title="Cloud database"
      lines={["No 2 GB cap, with", "backups and failover."]}
    />

    {/* right callouts */}
    <Callout
      x={660}
      y={242}
      title="Security"
      lines={["Microsoft Entra ID decides", "who can get in."]}
    />
    <Callout
      x={660}
      y={336}
      title="Power Platform"
      lines={["Mobile apps, workflows,", "portals and dashboards."]}
    />
  </svg>
);

export default ArchitectureSvg;
