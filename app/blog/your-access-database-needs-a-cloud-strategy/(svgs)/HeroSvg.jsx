// /app/blog/your-access-database-needs-a-cloud-strategy/(svgs)/HeroSvg.jsx
// Hero illustration: an Access file on a shared drive (before) becoming a
// cloud database reached from any device (after). Sits directly on the dark hero.
// Hex values map to tokens: #111820 $dark-bg, #18232e $dark-surface,
// #1a2a3a $dark-mid, #6fc3e8 $accent-on-dark, #046999 $accent.
// Generic shapes only, no brand logos.

const HeroSvg = () => (
  <svg
    viewBox="0 20 560 440"
    role="img"
    aria-labelledby="acs-hero-title acs-hero-desc"
    fontFamily="aptos, sans-serif"
    style={{ width: "100%", height: "auto", display: "block" }}
  >
    <title id="acs-hero-title">An Access file becoming a cloud database</title>
    <desc id="acs-hero-desc">
      On the left, three users collide on one Access file on a shared drive that
      is almost at its 2 GB limit. On the right, the same data sits in a cloud
      database that a laptop, a phone and a tablet all reach.
    </desc>

    {/* ambient dots */}
    <g fill="#6fc3e8" opacity="0.18">
      <circle cx="30" cy="250" r="2.5" />
      <circle cx="540" cy="70" r="2.5" />
      <circle cx="520" cy="440" r="2.5" />
      <circle cx="285" cy="40" r="2.5" />
      <circle cx="300" cy="430" r="2.5" />
    </g>

    {/* ---------- BEFORE: users + shared file ---------- */}
    {[
      [48, 78],
      [130, 44],
      [212, 78],
    ].map(([x, y]) => (
      <g key={x}>
        <circle
          cx={x}
          cy={y - 8}
          r="11"
          fill="#2a4256"
          stroke="#8aa0b2"
          strokeWidth="2"
        />
        <path
          d={`M${x - 20} ${y + 22} a20 17 0 0 1 40 0`}
          fill="#2a4256"
          stroke="#8aa0b2"
          strokeWidth="2"
        />
      </g>
    ))}

    {/* tangled connections */}
    <g
      fill="none"
      stroke="#8aa0b2"
      strokeWidth="2"
      strokeDasharray="5 5"
      strokeLinecap="round"
    >
      <path d="M52 102 C70 130 150 120 178 152" />
      <path d="M130 70 C128 100 136 122 136 152" />
      <path d="M208 102 C190 130 110 120 92 152" />
    </g>
    {/* collision spark */}
    <g stroke="#e0705f" strokeWidth="2.5" strokeLinecap="round">
      <path d="M136 108v-12M136 126v12M118 117h-12M154 117h12" />
      <path d="M124 105l-8-8M148 105l8-8M124 129l-8 8M148 129l8 8" />
    </g>

    {/* the file */}
    <rect
      x="60"
      y="152"
      width="150"
      height="196"
      rx="12"
      fill="#18232e"
      stroke="#3b5368"
      strokeWidth="2"
    />
    <rect x="72" y="164" width="126" height="22" rx="5" fill="#1f3d57" />
    <g stroke="#3b5368" strokeWidth="1.5">
      <path d="M72 212h126M72 238h126M72 264h126" />
      <path d="M114 186v78M156 186v78" />
    </g>
    {/* flagged cells */}
    <rect x="115" y="213" width="40" height="24" fill="#6b2c29" />
    <rect x="73" y="239" width="40" height="24" fill="#6b2c29" opacity="0.7" />
    <rect x="73" y="188" width="40" height="22" fill="#2a4256" />
    <g fill="#8aa0b2">
      <rect x="78" y="196" width="26" height="5" rx="2.5" />
      <rect x="120" y="196" width="26" height="5" rx="2.5" />
      <rect x="162" y="196" width="26" height="5" rx="2.5" />
      <rect x="162" y="222" width="24" height="5" rx="2.5" />
      <rect x="78" y="222" width="24" height="5" rx="2.5" />
      <rect x="120" y="248" width="24" height="5" rx="2.5" />
      <rect x="162" y="248" width="24" height="5" rx="2.5" />
    </g>
    {/* size gauge */}
    <text x="72" y="294" fontSize="14" fontWeight="700" fill="#f0b8ae">
      2 GB limit
    </text>
    <rect x="72" y="304" width="126" height="12" rx="6" fill="#0f1720" />
    <rect x="72" y="304" width="118" height="12" rx="6" fill="#e0705f" />
    <rect x="72" y="322" width="126" height="3" rx="1.5" fill="#2a4256" />

    <text x="135" y="384" textAnchor="middle" fontSize="15" fill="#ffffffa6">
      File on a shared drive
    </text>

    {/* ---------- ARROW ---------- */}
    <g
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M232 240c24-26 52-26 76 0" />
      <path d="M296 226l14 14-18 4" />
    </g>

    {/* ---------- AFTER: cloud + database ---------- */}
    <g transform="translate(322 92) scale(9.4)">
      <path
        d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.8 8.6 4.9 4.9 0 0 1 17.5 18.5z"
        fill="#1a2a3a"
        stroke="#6fc3e8"
        strokeWidth="0.24"
        strokeLinejoin="round"
      />
    </g>
    {/* database inside cloud */}
    <g stroke="#6fc3e8" strokeWidth="2.4">
      <path d="M404 176v62c0 10 14 17 32 17s32-7 32-17v-62" fill="#12384f" />
      <ellipse cx="436" cy="176" rx="32" ry="11" fill="#1b5a7c" />
      <path d="M404 200c0 10 14 17 32 17s32-7 32-17" fill="none" />
      <path d="M404 222c0 10 14 17 32 17s32-7 32-17" fill="none" />
    </g>
    <circle cx="452" cy="244" r="4" fill="#6fc3e8" />

    {/* connections to devices */}
    <g
      fill="none"
      stroke="#6fc3e8"
      strokeWidth="2"
      strokeDasharray="2 6"
      strokeLinecap="round"
    >
      <path d="M404 262C384 292 370 306 362 332" />
      <path d="M436 270v62" />
      <path d="M468 262C488 292 502 306 510 332" />
    </g>

    {/* laptop */}
    <g>
      <rect
        x="332"
        y="338"
        width="60"
        height="40"
        rx="4"
        fill="#18232e"
        stroke="#8aa0b2"
        strokeWidth="2"
      />
      <rect x="338" y="344" width="48" height="28" rx="2" fill="#1f3d57" />
      <path
        d="M342 358l9-8 9 6 9-10 8 8"
        fill="none"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M322 384h80l-6 9h-68z"
        fill="#2a4256"
        stroke="#8aa0b2"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
    {/* phone */}
    <g>
      <rect
        x="421"
        y="334"
        width="30"
        height="58"
        rx="6"
        fill="#18232e"
        stroke="#8aa0b2"
        strokeWidth="2"
      />
      <rect x="426" y="342" width="20" height="38" rx="2" fill="#1f3d57" />
      <path
        d="M430 352h12M430 360h12M430 368h7"
        stroke="#6fc3e8"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="436" cy="386" r="1.8" fill="#8aa0b2" />
    </g>
    {/* tablet */}
    <g>
      <rect
        x="484"
        y="342"
        width="52"
        height="42"
        rx="6"
        fill="#18232e"
        stroke="#8aa0b2"
        strokeWidth="2"
      />
      <rect x="490" y="348" width="40" height="30" rx="2" fill="#1f3d57" />
      <rect x="496" y="366" width="6" height="8" rx="1" fill="#6fc3e8" />
      <rect x="506" y="358" width="6" height="16" rx="1" fill="#6fc3e8" />
      <rect x="516" y="353" width="6" height="21" rx="1" fill="#6fc3e8" />
    </g>

    <text x="436" y="432" textAnchor="middle" fontSize="15" fill="#ffffffa6">
      Any device, any site
    </text>
  </svg>
);

export default HeroSvg;
