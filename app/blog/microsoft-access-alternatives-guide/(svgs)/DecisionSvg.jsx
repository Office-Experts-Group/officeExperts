// /app/blog/microsoft-access-alternatives-guide/(svgs)/DecisionSvg.jsx
// Decision ladder: four yes/no questions, each leading to a recommended option.
// The recommended start is solid accent, the others are light accent.
// Hex values and the tokens they match:
//   #046999 $accent, #e8f4fa $accent-light, rgba(4,105,153,.28) $accent-border,
//   #0d1b2a $text-primary, #cfdde6 neutral border

const QUESTIONS = [
  ["Is Access near its 2 GB limit,", "or do more than 15 people", "share it?"],
  ["Do staff need native mobile apps", "or a browser-based front-end?"],
  ["Is the database simple, with a", "small team and no IT support?"],
  ["Is the main problem slowness,", "errors or corruption?"],
];

const OUTCOMES = [
  {
    label: "RECOMMENDED START",
    lines: [
      "SQL Server or Azure SQL",
      "back-end, keep your Access",
      "front-end",
    ],
    solid: true,
  },
  {
    label: "THEN CONSIDER",
    lines: [
      "Power Apps on Azure SQL or",
      "Dataverse, or a custom web",
      "app for complex rules",
    ],
  },
  {
    label: "SIMPLE NEEDS",
    lines: [
      "A SaaS platform such as",
      "Airtable, Knack or Caspio",
      "(check the limits first)",
    ],
  },
  {
    label: "FIRST STEP",
    lines: [
      "Optimise and repair first,",
      "then reassess whether you",
      "need to migrate at all",
    ],
  },
];

const ROW_Y = [20, 172, 324, 476];
const BOX_H = 116;
const Q_X = 12;
const Q_W = 290;
const O_X = 358;
const O_W = 270;

function Arrow({ x1, x2, y }) {
  return (
    <g>
      <path d={`M${x1} ${y}H${x2 - 8}`} stroke="#046999" strokeWidth="2" />
      <path d={`M${x2 - 10} ${y - 6}l10 6-10 6z`} fill="#046999" />
    </g>
  );
}

export default function DecisionSvg() {
  return (
    <svg
      viewBox="0 0 640 764"
      role="img"
      aria-labelledby="aag-decision-title aag-decision-desc"
      fontFamily="aptos"
    >
      <title id="aag-decision-title">
        Which Access alternative fits? A decision ladder
      </title>
      <desc id="aag-decision-desc">
        Four questions asked in order. If Access is near 2 GB or shared by more
        than 15 people, move the data to SQL Server or Azure SQL and keep the
        Access front-end. Otherwise, if staff need native mobile or browser
        access, consider Power Apps or a custom web app. Otherwise, if the needs
        are simple and the team is small, consider a SaaS platform. Otherwise,
        if the problem is slowness or errors, optimise and repair first. If none
        apply, stay with Access and modernise when ready.
      </desc>

      {QUESTIONS.map((lines, i) => {
        const y = ROW_Y[i];
        const o = OUTCOMES[i];
        return (
          <g key={i}>
            {/* question */}
            <rect
              x={Q_X}
              y={y}
              width={Q_W}
              height={BOX_H}
              rx="12"
              fill="#fff"
              stroke="#cfdde6"
              strokeWidth="1.5"
            />
            <text
              x={Q_X + 16}
              y={y + 26}
              fontSize="14"
              fontWeight="700"
              letterSpacing="1"
              fill="#046999"
            >
              QUESTION
            </text>
            {lines.map((t, k) => (
              <text
                key={k}
                x={Q_X + 16}
                y={y + 52 + k * 20}
                fontSize="15"
                fill="#0d1b2a"
              >
                {t}
              </text>
            ))}

            {/* yes */}
            <Arrow x1={Q_X + Q_W} x2={O_X} y={y + BOX_H / 2} />
            <text
              x={(Q_X + Q_W + O_X) / 2}
              y={y + BOX_H / 2 - 10}
              fontSize="14"
              fontWeight="700"
              fill="#046999"
              textAnchor="middle"
            >
              Yes
            </text>

            {/* outcome */}
            <rect
              x={O_X}
              y={y}
              width={O_W}
              height={BOX_H}
              rx="12"
              fill={o.solid ? "#046999" : "#e8f4fa"}
              stroke={o.solid ? "#046999" : "rgba(4,105,153,0.28)"}
              strokeWidth="1.5"
            />
            <text
              x={O_X + 16}
              y={y + 26}
              fontSize="14"
              fontWeight="700"
              letterSpacing="1"
              fill={o.solid ? "rgba(255,255,255,0.8)" : "#046999"}
            >
              {o.label}
            </text>
            {o.lines.map((t, k) => (
              <text
                key={k}
                x={O_X + 16}
                y={y + 52 + k * 20}
                fontSize="15"
                fontWeight={o.solid ? 700 : 400}
                fill={o.solid ? "#fff" : "#0d1b2a"}
              >
                {t}
              </text>
            ))}

            {/* no */}
            <path
              d={`M${Q_X + Q_W / 2} ${y + BOX_H}V${y + 152 - 8}`}
              stroke="#046999"
              strokeWidth="2"
            />
            <path
              d={`M${Q_X + Q_W / 2 - 6} ${y + 152 - 10}l6 10 6-10z`}
              fill="#046999"
            />
            <text
              x={Q_X + Q_W / 2 + 12}
              y={y + BOX_H + 24}
              fontSize="14"
              fontWeight="700"
              fill="#046999"
            >
              No
            </text>
          </g>
        );
      })}

      {/* final outcome */}
      <rect
        x={Q_X}
        y="628"
        width={Q_W}
        height={BOX_H}
        rx="12"
        fill="#e8f4fa"
        stroke="rgba(4,105,153,0.28)"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <text
        x={Q_X + 16}
        y="654"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1"
        fill="#046999"
      >
        OTHERWISE
      </text>
      <text x={Q_X + 16} y="680" fontSize="15" fill="#0d1b2a">
        Stay with Access. Modernise
      </text>
      <text x={Q_X + 16} y="700" fontSize="15" fill="#0d1b2a">
        with Power BI or cloud hosting
      </text>
      <text x={Q_X + 16} y="720" fontSize="15" fill="#0d1b2a">
        when you are ready
      </text>
    </svg>
  );
}
