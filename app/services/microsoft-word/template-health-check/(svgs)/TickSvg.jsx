// app/services/microsoft-word/template-health-check/(svgs)/TickSvg.jsx
// Small tick in currentColor. By default it sits in a soft circle (proof
// points); `bare` drops the circle for use inside a checkbox.

const TickSvg = ({ className, bare = false }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {!bare && <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.18" />}
    <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default TickSvg;
