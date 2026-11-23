// /app/blog/why-dropbox-fails-with-access-databases/(svgs)/DecisionSvg.jsx
// Decision flow: yes/no questions to the recommended back end.
// Recommended outcomes are solid accent, narrower fits are light accent.
// Hex values and the tokens they match:
//   #046999 $accent, #e8f4fa $accent-light, #0d1b2a $text-primary, #4a5568 $text-secondary,
//   #ffffff $white.
import React from "react";

const Question = ({ y, lines }) => (
  <g>
    <rect
      x="20"
      y={y}
      width="320"
      height="76"
      rx="12"
      fill="#ffffff"
      stroke="#046999"
      strokeWidth="2"
    />
    <text x="40" y={y + 33} fontSize="16" fontWeight="700" fill="#0d1b2a">
      {lines[0]}
    </text>
    <text x="40" y={y + 56} fontSize="16" fontWeight="700" fill="#0d1b2a">
      {lines[1]}
    </text>
  </g>
);

const Outcome = ({ x, y, w, title, sub, solid }) => (
  <g>
    <rect
      x={x}
      y={y}
      width={w}
      height="76"
      rx="12"
      fill={solid ? "#046999" : "#e8f4fa"}
      stroke="#046999"
      strokeOpacity={solid ? 1 : 0.45}
      strokeWidth="2"
    />
    <text
      x={x + 20}
      y={y + 31}
      fontSize="16"
      fontWeight="700"
      fill={solid ? "#ffffff" : "#0d1b2a"}
    >
      {title}
    </text>
    <text
      x={x + 20}
      y={y + 54}
      fontSize="14"
      fill={solid ? "#ffffff" : "#4a5568"}
      fillOpacity={solid ? 0.9 : 1}
    >
      {sub}
    </text>
  </g>
);

const Down = ({ y, label }) => (
  <g>
    <path
      d={`M180 ${y + 76}V${y + 120}`}
      stroke="#046999"
      strokeWidth="2"
      fill="none"
      markerEnd="url(#dbx-decision-arrow)"
    />
    <text x="194" y={y + 104} fontSize="14" fontWeight="700" fill="#046999">
      {label}
    </text>
  </g>
);

const Right = ({ y, label }) => (
  <g>
    <path
      d={`M340 ${y + 38}H418`}
      stroke="#046999"
      strokeWidth="2"
      fill="none"
      markerEnd="url(#dbx-decision-arrow)"
    />
    <text
      x="379"
      y={y + 28}
      fontSize="14"
      fontWeight="700"
      fill="#046999"
      textAnchor="middle"
    >
      {label}
    </text>
  </g>
);

export default function DecisionSvg() {
  return (
    <svg
      viewBox="0 0 720 470"
      role="img"
      aria-labelledby="dbx-decision-title dbx-decision-desc"
      fontFamily="aptos"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="dbx-decision-title">
        Which home for your Access data: a decision flow
      </title>
      <desc id="dbx-decision-desc">
        Start by asking whether several people use the database at once. If not,
        keep Access and back it up. If so, ask whether staff work remotely: if
        not, use SQL Server or SQL Express. If they do, ask whether the data is
        large or complex: if not, use Dataverse or SharePoint, and if so, use
        Azure SQL.
      </desc>

      <defs>
        <marker
          id="dbx-decision-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path d="M1 1L9 5L1 9z" fill="#046999" />
        </marker>
      </defs>

      <Question
        y={16}
        lines={["Do several people use it", "at the same time?"]}
      />
      <Right y={16} label="No" />
      <Outcome
        x={420}
        y={16}
        w={280}
        title="Keep it in Access"
        sub="Back it up daily with a copy"
      />
      <Down y={16} label="Yes" />

      <Question
        y={136}
        lines={["Do staff work remotely", "or across several sites?"]}
      />
      <Right y={136} label="No" />
      <Outcome
        x={420}
        y={136}
        w={280}
        title="SQL Server or SQL Express"
        sub="Access stays as the front end"
        solid
      />
      <Down y={136} label="Yes" />

      <Question y={256} lines={["Is the data large", "or complex?"]} />
      <Right y={256} label="No" />
      <Outcome
        x={420}
        y={256}
        w={280}
        title="Dataverse or SharePoint"
        sub="Good for small, simple systems"
      />
      <Down y={256} label="Yes" />

      <Outcome
        x={20}
        y={376}
        w={320}
        title="Azure SQL"
        sub="Cloud database, reachable from anywhere"
        solid
      />

      <rect x="420" y="394" width="20" height="20" rx="5" fill="#046999" />
      <text x="450" y="410" fontSize="14" fill="#0d1b2a">
        Our usual recommendation
      </text>
      <rect
        x="420"
        y="426"
        width="20"
        height="20"
        rx="5"
        fill="#e8f4fa"
        stroke="#046999"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <text x="450" y="442" fontSize="14" fill="#0d1b2a">
        Fits a narrower case
      </text>
    </svg>
  );
}
