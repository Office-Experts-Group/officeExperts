// app/services/microsoft-word/template-health-check/(svgs)/ScanDocumentSvg.jsx
// Line illustration for the checker's drop zone: a document page with a
// score dial. Drawn in currentColor so the stylesheet sets its colour.

const ScanDocumentSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">
    {/* Page with a folded corner */}
    <path
      d="M24 10h32l16 16v56a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M56 10v12a4 4 0 0 0 4 4h12" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    {/* Heading and text lines */}
    <path d="M30 34h22M30 44h28M30 52h20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
    {/* Score dial */}
    <circle cx="66" cy="68" r="15" fill="currentColor" opacity="0.12" />
    <path d="M55.4 78.6A15 15 0 1 1 81 68" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <path d="M60 68.5l4 4 8-8.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default ScanDocumentSvg;
