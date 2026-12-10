// app/services/microsoft-word/template-health-check/(svgs)/RemediationStepSvg.jsx
// Small illustrations for the four remediation steps: identify, recommend,
// rebuild and align. Colours are mapped from data-tone in
// reviewToRemediation.module.scss.

// Grey text line on a page
const Line = ({ x, y, w }) => <rect data-tone="line" x={x} y={y} width={w} height="6" rx="3" />;

const drawings = {
  // A page with a flagged line under a magnifying glass, and issue pins
  identify: (
    <>
      <rect data-tone="paper" x="70" y="12" width="100" height="116" rx="10" strokeWidth="1.5" />
      <Line x={84} y={30} w={60} />
      <Line x={84} y={46} w={72} />
      <Line x={84} y={62} w={52} />
      <path data-tone="errorLine" d="M84 74 H136" strokeWidth="2" strokeLinecap="round" />
      <Line x={84} y={86} w={70} />
      <Line x={84} y={102} w={48} />
      <circle data-tone="lens" cx="142" cy="70" r="22" strokeWidth="4" />
      <path data-tone="inkStroke" d="M158 86 L176 104" strokeWidth="6" strokeLinecap="round" />
      <circle data-tone="error" cx="182" cy="32" r="5" />
      <circle data-tone="error" cx="58" cy="98" r="5" />
    </>
  ),
  // Two lists: essential corrections (filled) and optional enhancements (hollow)
  recommend: (
    <>
      <rect data-tone="paper" x="30" y="18" width="84" height="104" rx="10" strokeWidth="1.5" />
      <rect data-tone="ink" x="42" y="30" width="40" height="10" rx="5" />
      {[58, 78, 98].map((y) => (
        <g key={y}>
          <circle data-tone="ink" cx="46" cy={y} r="4" />
          <Line x={56} y={y - 3} w={44} />
        </g>
      ))}
      <rect data-tone="paper" x="126" y="18" width="84" height="104" rx="10" strokeWidth="1.5" />
      <rect data-tone="soft" x="138" y="30" width="40" height="10" rx="5" />
      {[58, 78, 98].map((y) => (
        <g key={y}>
          <circle data-tone="inkStroke" cx="142" cy={y} r="4" strokeWidth="1.5" />
          <Line x={152} y={y - 3} w={44} />
        </g>
      ))}
    </>
  ),
  // A dashed outline becomes a clean, solid page
  rebuild: (
    <>
      <rect data-tone="dashed" x="24" y="16" width="80" height="108" rx="10" strokeWidth="1.5" strokeDasharray="5 4" />
      <path data-tone="dashed" d="M36 36 H80 M36 52 H90 M36 68 H72 M36 84 H86" strokeWidth="1.5" strokeDasharray="5 4" />
      <path data-tone="inkStroke" d="M114 70 H138 M130 62 L138 70 L130 78" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect data-tone="paper" x="146" y="16" width="80" height="108" rx="10" strokeWidth="1.5" />
      <rect data-tone="ink" x="158" y="32" width="40" height="9" rx="4.5" />
      <Line x={158} y={52} w={56} />
      <Line x={158} y={66} w={50} />
      {[86, 100].map((y) => (
        <g key={y}>
          <circle data-tone="ink" cx="162" cy={y} r="3" />
          <Line x={170} y={y - 3} w={40} />
        </g>
      ))}
    </>
  ),
  // Three matching pages sitting on the same guides
  align: (
    <>
      {[18, 90, 162].map((x) => (
        <g key={x}>
          <rect data-tone="paper" x={x} y="22" width="60" height="100" rx="8" strokeWidth="1.5" />
          <rect data-tone="ink" x={x + 10} y="36" width="30" height="7" rx="3.5" />
          <Line x={x + 10} y={54} w={40} />
          <Line x={x + 10} y={66} w={34} />
          <Line x={x + 10} y={78} w={40} />
          <rect data-tone="soft" x={x + 10} y="104" width="40" height="6" rx="3" />
        </g>
      ))}
      <path data-tone="guide" d="M8 39.5 H232 M8 107 H232" strokeWidth="1.5" strokeDasharray="4 4" />
    </>
  ),
};

const RemediationStepSvg = ({ variant, className }) => (
  <svg className={className} viewBox="0 0 240 140" aria-hidden="true" focusable="false">
    {drawings[variant]}
  </svg>
);

export default RemediationStepSvg;
