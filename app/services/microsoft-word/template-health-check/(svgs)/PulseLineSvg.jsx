// app/services/microsoft-word/template-health-check/(svgs)/PulseLineSvg.jsx
// Decorative heartbeat line for the health check hero. A faint base line runs
// the full width and a short bright "blip" travels along it (animated in
// templateHealthCheck.module.scss). Colours come from the stylesheet through
// the data-part attributes.

// One heartbeat every 360 units: flat, small P wave, sharp spike, T wave
const beat = (x) =>
  `L${x + 110} 120 Q${x + 125} 104 ${x + 140} 120 L${x + 160} 120 L${x + 170} 134 L${x + 182} 34 ` +
  `L${x + 196} 172 L${x + 206} 120 L${x + 230} 120 Q${x + 252} 96 ${x + 274} 120 L${x + 360} 120`;

// Four beats across a 1440-wide line
const d = `M0 120 ${[0, 360, 720, 1080].map(beat).join(" ")}`;

const PulseLineSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 1440 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <path data-part="base" d={d} fill="none" strokeWidth="1.5" strokeLinejoin="round" />
    {/* pathLength normalises the path so the dash maths in the stylesheet stays simple */}
    <path data-part="blip" d={d} pathLength="1000" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default PulseLineSvg;
