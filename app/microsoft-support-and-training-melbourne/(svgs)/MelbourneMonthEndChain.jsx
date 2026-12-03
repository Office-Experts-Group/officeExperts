// microsoft-support-and-training-melbourne/(svgs)/MelbourneMonthEndChain.jsx
import React from "react";

// Wide intro diagram: a month-end reporting chain with one broken link.
// Text labels only (no Microsoft product icons).
// Sits on the dark intro panel. Colour comes from the parent via currentColor
// (set to $accent-on-dark in the intro SCSS). Hex values are globals.scss tokens
// an SVG attribute cannot reach:
//   #0d1b2a = $text-primary (node text), #ffffff = $white (node fill, label at 75%),
//   #c0392b = $replace-x (the broken-link cross)
const nodes = [
  ["Source export"],
  ["Power Query"],
  ["Workbook", "or Access"],
  ["Power BI model"],
  ["Word and", "PowerPoint packs"],
];

const NODE_W = 150;
const STEP = 212.5; // 5 nodes x 150 + 4 gaps x 62.5 = 1000
const MID_Y = 85;

const MelbourneMonthEndChain = () => (
  <svg
    viewBox="-2 24 1004 122"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-labelledby="melb-chain-title melb-chain-desc"
    style={{ display: "block", width: "100%", height: "auto" }}
  >
    <title id="melb-chain-title">
      A month-end reporting chain with one broken link
    </title>
    <desc id="melb-chain-desc">
      Five stages in order: source export, Power Query, workbook or Access,
      Power BI model, and Word and PowerPoint packs. The link between the source
      export and Power Query is broken.
    </desc>

    {/* ── Connectors ── */}
    {nodes.slice(0, -1).map((_, i) => {
      const x1 = i * STEP + NODE_W;
      const x2 = (i + 1) * STEP;

      // First link is the broken one: two stubs and a red cross
      if (i === 0) {
        const cx = (x1 + x2) / 2;
        return (
          <g key={i}>
            <path
              d={`M${x1} ${MID_Y}h16M${x2 - 16} ${MID_Y}h16`}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d={`M${cx - 7} ${MID_Y - 7}l14 14m0-14l-14 14`}
              stroke="#c0392b"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text
              x={cx}
              y={40}
              textAnchor="middle"
              fontFamily="system-ui, -apple-system, sans-serif"
              fontSize="13"
              fontWeight="700"
              fill="#ffffff"
              fillOpacity="0.75"
            >
              Link fails here
            </text>
          </g>
        );
      }

      // Healthy link: line with an arrowhead
      return (
        <g key={i}>
          <path
            d={`M${x1} ${MID_Y}H${x2 - 8}`}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d={`M${x2 - 9} ${MID_Y - 5}L${x2} ${MID_Y}L${x2 - 9} ${MID_Y + 5}`}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    })}

    {/* ── Stages ── */}
    {nodes.map((lines, i) => (
      <g key={lines.join(" ")}>
        <rect
          x={i * STEP}
          y={MID_Y - 32}
          width={NODE_W}
          height="64"
          rx="12"
          fill="#ffffff"
          stroke="currentColor"
          strokeWidth="2"
        />
        {lines.map((line, j) => (
          <text
            key={line}
            x={i * STEP + NODE_W / 2}
            y={MID_Y + 5 + (j - (lines.length - 1) / 2) * 20}
            textAnchor="middle"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="15"
            fontWeight="600"
            fill="#0d1b2a"
          >
            {line}
          </text>
        ))}
      </g>
    ))}
  </svg>
);

export default MelbourneMonthEndChain;
