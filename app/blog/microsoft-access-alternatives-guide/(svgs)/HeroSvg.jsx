// /app/blog/microsoft-access-alternatives-guide/(svgs)/HeroSvg.jsx
// Hero illustration: one overloaded shared Access file becoming a split database
// (Access front-end, cloud back-end, optional mobile / dashboard / web layers).
// Sits straight on the dark hero background, no panel.
// Hex values and the tokens they match:
//   #18232e $dark-surface, #1a2a3a $dark-mid, #111820 $dark-bg, #046999 $accent,
//   #6fc3e8 $accent-on-dark, #c0392b $replace-x, #2f4559 / #8fb2c7 / #e6f1f8 hero neutrals,
//   #e0a03a warning amber (small, purposeful)

export default function HeroSvg({ flowClass = "", liveClass = "" }) {
  return (
    <svg
      viewBox="0 0 560 450"
      role="img"
      aria-labelledby="aag-hero-title aag-hero-desc"
      fontFamily="aptos"
    >
      <title id="aag-hero-title">
        An overloaded shared Access file becoming a split database
      </title>
      <desc id="aag-hero-desc">
        On the left, four people share one Access file that is almost at its 2
        GB limit, with a locked record and a flagged cell. On the right, the
        same Access forms and reports sit in front of a cloud database, with
        optional mobile, dashboard and web layers added later.
      </desc>

      {/* ---- Before ---- */}
      <text
        x="24"
        y="28"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1"
        fill="#8fb2c7"
      >
        BEFORE: ONE SHARED FILE
      </text>

      <rect
        x="24"
        y="48"
        width="216"
        height="190"
        rx="14"
        fill="#18232e"
        stroke="#2f4559"
      />
      <path
        d="M24 62a14 14 0 0 1 14-14h188a14 14 0 0 1 14 14v20H24z"
        fill="#1a2a3a"
      />
      <text x="44" y="70" fontSize="15" fontWeight="700" fill="#e6f1f8">
        sales.accdb
      </text>

      {/* mini table */}
      <rect x="40" y="92" width="184" height="22" fill="#243645" />
      <rect
        x="40"
        y="114"
        width="184"
        height="22"
        fill="none"
        stroke="#2f4559"
      />
      <rect
        x="40"
        y="136"
        width="184"
        height="22"
        fill="rgba(192,57,43,0.22)"
        stroke="#2f4559"
      />
      <rect
        x="40"
        y="158"
        width="184"
        height="22"
        fill="rgba(224,160,58,0.14)"
        stroke="#2f4559"
      />
      <path d="M88 92v88M148 92v88" stroke="#2f4559" />
      <path
        d="M48 103h32M96 103h44M156 103h56"
        stroke="#8fb2c7"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M48 125h24M96 125h36M156 125h40"
        stroke="#4d6a80"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M48 147h30M96 147h40"
        stroke="#4d6a80"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="148"
        y="136"
        width="76"
        height="22"
        fill="none"
        stroke="#c0392b"
        strokeWidth="1.6"
      />
      <circle cx="212" cy="147" r="4" fill="#c0392b" />
      <path
        d="M48 169h30M96 169h40M156 169h30"
        stroke="#4d6a80"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* size gauge */}
      <text x="40" y="203" fontSize="14" fill="#8fb2c7">
        File size
      </text>
      <text
        x="224"
        y="203"
        fontSize="14"
        fontWeight="700"
        fill="#e0a03a"
        textAnchor="end"
      >
        1.9 of 2 GB
      </text>
      <rect x="40" y="210" width="184" height="10" rx="5" fill="#243645" />
      <rect x="40" y="210" width="174" height="10" rx="5" fill="#e0a03a" />

      {/* lock chip */}
      <circle cx="236" cy="52" r="17" fill="#c0392b" />
      <path
        d="M230.5 51v-3.5a5.5 5.5 0 0 1 11 0V51"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="228" y="51" width="16" height="12" rx="2.5" fill="#fff" />
      <circle cx="236" cy="57" r="1.8" fill="#c0392b" />

      {/* four users on one file */}
      <g fill="none" stroke="#8fb2c7" strokeWidth="1.5" strokeDasharray="5 4">
        <path d="M44 282C44 258 168 262 168 238" />
        <path d="M100 282C100 262 70 262 70 238" />
        <path d="M156 282C156 260 214 262 214 238" stroke="#c0392b" />
        <path d="M212 282C212 258 118 262 118 238" />
      </g>
      {[44, 100, 156, 212].map((x) => (
        <g key={x}>
          <circle
            cx={x}
            cy="296"
            r="9"
            fill="#2f4559"
            stroke="#8fb2c7"
            strokeWidth="1.4"
          />
          <path
            d={`M${x - 16} 326a16 14 0 0 1 32 0z`}
            fill="#2f4559"
            stroke="#8fb2c7"
            strokeWidth="1.4"
          />
        </g>
      ))}
      <text x="132" y="356" fontSize="14" fill="#8fb2c7" textAnchor="middle">
        Four people, one file
      </text>
      <text x="132" y="376" fontSize="14" fill="#8fb2c7" textAnchor="middle">
        Locks and slowdowns
      </text>

      {/* ---- Arrow ---- */}
      <path
        className={flowClass}
        d="M252 150h36"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      <path d="M288 140l14 10-14 10z" fill="#6fc3e8" />

      {/* ---- After ---- */}
      <text
        x="312"
        y="28"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1"
        fill="#8fb2c7"
      >
        AFTER: SPLIT DATABASE
      </text>

      {/* cloud with database */}
      <g transform="translate(344 36) scale(9)">
        <path
          d="M18 10a6 6 0 0 0-11.6-1.5A4.5 4.5 0 0 0 7 18h11a4 4 0 0 0 0-8z"
          fill="rgba(111,195,232,0.10)"
          stroke="#6fc3e8"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
      </g>
      <g fill="none" stroke="#6fc3e8" strokeWidth="1.8">
        <ellipse
          cx="454"
          cy="98"
          rx="30"
          ry="9"
          fill="rgba(111,195,232,0.18)"
        />
        <path d="M424 98v38c0 5 13.4 9 30 9s30-4 30-9V98" />
        <path d="M424 117c0 5 13.4 9 30 9s30-4 30-9" />
      </g>
      <text
        x="454"
        y="180"
        fontSize="15"
        fontWeight="700"
        fill="#e6f1f8"
        textAnchor="middle"
      >
        Azure SQL
      </text>
      <circle className={liveClass} cx="518" cy="84" r="4.5" fill="#6fc3e8" />

      {/* linked tables connector */}
      <path
        d="M438 198C438 222 380 214 372 244"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
      />
      <g
        transform="translate(404 220)"
        fill="#111820"
        stroke="#6fc3e8"
        strokeWidth="1.6"
      >
        <rect x="-8" y="-4" width="10" height="8" rx="4" />
        <rect x="-2" y="-4" width="10" height="8" rx="4" />
      </g>
      {/* optional layers connector */}
      <path
        className={flowClass}
        d="M470 198C470 222 500 214 500 244"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeDasharray="4 5"
      />

      <g transform="translate(0 18)">
        {/* Access front-end window */}
        <rect
          x="312"
          y="226"
          width="120"
          height="146"
          rx="12"
          fill="#18232e"
          stroke="#2f4559"
        />
        <path
          d="M312 238a12 12 0 0 1 12-12h96a12 12 0 0 1 12 12v14H312z"
          fill="#046999"
        />
        <text x="324" y="244" fontSize="14" fontWeight="700" fill="#fff">
          Access
        </text>
        <path
          d="M324 266h38M324 302h30"
          stroke="#8fb2c7"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="324"
          y="274"
          width="96"
          height="16"
          rx="4"
          fill="#111820"
          stroke="#2f4559"
        />
        <rect
          x="324"
          y="310"
          width="96"
          height="16"
          rx="4"
          fill="#111820"
          stroke="#2f4559"
        />
        <rect x="324" y="334" width="52" height="22" rx="5" fill="#6fc3e8" />
        <path
          d="M392 356v-14M404 356v-22M416 356v-10"
          stroke="#6fc3e8"
          strokeWidth="8"
          strokeLinecap="butt"
        />

        {/* optional layers */}
        <g strokeDasharray="4 3">
          <rect
            x="448"
            y="226"
            width="104"
            height="44"
            rx="10"
            fill="#18232e"
            stroke="#4d6a80"
          />
          <rect
            x="448"
            y="278"
            width="104"
            height="44"
            rx="10"
            fill="#18232e"
            stroke="#4d6a80"
          />
          <rect
            x="448"
            y="330"
            width="104"
            height="44"
            rx="10"
            fill="#18232e"
            stroke="#4d6a80"
          />
        </g>
        {/* phone */}
        <rect
          x="460"
          y="236"
          width="14"
          height="24"
          rx="3"
          fill="none"
          stroke="#6fc3e8"
          strokeWidth="1.8"
        />
        <path
          d="M465 255h4"
          stroke="#6fc3e8"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <text x="484" y="253" fontSize="14" fill="#e6f1f8">
          Mobile
        </text>
        {/* dashboard */}
        <path
          d="M460 312v-10M468 312v-18M476 312v-13"
          stroke="#6fc3e8"
          strokeWidth="6"
        />
        <path
          d="M458 314h22"
          stroke="#6fc3e8"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <text x="486" y="305" fontSize="14" fill="#e6f1f8">
          Reports
        </text>
        {/* browser */}
        <rect
          x="458"
          y="342"
          width="24"
          height="20"
          rx="3"
          fill="none"
          stroke="#6fc3e8"
          strokeWidth="1.8"
        />
        <path d="M458 348h24" stroke="#6fc3e8" strokeWidth="1.8" />
        <circle cx="463" cy="345" r="1" fill="#6fc3e8" />
        <text x="490" y="357" fontSize="14" fill="#e6f1f8">
          Web
        </text>

        <text x="312" y="396" fontSize="14" fill="#8fb2c7">
          Same forms,
        </text>
        <text x="312" y="414" fontSize="14" fill="#8fb2c7">
          new back-end
        </text>
        <text x="448" y="396" fontSize="14" fill="#8fb2c7">
          Add when you are
        </text>
        <text x="448" y="414" fontSize="14" fill="#8fb2c7">
          ready
        </text>
      </g>
    </svg>
  );
}
