// app/services/microsoft-word/template-health-check/(svgs)/TemplateSymptomsSvg.jsx
// A Word page showing the symptoms of an unhealthy template: numbering that
// skips, a line in a stray font, a contents entry with an error, issue chips
// piling up and a low score ring. Colours are mapped from data-tone in
// templateWarningSigns.module.scss.

// Wavy "spelling" underline under the stray-font line
const squiggle = `M64 131 q4 -4 8 0${" t8 0".repeat(14)}`;

// Issue chips floating off the right-hand edge of the page
const chips = [
  { x: 206, y: 64, r: -4, w: 132 },
  { x: 222, y: 150, r: 3, w: 118 },
  { x: 198, y: 228, r: -2, w: 140 },
];

const TemplateSymptomsSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 360 340" aria-hidden="true" focusable="false">
    {/* Page */}
    <rect data-tone="paper" x="40" y="24" width="230" height="292" rx="16" strokeWidth="1.5" />

    {/* Heading and body text */}
    <rect data-tone="ink" x="64" y="52" width="132" height="14" rx="7" />
    <rect data-tone="line" x="64" y="82" width="182" height="7" rx="3.5" />
    <rect data-tone="line" x="64" y="98" width="160" height="7" rx="3.5" />
    <rect data-tone="line" x="64" y="114" width="120" height="10" rx="5" />
    <path data-tone="errorLine" d={squiggle} strokeWidth="1.8" strokeLinecap="round" />

    {/* Numbered list that goes 1, 1, 3 */}
    {[
      [152, "1", "ink"],
      [176, "1", "ink"],
      [200, "3", "error"],
    ].map(([y, n, tone]) => (
      <g key={y}>
        <circle data-tone={tone} cx="72" cy={y} r="8" />
        <text data-tone="number" x="72" y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="700">
          {n}
        </text>
        <rect data-tone="line" x="88" y={y - 3.5} width={y === 176 ? 110 : 140} height="7" rx="3.5" />
      </g>
    ))}

    {/* Contents entries with dot leaders; the last one is broken */}
    {[232, 252, 272].map((y, i) => (
      <g key={y}>
        <rect data-tone="line" x={i === 1 ? 76 : 64} y={y - 3.5} width="70" height="7" rx="3.5" />
        <path data-tone="leader" d={`M${i === 1 ? 152 : 140} ${y} H228`} strokeWidth="2" strokeDasharray="0.1 6" strokeLinecap="round" />
        {i === 2 ? (
          <circle data-tone="error" cx="240" cy={y} r="6" />
        ) : (
          <rect data-tone="ink" x="234" y={y - 3.5} width="12" height="7" rx="3.5" />
        )}
      </g>
    ))}

    {/* Issue chips */}
    {chips.map((chip) => (
      <g key={chip.y} transform={`translate(${chip.x} ${chip.y}) rotate(${chip.r})`}>
        <rect data-tone="chip" width={chip.w} height="30" rx="15" strokeWidth="1.5" />
        <circle data-tone="error" cx="16" cy="15" r="5" />
        <rect data-tone="ink" x="28" y="11" width={chip.w - 44} height="8" rx="4" />
      </g>
    ))}

    {/* Low score ring on the corner of the page */}
    <circle data-tone="disc" cx="50" cy="306" r="30" />
    <circle data-tone="track" cx="50" cy="306" r="21" strokeWidth="6" />
    <circle
      data-tone="errorLine"
      cx="50"
      cy="306"
      r="21"
      strokeWidth="6"
      strokeLinecap="round"
      pathLength="100"
      strokeDasharray="42 100"
      transform="rotate(-90 50 306)"
    />
  </svg>
);

export default TemplateSymptomsSvg;
