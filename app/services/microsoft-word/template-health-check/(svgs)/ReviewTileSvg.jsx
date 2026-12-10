// app/services/microsoft-word/template-health-check/(svgs)/ReviewTileSvg.jsx
// Line drawings for the "What's included" bento tiles, one per review area.
// Everything is stroked in currentColor, so the tile sets the colour and the
// stylesheet keeps them faint in the tile's corner.

const drawings = {
  // A large "A" beside paragraph lines
  styles: (
    <>
      <path d="M18 94 L42 26 L66 94 M27 70 H57" />
      <path d="M80 42 H104 M80 58 H104 M80 74 H96 M80 90 H104" />
    </>
  ),
  // A page with header and footer bands and a dashed section break
  structure: (
    <>
      <rect x="24" y="12" width="72" height="96" rx="7" />
      <path d="M24 30 H96 M24 90 H96" />
      <path d="M34 60 H86" strokeDasharray="6 5" />
    </>
  ),
  // A pilcrow under a magnifying glass: hidden formatting found
  integrity: (
    <>
      <path d="M42 24 V80 M54 24 V80 M60 24 H38 a13 13 0 0 0 0 26 H42" />
      <circle cx="80" cy="72" r="17" />
      <path d="M92 84 L106 98" />
    </>
  ),
  // Contents lines with dot leaders and page numbers
  indexes: (
    <>
      <path d="M18 30 H58 M26 52 H62 M18 74 H54 M26 96 H66" />
      <path d="M64 30 H92 M68 52 H92 M60 74 H92 M72 96 H92" strokeDasharray="0.1 7" />
      <path d="M98 30 H104 M98 52 H104 M98 74 H104 M98 96 H104" />
    </>
  ),
  // Content control brackets around a ticked checkbox and a field
  functionality: (
    <>
      <path d="M30 38 H20 V82 H30 M90 38 H100 V82 H90" />
      <rect x="34" y="51" width="18" height="18" rx="4" />
      <path d="M38 60 l4 4 7-8 M60 60 H84" />
    </>
  ),
  // Three pages lined up on one guide
  consistency: (
    <>
      <rect x="14" y="30" width="28" height="62" rx="4" />
      <rect x="46" y="30" width="28" height="62" rx="4" />
      <rect x="78" y="30" width="28" height="62" rx="4" />
      <path d="M8 44 H112" strokeDasharray="4 4" />
    </>
  ),
  // A large and a small sparkle
  ai: (
    <>
      <path d="M58 22 C62 46 72 56 96 60 C72 64 62 74 58 98 C54 74 44 64 20 60 C44 56 54 46 58 22 Z" />
      <path d="M96 14 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3 z" />
    </>
  ),
  // A clipboard with a ticked list
  recommendations: (
    <>
      <rect x="28" y="22" width="64" height="84" rx="7" />
      <rect x="46" y="14" width="28" height="14" rx="4" />
      <path d="M40 50 l5 5 9-10 M62 50 H80 M40 72 l5 5 9-10 M62 72 H80 M40 94 H80" />
    </>
  ),
};

const ReviewTileSvg = ({ variant, className }) => (
  <svg
    className={className}
    viewBox="0 0 120 120"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {drawings[variant]}
  </svg>
);

export default ReviewTileSvg;
