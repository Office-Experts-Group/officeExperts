// /app/blog/your-access-database-needs-a-cloud-strategy/(svgs)/MistakeSketches.jsx
// Five small "Avoid" vs "Do this" sketches for the common-mistakes cards.
// Avoid panels are slate with a dashed frame and look messy.
// Do panels are accent with a clean layout.
// Hex values map to tokens: #046999 $accent, #e8f4fa $accent-light,
// #0d1b2a $text-primary, #f1f5f9 and #94a3b8 slate neutrals, #c0392b $replace-x.
// Decorative: every sketch is aria-hidden.

const ACCENT = "#046999";
const SLATE = "#64748b";
const SLATE_LIGHT = "#94a3b8";
const RED = "#c0392b";

const Frame = ({ kind }) => {
  const avoid = kind === "avoid";
  const x = avoid ? 10 : 250;
  return (
    <g>
      <rect
        x={x}
        y="10"
        width="220"
        height="170"
        rx="12"
        fill={avoid ? "#f1f5f9" : "#e8f4fa"}
        stroke={avoid ? SLATE_LIGHT : ACCENT}
        strokeOpacity={avoid ? 1 : 0.4}
        strokeWidth="1.5"
        strokeDasharray={avoid ? "6 5" : undefined}
      />
      <text
        x={x + 16}
        y="34"
        fontSize="14"
        fontWeight="700"
        fill={avoid ? SLATE : ACCENT}
        letterSpacing="1"
      >
        {avoid ? "AVOID" : "DO THIS"}
      </text>
    </g>
  );
};

const Sketch = ({ children }) => (
  <svg
    viewBox="0 0 480 190"
    aria-hidden="true"
    focusable="false"
    fontFamily="aptos, sans-serif"
    style={{ width: "100%", height: "auto", display: "block" }}
  >
    <Frame kind="avoid" />
    <Frame kind="do" />
    {children}
  </svg>
);

const User = ({ x, y, color }) => (
  <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
    <circle cx={x} cy={y - 5} r="6" />
    <path d={`M${x - 10} ${y + 12}a10 9 0 0 1 20 0`} />
  </g>
);

const Doc = ({ x, y, color, fill = "#ffffff" }) => (
  <g
    stroke={color}
    strokeWidth="2"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <rect x={x} y={y} width="28" height="36" rx="4" fill={fill} />
    <path
      d={`M${x + 6} ${y + 12}h16M${x + 6} ${y + 20}h16M${x + 6} ${y + 28}h9`}
      fill="none"
    />
  </g>
);

const Cylinder = ({ x, y, color, fill = "#ffffff" }) => (
  <g stroke={color} strokeWidth="2" strokeLinecap="round">
    <path d={`M${x - 20} ${y}v26c0 7 9 11 20 11s20-4 20-11V${y}`} fill={fill} />
    <ellipse cx={x} cy={y} rx="20" ry="7" fill={fill} />
    <path d={`M${x - 20} ${y + 13}c0 7 9 11 20 11s20-4 20-11`} fill="none" />
  </g>
);

/* 1. whole file on a synced folder vs split front and back end */
export const SketchSyncedFile = () => (
  <Sketch>
    <g stroke={SLATE_LIGHT} strokeWidth="2" fill="none" strokeLinejoin="round">
      <path d="M78 84a14 14 0 0 1 4-27 20 20 0 0 1 38-4 15 15 0 0 1 8 31z" />
    </g>
    <Doc x={92} y={64} color={SLATE} fill="#f8fafc" />
    <g stroke={SLATE_LIGHT} strokeWidth="2" strokeDasharray="4 4" fill="none">
      <path d="M44 150L92 106" />
      <path d="M120 156L108 106" />
      <path d="M196 146L124 100" />
    </g>
    <User x={36} y={154} color={SLATE} />
    <User x={120} y={160} color={SLATE} />
    <User x={204} y={150} color={SLATE} />
    <g stroke={RED} strokeWidth="2.5" strokeLinecap="round">
      <path d="M150 74v-10M150 96v10M138 85h-10M162 85h10" />
    </g>

    <Cylinder x={360} y={58} color={ACCENT} />
    <g stroke={ACCENT} strokeWidth="2" strokeLinecap="round" fill="none">
      <path d="M346 100L312 128" />
      <path d="M360 100v28" />
      <path d="M374 100l34 28" />
    </g>
    <Doc x={296} y={130} color={ACCENT} />
    <Doc x={346} y={130} color={ACCENT} />
    <Doc x={396} y={130} color={ACCENT} />
  </Sketch>
);

/* 2. whole tables over the internet vs filtered queries */
export const SketchFilter = () => (
  <Sketch>
    <g stroke={SLATE} strokeWidth="2" fill="#f8fafc" strokeLinejoin="round">
      <rect x="26" y="52" width="76" height="92" rx="6" />
    </g>
    <g stroke={SLATE_LIGHT} strokeWidth="1.5">
      <path d="M26 72h76M26 92h76M26 112h76M26 132h76M52 52v92M78 52v92" />
    </g>
    <g stroke={SLATE} strokeWidth="5" strokeLinecap="round" fill="none">
      <path d="M110 70h60" />
      <path d="M110 98h60" />
      <path d="M110 126h60" />
    </g>
    <g stroke={SLATE} strokeWidth="2" fill="#f8fafc" strokeLinejoin="round">
      <rect x="176" y="84" width="38" height="40" rx="5" />
    </g>
    <path
      d="M184 98h22M184 106h22M184 114h14"
      stroke={SLATE_LIGHT}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M196 62l8 6M204 62l-8 6"
      stroke={RED}
      strokeWidth="2.5"
      strokeLinecap="round"
    />

    <g stroke={ACCENT} strokeWidth="2" fill="#ffffff" strokeLinejoin="round">
      <rect x="266" y="52" width="60" height="92" rx="6" />
    </g>
    <g stroke={ACCENT} strokeOpacity="0.4" strokeWidth="1.5">
      <path d="M266 72h60M266 92h60M266 112h60M266 132h60M286 52v92M306 52v92" />
    </g>
    <path
      d="M334 98h12"
      stroke={ACCENT}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M350 80h46l-17 20v22l-12-7v-15z"
      fill={ACCENT}
      stroke={ACCENT}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M404 98h10"
      stroke={ACCENT}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <g stroke={ACCENT} strokeWidth="2" fill="#ffffff" strokeLinejoin="round">
      <rect x="418" y="82" width="38" height="32" rx="5" />
    </g>
    <path
      d="M425 94h24M425 102h14"
      stroke={ACCENT}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Sketch>
);

/* 3. no keys or data types vs keys and typed columns */
export const SketchKeys = () => (
  <Sketch>
    <g stroke={SLATE} strokeWidth="2" fill="#f8fafc" strokeLinejoin="round">
      <rect x="28" y="54" width="170" height="104" rx="6" />
    </g>
    <g stroke={SLATE_LIGHT} strokeWidth="1.5">
      <path d="M28 78h170M28 102h170M28 126h170M85 54v104M142 54v104" />
    </g>
    <g fill={SLATE_LIGHT}>
      <rect x="36" y="62" width="34" height="6" rx="3" />
      <rect x="93" y="62" width="34" height="6" rx="3" />
      <rect x="150" y="62" width="34" height="6" rx="3" />
      <rect x="36" y="86" width="34" height="6" rx="3" />
      <rect x="36" y="110" width="34" height="6" rx="3" />
      <rect x="93" y="86" width="34" height="6" rx="3" />
      <rect x="93" y="110" width="34" height="6" rx="3" />
    </g>
    <rect x="28" y="78" width="170" height="24" fill={RED} opacity="0.1" />
    <rect x="28" y="102" width="170" height="24" fill={RED} opacity="0.1" />
    <g fill={RED} fontSize="16" fontWeight="700" textAnchor="middle">
      <text x="170" y="95">
        ?
      </text>
      <text x="113" y="143">
        ?
      </text>
    </g>

    <g stroke={ACCENT} strokeWidth="2" fill="#ffffff" strokeLinejoin="round">
      <rect x="268" y="54" width="170" height="104" rx="6" />
    </g>
    <g stroke={ACCENT} strokeOpacity="0.35" strokeWidth="1.5">
      <path d="M268 78h170M268 102h170M268 126h170M325 54v104M382 54v104" />
    </g>
    <rect x="268" y="54" width="57" height="24" fill={ACCENT} opacity="0.16" />
    <g stroke={ACCENT} strokeWidth="2" fill="none" strokeLinecap="round">
      <circle cx="283" cy="66" r="4" />
      <path d="M287 66h14M297 66v5" />
    </g>
    <g fill={ACCENT}>
      <rect x="333" y="62" width="34" height="6" rx="3" />
      <rect x="390" y="62" width="34" height="6" rx="3" />
      <rect x="276" y="86" width="22" height="6" rx="3" />
      <rect x="276" y="110" width="22" height="6" rx="3" />
      <rect x="276" y="134" width="22" height="6" rx="3" />
      <rect x="333" y="86" width="40" height="6" rx="3" opacity="0.6" />
      <rect x="333" y="110" width="30" height="6" rx="3" opacity="0.6" />
      <rect x="333" y="134" width="36" height="6" rx="3" opacity="0.6" />
      <rect x="390" y="86" width="26" height="6" rx="3" opacity="0.6" />
      <rect x="390" y="110" width="34" height="6" rx="3" opacity="0.6" />
      <rect x="390" y="134" width="20" height="6" rx="3" opacity="0.6" />
    </g>
  </Sketch>
);

/* 4. one shared login vs per-person access */
export const SketchLogin = () => (
  <Sketch>
    <g
      stroke={SLATE}
      strokeWidth="2"
      fill="#f8fafc"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect x="90" y="52" width="60" height="44" rx="8" />
      <path d="M106 52V42a14 14 0 0 1 28 0v10" fill="none" />
    </g>
    <g stroke={SLATE} strokeWidth="2.5" fill="none" strokeLinecap="round">
      <circle cx="120" cy="72" r="5" />
      <path d="M120 78v8" />
    </g>
    <g stroke={SLATE_LIGHT} strokeWidth="2" strokeDasharray="4 4" fill="none">
      <path d="M40 140L100 98M92 150L112 98M148 150L128 98M200 140L140 98" />
    </g>
    <User x={40} y={156} color={SLATE} />
    <User x={92} y={162} color={SLATE} />
    <User x={148} y={162} color={SLATE} />
    <User x={200} y={156} color={SLATE} />

    <g
      stroke={ACCENT}
      strokeWidth="2"
      fill="#ffffff"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M360 48l30 12v22c0 18-12 30-30 38-18-8-30-20-30-38V60z" />
      <path d="M347 84l9 9 17-19" fill="none" />
    </g>
    <g
      stroke={ACCENT}
      strokeWidth="2"
      strokeDasharray="2 5"
      fill="none"
      strokeLinecap="round"
    >
      <path d="M290 140L336 118M338 152L350 126M382 152L372 126M430 140L384 118" />
    </g>
    <User x={290} y={156} color={ACCENT} />
    <User x={338} y={162} color={ACCENT} />
    <User x={382} y={162} color={ACCENT} />
    <User x={430} y={156} color={ACCENT} />
  </Sketch>
);

/* 5. big-bang go-live vs pilot with a rollback path */
export const SketchPilot = () => (
  <Sketch>
    {[0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => (
        <circle
          key={`${r}-${c}`}
          cx={46 + c * 42}
          cy={64 + r * 32}
          r="9"
          fill="#cbd5e1"
          stroke={SLATE}
          strokeWidth="1.5"
        />
      )),
    )}
    <rect
      x="62"
      y="150"
      width="96"
      height="22"
      rx="11"
      fill="#e2e8f0"
      stroke={SLATE}
      strokeWidth="1.5"
    />
    <circle cx="146" cy="161" r="8" fill={RED} />
    <g fill="none" stroke={SLATE_LIGHT} strokeWidth="2" strokeLinecap="round">
      <path d="M196 62l8-8 8 8M196 96l8-8 8 8M196 128l8-8 8 8" />
    </g>

    {[0, 1, 2].map((i) => (
      <circle
        key={`p-${i}`}
        cx={292 + i * 34}
        cy="70"
        r="10"
        fill={ACCENT}
        stroke="#ffffff"
        strokeWidth="2"
      />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <circle
        key={`q-${i}`}
        cx={284 + i * 36}
        cy="116"
        r="9"
        fill="#ffffff"
        stroke={ACCENT}
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
    ))}
    <g
      stroke={ACCENT}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M392 70h28" />
      <path d="M412 62l8 8-8 8" />
      <path
        d="M452 142c0 12-12 16-28 16h-120c-12 0-18-4-18-12"
        strokeOpacity="0.55"
        strokeDasharray="4 5"
      />
      <path d="M294 142l-8 4 8 6" strokeOpacity="0.55" />
    </g>
  </Sketch>
);
