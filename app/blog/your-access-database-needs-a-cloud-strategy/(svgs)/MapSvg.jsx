// /app/blog/your-access-database-needs-a-cloud-strategy/(svgs)/MapSvg.jsx
// Map diagram: what stays in Access vs what the cloud adds.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #0d1b2a $text-primary, #4a5568 $text-secondary.
// Generic shapes only, no brand logos.

const ACCENT = "#046999";

const LeftIcon = ({ kind }) => {
  const s = {
    fill: "none",
    stroke: ACCENT,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  if (kind === "forms")
    return (
      <g {...s}>
        <rect x="0" y="0" width="34" height="34" rx="6" />
        <path d="M7 10h20M7 17h20M7 24h11" />
      </g>
    );
  if (kind === "reports")
    return (
      <g {...s}>
        <rect x="0" y="0" width="34" height="34" rx="6" />
        <path d="M8 27V17M15 27V9M22 27v-7M29 27H5" />
      </g>
    );
  if (kind === "macros")
    return (
      <g {...s}>
        <rect x="0" y="0" width="34" height="34" rx="6" />
        <path d="M13 11l-6 6 6 6M21 11l6 6-6 6" />
      </g>
    );
  return (
    <g {...s}>
      <rect x="0" y="0" width="34" height="34" rx="6" />
      <circle cx="17" cy="13" r="4.5" />
      <path d="M8 27c1-5 4.5-7 9-7s8 2 9 7" />
    </g>
  );
};

const RightIcon = ({ kind }) => {
  const s = {
    fill: "none",
    stroke: "#ffffff",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  if (kind === "db")
    return (
      <g {...s}>
        <ellipse cx="17" cy="7" rx="12" ry="4.5" />
        <path d="M5 7v20c0 2.5 5.4 4.5 12 4.5S29 29.5 29 27V7M5 17c0 2.5 5.4 4.5 12 4.5S29 19.5 29 17" />
      </g>
    );
  if (kind === "bi")
    return (
      <g {...s}>
        <path d="M3 31h28" />
        <rect x="5" y="17" width="5.5" height="14" rx="1.2" />
        <rect x="14.5" y="6" width="5.5" height="25" rx="1.2" />
        <rect x="24" y="12" width="5.5" height="19" rx="1.2" />
      </g>
    );
  if (kind === "flow")
    return (
      <g {...s}>
        <rect x="2" y="3" width="12" height="10" rx="2.5" />
        <rect x="20" y="21" width="12" height="10" rx="2.5" />
        <path d="M14 8h6a4 4 0 0 1 4 4v9M20 17l4 4 4-4" />
      </g>
    );
  return (
    <g {...s}>
      <path d="M17 2l13 5v10c0 8-5.5 13-13 15-7.5-2-13-7-13-15V7z" />
      <path d="M11 17l4.5 4.5L24 12" />
    </g>
  );
};

const ROWS = [
  {
    left: "Forms and screens",
    leftSub: "The layouts staff already know",
    leftIcon: "forms",
    right: "Tables and records",
    rightSub: "Held in a cloud database",
    rightIcon: "db",
  },
  {
    left: "Reports and printouts",
    leftSub: "Same output, same templates",
    leftIcon: "reports",
    right: "Live dashboards",
    rightSub: "Reporting for managers",
    rightIcon: "bi",
  },
  {
    left: "Macros and VBA",
    leftSub: "Existing business logic stays",
    leftIcon: "macros",
    right: "Approvals and alerts",
    rightSub: "Workflows that run themselves",
    rightIcon: "flow",
  },
  {
    left: "The familiar front end",
    leftSub: "Little or no retraining",
    leftIcon: "user",
    right: "Secure sign-in and backups",
    rightSub: "Failover included",
    rightIcon: "shield",
  },
];

const MapSvg = () => (
  <svg
    viewBox="0 0 760 440"
    role="img"
    aria-labelledby="acs-map-title acs-map-desc"
    fontFamily="aptos, sans-serif"
    style={{ width: "100%", height: "auto", display: "block" }}
  >
    <title id="acs-map-title">
      What stays in Access and what the cloud adds
    </title>
    <desc id="acs-map-desc">
      Four rows pair something you keep in Access with what the cloud adds:
      forms with cloud tables, reports with live dashboards, macros with
      automated workflows, and the familiar front end with secure sign-in and
      backups.
    </desc>

    <text x="20" y="30" fontSize="15" fontWeight="700" fill={ACCENT}>
      Stays in Access
    </text>
    <text x="440" y="30" fontSize="15" fontWeight="700" fill={ACCENT}>
      Added in the cloud
    </text>

    {ROWS.map((r, i) => {
      const y = 48 + i * 96;
      return (
        <g key={r.left}>
          <rect
            x="20"
            y={y}
            width="300"
            height="78"
            rx="12"
            fill="#e8f4fa"
            stroke="#046999"
            strokeOpacity="0.28"
          />
          <g transform={`translate(38 ${y + 22})`}>
            <LeftIcon kind={r.leftIcon} />
          </g>
          <text x="90" y={y + 34} fontSize="16" fontWeight="700" fill="#0d1b2a">
            {r.left}
          </text>
          <text x="90" y={y + 58} fontSize="14" fill="#4a5568">
            {r.leftSub}
          </text>

          <g
            fill="none"
            stroke={ACCENT}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={`M336 ${y + 39}H424`} />
            <path d={`M346 ${y + 31}l-10 8 10 8`} />
            <path d={`M414 ${y + 31}l10 8-10 8`} />
          </g>
          {i === 0 && (
            <text
              x="380"
              y={y + 22}
              textAnchor="middle"
              fontSize="14"
              fill="#4a5568"
            >
              linked
            </text>
          )}

          <rect x="440" y={y} width="300" height="78" rx="12" fill={ACCENT} />
          <g transform={`translate(458 ${y + 22})`}>
            <RightIcon kind={r.rightIcon} />
          </g>
          <text
            x="510"
            y={y + 34}
            fontSize="16"
            fontWeight="700"
            fill="#ffffff"
          >
            {r.right}
          </text>
          <text x="510" y={y + 58} fontSize="14" fill="#dbeef7">
            {r.rightSub}
          </text>
        </g>
      );
    })}
  </svg>
);

export default MapSvg;
