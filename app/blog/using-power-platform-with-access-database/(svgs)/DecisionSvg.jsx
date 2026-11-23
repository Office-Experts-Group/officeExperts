// /app/blog/using-power-platform-with-access-database/(svgs)/DecisionSvg.jsx
// Yes/no decision flow ending in one of four options. The hybrid option is the
// solid accent box. Hex values map to tokens: #046999 $accent, #e8f4fa
// $accent-light, #0d1b2a $text-primary, #ffffff $white. #9fcbe0 is a local tint.
import React from "react";

const Q_X = 265;
const Q_W = 230;
const Q_H = 76;
const OUT_W = 210;
const OUT_H = 108;

const QUESTIONS = [
  { y: 40, lines: ["Does your Access app", "still do its job well?"] },
  {
    y: 210,
    lines: ["Do people need your data", "on phones, tablets or Teams?"],
  },
  {
    y: 380,
    lines: ["Is the back end struggling", "with size or remote access?"],
  },
];

const OUTCOMES = [
  {
    x: 15,
    qy: 40,
    label: "Review first",
    lines: ["Check the design. A", "rebuild may beat a", "hybrid setup."],
    solid: false,
  },
  {
    x: 535,
    qy: 210,
    label: "Hybrid solution",
    lines: ["Access front end,", "Dataverse back end,", "Power Apps on top."],
    solid: true,
  },
  {
    x: 15,
    qy: 380,
    label: "Back end only",
    lines: ["Move the tables to", "Dataverse or SQL", "Server. Keep Access."],
    solid: false,
  },
  {
    x: 535,
    qy: 380,
    label: "Leave it alone",
    lines: ["Tidy, document and", "back it up. Revisit", "when needs change."],
    solid: false,
  },
];

function Arrow({ d, head }) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="#046999"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d={head} fill="#046999" />
    </g>
  );
}

function Tag({ x, y, children, anchor = "middle" }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize="15"
      fontWeight="700"
      fill="#046999"
    >
      {children}
    </text>
  );
}

export default function DecisionSvg() {
  return (
    <svg
      viewBox="0 0 760 500"
      role="img"
      aria-labelledby="pab-decision-title pab-decision-desc"
      fontFamily="aptos"
    >
      <title id="pab-decision-title">
        Decision flow: should you stay, go hybrid or rebuild
      </title>
      <desc id="pab-decision-desc">
        Start by asking whether your Access app still does its job well. If not,
        review the design first. If yes, ask whether people need data on phones,
        tablets or in Teams. If yes, a hybrid solution fits. If no, ask whether
        the back end is struggling. If yes, move only the back end. If no, leave
        it alone.
      </desc>

      {/* connectors */}
      <Arrow d={`M${Q_X} 78 H232`} head="M235 72 L225 78 L235 84 z" />
      <Tag x={245} y={66}>
        No
      </Tag>

      <Arrow d="M380 116 V198" head="M374 196 L380 206 L386 196 z" />
      <Tag x={392} y={166} anchor="start">
        Yes
      </Tag>

      <Arrow d={`M${Q_X + Q_W} 248 H526`} head="M524 242 L534 248 L524 254 z" />
      <Tag x={515} y={236}>
        Yes
      </Tag>

      <Arrow d="M380 286 V368" head="M374 366 L380 376 L386 366 z" />
      <Tag x={392} y={336} anchor="start">
        No
      </Tag>

      <Arrow d={`M${Q_X} 418 H232`} head="M235 412 L225 418 L235 424 z" />
      <Tag x={245} y={406}>
        Yes
      </Tag>

      <Arrow d={`M${Q_X + Q_W} 418 H526`} head="M524 412 L534 418 L524 424 z" />
      <Tag x={515} y={406}>
        No
      </Tag>

      {/* questions */}
      {QUESTIONS.map((q) => (
        <g key={q.lines[0]}>
          <rect
            x={Q_X}
            y={q.y}
            width={Q_W}
            height={Q_H}
            rx="12"
            fill="#0d1b2a"
          />
          <text
            x={Q_X + Q_W / 2}
            y={q.y + 33}
            textAnchor="middle"
            fontSize="15"
            fontWeight="700"
            fill="#ffffff"
          >
            {q.lines[0]}
          </text>
          <text
            x={Q_X + Q_W / 2}
            y={q.y + 55}
            textAnchor="middle"
            fontSize="15"
            fontWeight="700"
            fill="#ffffff"
          >
            {q.lines[1]}
          </text>
        </g>
      ))}

      {/* outcomes */}
      {OUTCOMES.map((o) => {
        const y = o.qy + Q_H / 2 - OUT_H / 2;
        const ink = o.solid ? "#ffffff" : "#0d1b2a";
        return (
          <g key={o.label}>
            <rect
              x={o.x}
              y={y}
              width={OUT_W}
              height={OUT_H}
              rx="12"
              fill={o.solid ? "#046999" : "#e8f4fa"}
              stroke={o.solid ? "#046999" : "#9fcbe0"}
              strokeWidth="1.5"
            />
            <text
              x={o.x + 18}
              y={y + 28}
              fontSize="15"
              fontWeight="700"
              fill={o.solid ? "#ffffff" : "#046999"}
            >
              {o.label}
            </text>
            {o.lines.map((line, i) => (
              <text
                key={line}
                x={o.x + 18}
                y={y + 52 + i * 20}
                fontSize="14"
                fill={ink}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
