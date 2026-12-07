// components/MegaMenu/PlatformIcon.jsx
// Custom line icons for the mega menu group headings. Drawn at 24×24 with
// stroke="currentColor", so the tile colour in megaMenu.module.scss controls them.
// Kept inline (rather than .svg files) so they inherit colour without extra loaders.

// One path set per platform id from navigationData (plus "location" for the Locations panel)
const paths = {
  // Window with code brackets: VBA, add-ins, custom Office development
  office: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M3 8.5h18M9.5 12.5 7.5 14.5l2 2M14.5 12.5l2 2-2 2" />
    </>
  ),
  // Document with folded corner and text lines
  word: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M8.5 12.5h7M8.5 16h5" />
    </>
  ),
  // Grid with a rising trend line
  excel: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <path d="M3 9h18M9 9v12" />
      <path d="m12 17.5 2.5-2.5 2 1.5 2.5-3.5" />
    </>
  ),
  // Database cylinder
  access: (
    <>
      <ellipse cx="12" cy="5.5" rx="7" ry="2.5" />
      <path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13" />
      <path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
    </>
  ),
  // Three connected nodes: flows and automation
  "power-platform": (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="12" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <path d="M8.3 7.1 15.7 11M15.7 13 8.3 16.9" />
    </>
  ),
  // Two sparkles
  copilot: (
    <>
      <path d="M10 3.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z" />
      <path d="M17.5 14.5c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z" />
    </>
  ),
  // Cloud
  other: (
    <path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17 8.5a4 4 0 0 1 .5 7.97V16.5H7z" />
  ),
  // Map pin
  location: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
};

export default function PlatformIcon({ id }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[id] ?? paths.other}
    </svg>
  );
}
