// /app/blog/using-power-platform-with-access-database/(svgs)/HeroSvg.jsx
// Hero illustration, drawn straight onto the dark hero (no panel).
// Hex values map to tokens: #111820 $dark-bg, #18232e $dark-surface,
// #1a2a3a $dark-mid, #046999 $accent, #6fc3e8 $accent-on-dark, #ffffff $white.
// Extra slate tints (#2b4258, #5b7a93, #20374c) are local to this drawing.
import React from "react";

export default function HeroSvg({ flowClass = "" }) {
  return (
    <svg
      viewBox="0 0 600 520"
      role="img"
      aria-labelledby="pab-hero-title pab-hero-desc"
      fontFamily="aptos"
    >
      <title id="pab-hero-title">
        An Access desktop form linked to cloud tables, with Power Apps on a
        tablet and phone
      </title>
      <desc id="pab-hero-desc">
        A desktop monitor showing an Access form with a small report sits at the
        bottom left. Dashed lines join it to a cloud holding a database, and on
        to a tablet and phone running Power Apps. A gear and a chat bubble show
        automation and Teams alerts.
      </desc>

      {/* automation gear */}
      <g>
        <circle
          cx="86"
          cy="104"
          r="26"
          fill="none"
          stroke="#2b4258"
          strokeWidth="11"
          strokeDasharray="8.2 8.2"
        />
        <circle
          cx="86"
          cy="104"
          r="21"
          fill="#1a2a3a"
          stroke="#5b7a93"
          strokeWidth="2"
        />
        <circle
          cx="86"
          cy="104"
          r="8"
          fill="#111820"
          stroke="#6fc3e8"
          strokeWidth="2"
        />
        <text
          x="86"
          y="158"
          textAnchor="middle"
          fontSize="15"
          fill="#ffffff"
          opacity="0.85"
        >
          Automation
        </text>
      </g>
      <path
        className={flowClass}
        d="M122 104 C 150 104 170 108 206 114"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeDasharray="6 8"
        strokeLinecap="round"
      />

      {/* cloud */}
      <g fill="#20374c">
        <circle cx="238" cy="112" r="38" />
        <circle cx="296" cy="86" r="52" />
        <circle cx="354" cy="112" r="40" />
        <circle cx="384" cy="126" r="28" />
        <rect x="212" y="112" width="200" height="54" rx="27" />
      </g>
      <path
        d="M236 78 C 262 52 300 44 330 58"
        fill="none"
        stroke="#2f4d68"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* database */}
      <path d="M264 92 v46 a34 10 0 0 0 68 0 v-46 z" fill="#046999" />
      <path
        d="M264 108 a34 10 0 0 0 68 0 M264 123 a34 10 0 0 0 68 0"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        opacity="0.8"
      />
      <ellipse cx="298" cy="92" rx="34" ry="10" fill="#6fc3e8" />
      <ellipse
        cx="298"
        cy="92"
        rx="22"
        ry="5.5"
        fill="#046999"
        opacity="0.35"
      />
      <text
        x="312"
        y="206"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="#ffffff"
      >
        Dataverse tables
      </text>

      {/* chat bubble */}
      <g>
        <rect x="452" y="30" width="118" height="58" rx="12" fill="#6fc3e8" />
        <path d="M480 88 l-6 16 l22 -16 z" fill="#6fc3e8" />
        <circle cx="474" cy="52" r="9" fill="#046999" />
        <rect
          x="492"
          y="44"
          width="62"
          height="7"
          rx="3.5"
          fill="#111820"
          opacity="0.7"
        />
        <rect
          x="492"
          y="58"
          width="42"
          height="7"
          rx="3.5"
          fill="#111820"
          opacity="0.45"
        />
      </g>

      {/* flow lines */}
      <g
        className={flowClass}
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2.5"
        strokeDasharray="6 8"
        strokeLinecap="round"
      >
        <path d="M164 268 C 164 222 196 192 238 162" />
        <path d="M370 160 C 408 196 412 270 406 326" />
        <path d="M394 142 C 480 160 524 214 531 284" />
      </g>

      {/* monitor */}
      <g>
        <rect
          x="24"
          y="268"
          width="280"
          height="164"
          rx="12"
          fill="#18232e"
          stroke="#2b4258"
          strokeWidth="2"
        />
        <path
          d="M24 280 a12 12 0 0 1 12 -12 h256 a12 12 0 0 1 12 12 v10 h-280 z"
          fill="#046999"
        />
        <circle cx="42" cy="279" r="4" fill="#ffffff" opacity="0.8" />
        <circle cx="56" cy="279" r="4" fill="#ffffff" opacity="0.55" />
        <circle cx="70" cy="279" r="4" fill="#ffffff" opacity="0.35" />
        <text x="90" y="284" fontSize="14" fontWeight="700" fill="#ffffff">
          Jobs
        </text>
        {/* navigation pane */}
        <rect x="24" y="290" width="58" height="142" fill="#111820" />
        <rect x="34" y="304" width="38" height="8" rx="4" fill="#046999" />
        <rect x="34" y="326" width="32" height="8" rx="4" fill="#2b4258" />
        <rect x="34" y="348" width="36" height="8" rx="4" fill="#2b4258" />
        <rect x="34" y="370" width="28" height="8" rx="4" fill="#2b4258" />
        <rect x="34" y="392" width="34" height="8" rx="4" fill="#2b4258" />
        {/* form fields */}
        <rect x="96" y="300" width="46" height="6" rx="3" fill="#5b7a93" />
        <rect
          x="96"
          y="310"
          width="120"
          height="18"
          rx="3"
          fill="#1a2a3a"
          stroke="#2b4258"
        />
        <rect
          x="102"
          y="316"
          width="64"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.55"
        />
        <rect x="96" y="338" width="56" height="6" rx="3" fill="#5b7a93" />
        <rect
          x="96"
          y="348"
          width="120"
          height="18"
          rx="3"
          fill="#1a2a3a"
          stroke="#2b4258"
        />
        <rect
          x="102"
          y="354"
          width="40"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.55"
        />
        <rect x="96" y="376" width="40" height="6" rx="3" fill="#5b7a93" />
        <rect
          x="96"
          y="386"
          width="120"
          height="18"
          rx="3"
          fill="#1a2a3a"
          stroke="#2b4258"
        />
        <rect
          x="102"
          y="392"
          width="76"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.55"
        />
        <rect x="96" y="412" width="62" height="12" rx="3" fill="#6fc3e8" />
        {/* mini report */}
        <rect
          x="230"
          y="302"
          width="64"
          height="86"
          rx="4"
          fill="#1a2a3a"
          stroke="#2b4258"
        />
        <rect x="240" y="364" width="10" height="16" rx="2" fill="#6fc3e8" />
        <rect x="256" y="346" width="10" height="34" rx="2" fill="#046999" />
        <rect x="272" y="330" width="10" height="50" rx="2" fill="#6fc3e8" />
        <rect x="240" y="312" width="30" height="5" rx="2.5" fill="#5b7a93" />
        <path d="M232 380 h60" stroke="#2b4258" strokeWidth="2" />
        <rect
          x="230"
          y="398"
          width="64"
          height="26"
          rx="4"
          fill="#046999"
          opacity="0.5"
        />
        <rect
          x="238"
          y="408"
          width="48"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.7"
        />
        {/* stand */}
        <rect x="146" y="432" width="36" height="20" fill="#2b4258" />
        <rect x="112" y="452" width="104" height="8" rx="4" fill="#2b4258" />
      </g>
      <text
        x="164"
        y="494"
        textAnchor="middle"
        fontSize="15"
        fill="#ffffff"
        opacity="0.85"
      >
        Access on the desktop
      </text>

      {/* tablet */}
      <g>
        <rect
          x="334"
          y="326"
          width="144"
          height="104"
          rx="12"
          fill="#18232e"
          stroke="#5b7a93"
          strokeWidth="2"
        />
        <rect x="344" y="336" width="124" height="84" rx="6" fill="#111820" />
        <rect x="344" y="336" width="124" height="16" rx="6" fill="#046999" />
        <rect
          x="352"
          y="341"
          width="40"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.8"
        />
        <rect x="352" y="360" width="108" height="16" rx="4" fill="#1a2a3a" />
        <circle cx="362" cy="368" r="4" fill="#6fc3e8" />
        <rect
          x="372"
          y="365"
          width="56"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.55"
        />
        <rect x="352" y="382" width="108" height="16" rx="4" fill="#1a2a3a" />
        <circle cx="362" cy="390" r="4" fill="#6fc3e8" />
        <rect
          x="372"
          y="387"
          width="44"
          height="6"
          rx="3"
          fill="#ffffff"
          opacity="0.55"
        />
        <rect x="402" y="404" width="58" height="10" rx="5" fill="#6fc3e8" />
      </g>

      {/* phone */}
      <g>
        <rect
          x="498"
          y="284"
          width="68"
          height="146"
          rx="14"
          fill="#18232e"
          stroke="#5b7a93"
          strokeWidth="2"
        />
        <rect x="506" y="296" width="52" height="122" rx="6" fill="#111820" />
        <rect x="522" y="288" width="20" height="4" rx="2" fill="#2b4258" />
        <rect x="506" y="296" width="52" height="14" rx="4" fill="#046999" />
        <rect x="512" y="318" width="40" height="20" rx="4" fill="#1a2a3a" />
        <rect
          x="516"
          y="324"
          width="22"
          height="5"
          rx="2.5"
          fill="#ffffff"
          opacity="0.6"
        />
        <rect x="512" y="344" width="40" height="20" rx="4" fill="#1a2a3a" />
        <rect
          x="516"
          y="350"
          width="28"
          height="5"
          rx="2.5"
          fill="#ffffff"
          opacity="0.6"
        />
        <rect x="512" y="370" width="40" height="20" rx="4" fill="#1a2a3a" />
        <rect
          x="516"
          y="376"
          width="18"
          height="5"
          rx="2.5"
          fill="#ffffff"
          opacity="0.6"
        />
        <circle cx="544" cy="402" r="8" fill="#6fc3e8" />
        <path
          d="M540 402 l3 3 l5 -6"
          fill="none"
          stroke="#111820"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <text
        x="460"
        y="494"
        textAnchor="middle"
        fontSize="15"
        fill="#ffffff"
        opacity="0.85"
      >
        Power Apps on tablet and phone
      </text>
    </svg>
  );
}
