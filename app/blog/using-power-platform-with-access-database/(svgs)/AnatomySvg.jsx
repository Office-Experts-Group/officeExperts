// /app/blog/using-power-platform-with-access-database/(svgs)/AnatomySvg.jsx
// Annotated anatomy of a hybrid setup, with numbered pins and callouts.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #0d1b2a $text-primary, #4a5568 $text-secondary, #ffffff $white.
// #9fcbe0 and #c9d6df are local tints of $accent and $border.
import React from "react";

function Pin({ x, y, n }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="13"
        fill="#046999"
        stroke="#ffffff"
        strokeWidth="2"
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
}

function Callout({ x, y, n, title, lines }) {
  return (
    <g>
      <Pin x={x + 12} y={y} n={n} />
      <text x={x + 34} y={y + 5} fontSize="15" fontWeight="700" fill="#0d1b2a">
        {title}
      </text>
      {lines.map((line, i) => (
        <text
          key={line}
          x={x + 34}
          y={y + 28 + i * 20}
          fontSize="14"
          fill="#4a5568"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

const ROWS = [
  { id: "104", client: "Lee Plumbing", status: "Booked", when: "Today" },
  {
    id: "105",
    client: "Kerr Joinery",
    status: "Active",
    when: "Today",
    hot: true,
  },
  { id: "106", client: "Dunn Fabrics", status: "Done", when: "Mon" },
];

export default function AnatomySvg() {
  return (
    <svg
      viewBox="0 0 760 480"
      role="img"
      aria-labelledby="pab-anatomy-title pab-anatomy-desc"
      fontFamily="aptos"
    >
      <title id="pab-anatomy-title">
        Anatomy of a hybrid Access and Power Apps setup
      </title>
      <desc id="pab-anatomy-desc">
        An Access window and a Power Apps phone screen both read and write one
        Dataverse table. Platform security sits under the table. A changed
        record triggers Power Automate, which sends a Teams alert. Five numbered
        pins match the notes on either side.
      </desc>

      {/* Access window */}
      <g>
        <rect
          x="240"
          y="30"
          width="170"
          height="104"
          rx="8"
          fill="#ffffff"
          stroke="#046999"
          strokeWidth="2"
        />
        <path
          d="M240 38 a8 8 0 0 1 8 -8 h154 a8 8 0 0 1 8 8 v12 h-170 z"
          fill="#046999"
        />
        <circle cx="254" cy="40" r="3.5" fill="#ffffff" opacity="0.85" />
        <circle cx="266" cy="40" r="3.5" fill="#ffffff" opacity="0.6" />
        <text x="282" y="45" fontSize="14" fontWeight="700" fill="#ffffff">
          Access
        </text>
        <rect x="240" y="50" width="34" height="84" fill="#e8f4fa" />
        <rect x="246" y="60" width="22" height="6" rx="3" fill="#046999" />
        <rect x="246" y="74" width="18" height="6" rx="3" fill="#9fcbe0" />
        <rect x="246" y="88" width="22" height="6" rx="3" fill="#9fcbe0" />
        <rect
          x="284"
          y="60"
          width="116"
          height="14"
          rx="3"
          fill="#f7f8f9"
          stroke="#c9d6df"
        />
        <rect
          x="284"
          y="80"
          width="116"
          height="14"
          rx="3"
          fill="#f7f8f9"
          stroke="#c9d6df"
        />
        <rect x="284" y="104" width="50" height="18" rx="3" fill="#046999" />
        <rect
          x="342"
          y="104"
          width="58"
          height="18"
          rx="3"
          fill="#e8f4fa"
          stroke="#9fcbe0"
        />
      </g>

      {/* phone */}
      <g>
        <rect x="436" y="24" width="64" height="112" rx="12" fill="#0d1b2a" />
        <rect x="443" y="36" width="50" height="90" rx="5" fill="#e8f4fa" />
        <rect x="458" y="28" width="20" height="3.5" rx="1.75" fill="#4a5568" />
        <rect x="443" y="36" width="50" height="12" rx="4" fill="#046999" />
        <rect
          x="449"
          y="54"
          width="38"
          height="16"
          rx="3"
          fill="#ffffff"
          stroke="#c9d6df"
        />
        <rect
          x="449"
          y="76"
          width="38"
          height="16"
          rx="3"
          fill="#ffffff"
          stroke="#c9d6df"
        />
        <rect x="449" y="98" width="26" height="14" rx="7" fill="#046999" />
      </g>

      {/* read and write arrows */}
      <g fill="none" stroke="#046999" strokeWidth="2.5" strokeLinecap="round">
        <path d="M398 138 V218" />
        <path d="M468 140 V218" />
      </g>
      <g fill="#046999">
        <path d="M392 144 L398 134 L404 144 z" />
        <path d="M392 212 L398 222 L404 212 z" />
        <path d="M462 146 L468 136 L474 146 z" />
        <path d="M462 212 L468 222 L474 212 z" />
      </g>

      {/* Dataverse table */}
      <text x="230" y="209" fontSize="15" fontWeight="700" fill="#0d1b2a">
        Dataverse table: Jobs
      </text>
      <g>
        <rect
          x="230"
          y="226"
          width="280"
          height="146"
          rx="8"
          fill="#ffffff"
          stroke="#0d1b2a"
          strokeWidth="1.5"
        />
        <path
          d="M230 234 a8 8 0 0 1 8 -8 h264 a8 8 0 0 1 8 8 v22 h-280 z"
          fill="#0d1b2a"
        />
        {[
          ["ID", 242],
          ["Client", 282],
          ["Status", 380],
          ["Updated", 444],
        ].map(([label, x]) => (
          <text
            key={label}
            x={x}
            y="246"
            fontSize="14"
            fontWeight="700"
            fill="#ffffff"
          >
            {label}
          </text>
        ))}
        {ROWS.map((r, i) => {
          const y = 256 + i * 36;
          return (
            <g key={r.id}>
              {r.hot && (
                <rect x="231" y={y} width="278" height="36" fill="#e8f4fa" />
              )}
              <path d={`M231 ${y + 36} H509`} stroke="#e3e8ec" />
              <text x="242" y={y + 23} fontSize="14" fill="#0d1b2a">
                {r.id}
              </text>
              <text x="282" y={y + 23} fontSize="14" fill="#0d1b2a">
                {r.client}
              </text>
              <text
                x="380"
                y={y + 23}
                fontSize="14"
                fontWeight={r.hot ? 700 : 400}
                fill={r.hot ? "#046999" : "#0d1b2a"}
              >
                {r.status}
              </text>
              <text x="444" y={y + 23} fontSize="14" fill="#0d1b2a">
                {r.when}
              </text>
            </g>
          );
        })}
      </g>

      {/* security bar */}
      <g>
        <rect
          x="230"
          y="392"
          width="280"
          height="50"
          rx="10"
          fill="#e8f4fa"
          stroke="#9fcbe0"
          strokeWidth="1.5"
        />
        <path
          d="M254 404 l13 4.6 v8.4 c0 6 -4.6 10 -13 12.6 c-8.4 -2.6 -13 -6.6 -13 -12.6 v-8.4 z"
          transform="translate(4 -1)"
          fill="#046999"
        />
        <path
          d="M250 417 l4 4 l7.5 -8"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="290" y="422" fontSize="14" fontWeight="700" fill="#0d1b2a">
          Sign-in, roles and audit trail
        </text>
      </g>

      {/* automation chips */}
      <g fill="none" stroke="#046999" strokeWidth="2.5" strokeLinecap="round">
        <path d="M510 312 C 528 312 528 196 538 196" />
        <path d="M647 226 V258" />
      </g>
      <path d="M536 190 L546 196 L536 202 z" fill="#046999" />
      <path d="M641 252 L647 262 L653 252 z" fill="#046999" />
      <g>
        <rect x="545" y="170" width="205" height="54" rx="10" fill="#046999" />
        <path d="M572 184 l-8 12 h6 l-2 10 l9 -13 h-6 z" fill="#ffffff" />
        <text x="590" y="203" fontSize="15" fontWeight="700" fill="#ffffff">
          Power Automate
        </text>
        <rect x="545" y="262" width="205" height="54" rx="10" fill="#0d1b2a" />
        <rect x="560" y="277" width="26" height="20" rx="5" fill="#9fcbe0" />
        <path d="M566 297 l-2 7 l9 -7 z" fill="#9fcbe0" />
        <text x="598" y="295" fontSize="15" fontWeight="700" fill="#ffffff">
          Teams alert
        </text>
      </g>

      {/* callouts */}
      <Callout
        x={20}
        y={44}
        n="1"
        title="Familiar front end"
        lines={[
          "Forms, reports and VBA",
          "stay in Access, so staff",
          "keep their routine.",
        ]}
      />
      <Callout
        x={20}
        y={262}
        n="3"
        title="One shared data layer"
        lines={["Access and Power Apps", "read and write the", "same tables."]}
      />
      <Callout
        x={20}
        y={400}
        n="5"
        title="Cloud security"
        lines={[
          "Roles and auditing come",
          "from the Microsoft",
          "cloud platform.",
        ]}
      />
      <Callout
        x={535}
        y={44}
        n="2"
        title="Power Apps for mobile"
        lines={[
          "Field staff update jobs",
          "from a tablet or phone,",
          "built where it helps.",
        ]}
      />
      <Callout
        x={535}
        y={352}
        n="4"
        title="Automated follow-up"
        lines={[
          "A new or changed record",
          "can notify Teams, add a",
          "task or ask for approval.",
        ]}
      />

      {/* pins on the artwork */}
      <Pin x={240} y={30} n="1" />
      <Pin x={500} y={24} n="2" />
      <Pin x={230} y={226} n="3" />
      <Pin x={545} y={170} n="4" />
      <Pin x={230} y={392} n="5" />
    </svg>
  );
}
