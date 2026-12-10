// app/services/microsoft-word/template-health-check/(svgs)/TemplateLifeSvg.jsx
// A template's health over time: it starts high, drops in steps as it's
// patched and pasted into, then a health check lifts it back up where it
// holds. No text inside the drawing; the legend is HTML in
// ExtendTemplateLife.jsx so it stays legible at every width. Colours are
// mapped from data-tone in extendTemplateLife.module.scss.

const TemplateLifeSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 520 320" aria-hidden="true" focusable="false">
    {/* Horizontal guides and baseline */}
    <path data-tone="grid" d="M30 70 H500 M30 140 H500 M30 210 H500" strokeWidth="1" strokeDasharray="3 6" />
    <path data-tone="axis" d="M30 280 H500" strokeWidth="1.5" />

    {/* Glow under the recovered line */}
    <path data-tone="fixArea" d="M320 226 C330 120 336 82 360 74 L500 66 V280 H320 Z" />

    {/* Slow decline, then the steeper broken stretch */}
    <path data-tone="decline" d="M40 70 L100 80 L112 104 L170 116 L182 150" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    <path data-tone="errorLine" d="M182 150 L240 164 L252 206 L320 226" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />

    {/* Each step down is an issue creeping in */}
    {[
      [112, 104],
      [182, 150],
      [252, 206],
    ].map(([cx, cy]) => (
      <circle key={cx} data-tone="error" cx={cx} cy={cy} r="5" />
    ))}

    {/* The health check and the line holding afterwards */}
    <path data-tone="fix" d="M320 226 C330 120 336 82 360 74 L500 66" strokeWidth="4" strokeLinecap="round" />
    <path data-tone="check" d="M320 40 V280" strokeWidth="1.5" strokeDasharray="4 5" />
    <circle data-tone="ring" cx="360" cy="74" r="16" strokeWidth="2" />
    <circle data-tone="marker" cx="360" cy="74" r="7" />
    <circle data-tone="marker" cx="320" cy="226" r="6" />
  </svg>
);

export default TemplateLifeSvg;
