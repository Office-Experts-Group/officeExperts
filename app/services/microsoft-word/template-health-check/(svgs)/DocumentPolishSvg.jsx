// app/services/microsoft-word/template-health-check/(svgs)/DocumentPolishSvg.jsx
// One page split down the middle by a divider: the left half shows the
// document before (stray heading, uneven lines, misaligned bullets, 1-1-3
// numbering, a crooked table) and the right half after polishing. Both
// versions are drawn full width and clipped to their half. Colours are mapped
// from data-tone in documentPolish.module.scss.

const Line = ({ x, y, w, h = 7 }) => <rect data-tone="line" x={x} y={y} width={w} height={h} rx={h / 2} />;

const DocumentPolishSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 420 380" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="polish-before">
        <rect width="210" height="380" />
      </clipPath>
      <clipPath id="polish-after">
        <rect x="210" width="210" height="380" />
      </clipPath>
    </defs>

    {/* Page and its offset shadow */}
    <rect data-tone="shadow" x="74" y="46" width="300" height="320" rx="16" />
    <rect data-tone="paper" x="60" y="30" width="300" height="320" rx="16" />

    {/* Before */}
    <g clipPath="url(#polish-before)">
      <rect data-tone="muted" x="84" y="56" width="176" height="20" rx="4" transform="rotate(-1.5 172 66)" />
      <Line x={92} y={94} w={150} />
      <Line x={84} y={108} w={196} />
      <Line x={100} y={122} w={120} h={9} />
      <Line x={84} y={138} w={176} />
      {[
        [94, 162],
        [102, 180],
        [88, 198],
      ].map(([cx, cy]) => (
        <g key={cy}>
          <circle data-tone="muted" cx={cx} cy={cy} r="3.5" />
          <Line x={cx + 12} y={cy - 3.5} w={150} />
        </g>
      ))}
      {[222, 240, 258].map((cy, i) => (
        <g key={cy}>
          <circle data-tone={i === 2 ? "error" : "muted"} cx="92" cy={cy} r="6" />
          <Line x={106} y={cy - 3.5} w={i === 1 ? 120 : 160} />
        </g>
      ))}
      <path data-tone="crooked" d="M84 280 H290 V328 H84 Z M84 296 L290 292 M146 280 L150 328 M222 280 L218 328" strokeWidth="1.5" />
      <circle data-tone="error" cx="198" cy="66" r="5" />
    </g>

    {/* After */}
    <g clipPath="url(#polish-after)">
      <rect data-tone="ink" x="84" y="58" width="168" height="16" rx="8" />
      <Line x={84} y={94} w={252} />
      <Line x={84} y={108} w={240} />
      <Line x={84} y={122} w={252} />
      <Line x={84} y={136} w={196} />
      {[162, 180, 198].map((cy) => (
        <g key={cy}>
          <circle data-tone="ink" cx="92" cy={cy} r="3.5" />
          <Line x={104} y={cy - 3.5} w={190} />
        </g>
      ))}
      {[222, 240, 258].map((cy) => (
        <g key={cy}>
          <circle data-tone="ink" cx="92" cy={cy} r="6" />
          <Line x={106} y={cy - 3.5} w={200} />
        </g>
      ))}
      <rect data-tone="ink" x="84" y="280" width="252" height="16" rx="4" />
      <path data-tone="neat" d="M84 312 H336 M84 328 H336 M168 296 V328 M252 296 V328" strokeWidth="1.5" />
    </g>

    {/* Labels */}
    <rect data-tone="beforePill" x="84" y="16" width="64" height="22" rx="11" />
    <text data-tone="beforeText" x="116" y="31" textAnchor="middle" fontSize="11" fontWeight="700">
      Before
    </text>
    <rect data-tone="afterPill" x="272" y="16" width="64" height="22" rx="11" />
    <text data-tone="afterText" x="304" y="31" textAnchor="middle" fontSize="11" fontWeight="700">
      After
    </text>

    {/* Divider and handle */}
    <path data-tone="divider" d="M210 22 V358" strokeWidth="3" strokeLinecap="round" />
    <circle data-tone="handle" cx="210" cy="190" r="18" />
    <path data-tone="handleIcon" d="M204 184 l-6 6 6 6 M216 184 l6 6 -6 6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default DocumentPolishSvg;
