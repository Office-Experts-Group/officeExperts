// /app/blog/using-power-platform-with-access-database/(svgs)/MapSvg.jsx
// What stays in Access, what changes underneath, what becomes possible.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #0d1b2a $text-primary, #4a5568 $text-secondary, #9a9da1 $text-muted,
// #ffffff $white. #9fcbe0 is a local tint of $accent.
import React from "react";

const COLS = [
  { x: 20, title: "Stays exactly as it is" },
  { x: 270, title: "Changes underneath" },
  { x: 520, title: "Becomes possible" },
];

const ROWS = [
  [
    ["Forms and", "navigation menus"],
    ["Tables become", "Dataverse tables"],
    ["Mobile Power Apps", "for field staff"],
  ],
  [
    ["Queries and", "macros"],
    ["Relationships and", "keys carried across"],
    ["Live data inside", "Microsoft Teams"],
  ],
  [
    ["VBA code and", "business logic"],
    ["Data sits in a", "cloud back end"],
    ["Power Automate alerts", "and approvals"],
  ],
  [
    ["Reports and", "print layouts"],
    ["Sign-in through", "Microsoft Entra ID"],
    ["Roles, audit trails", "and access policies"],
  ],
  [
    ["Ribbon, datasheets", "and familiar look"],
    ["Linked tables refresh", "from the cloud"],
    ["Power BI dashboards", "on the same data"],
  ],
];

const BOX_W = 220;
const BOX_H = 66;
const TOP = 58;
const STEP = 82;

function Arrow({ x1, x2, y }) {
  return (
    <g>
      <path
        d={`M${x1} ${y} H${x2 - 7}`}
        stroke="#046999"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d={`M${x2 - 9} ${y - 6} L${x2} ${y} L${x2 - 9} ${y + 6} z`}
        fill="#046999"
      />
    </g>
  );
}

export default function MapSvg() {
  return (
    <svg
      viewBox="0 0 760 478"
      role="img"
      aria-labelledby="pab-map-title pab-map-desc"
      fontFamily="aptos"
    >
      <title id="pab-map-title">
        What stays in Access, what changes underneath and what becomes possible
      </title>
      <desc id="pab-map-desc">
        Five rows, each read left to right. Access forms, queries, VBA, reports
        and the familiar look stay as they are. The data layer moves to
        Dataverse. That opens up mobile apps, Teams, automated workflows,
        security controls and dashboards.
      </desc>

      {COLS.map((c) => (
        <text
          key={c.title}
          x={c.x + BOX_W / 2}
          y="30"
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="#0d1b2a"
        >
          {c.title}
        </text>
      ))}

      {ROWS.map((row, i) => {
        const y = TOP + i * STEP;
        return (
          <g key={row[0][0]}>
            {row.map((lines, j) => {
              const x = COLS[j].x;
              const fill =
                j === 0 ? "#e8f4fa" : j === 1 ? "#ffffff" : "#046999";
              const stroke =
                j === 0 ? "#9fcbe0" : j === 1 ? "#9a9da1" : "#046999";
              const text = j === 2 ? "#ffffff" : "#0d1b2a";
              return (
                <g key={lines[0]}>
                  <rect
                    x={x}
                    y={y}
                    width={BOX_W}
                    height={BOX_H}
                    rx="10"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.5"
                    strokeDasharray={j === 1 ? "6 5" : undefined}
                  />
                  <text
                    x={x + 18}
                    y={y + 28}
                    fontSize="15"
                    fontWeight="700"
                    fill={text}
                  >
                    {lines[0]}
                  </text>
                  <text
                    x={x + 18}
                    y={y + 48}
                    fontSize="15"
                    fill={text}
                    opacity={j === 2 ? 0.9 : 0.85}
                  >
                    {lines[1]}
                  </text>
                  {j === 0 && (
                    <g>
                      <circle
                        cx={x + BOX_W - 8}
                        cy={y + 2}
                        r="10"
                        fill="#046999"
                      />
                      <path
                        d={`M${x + BOX_W - 13} ${y + 2} l3.5 3.5 l6 -7`}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
                </g>
              );
            })}
            <Arrow x1={244} x2={266} y={y + BOX_H / 2} />
            <Arrow x1={494} x2={516} y={y + BOX_H / 2} />
          </g>
        );
      })}
    </svg>
  );
}
