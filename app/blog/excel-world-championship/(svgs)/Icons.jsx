// /app/blog/excel-world-championship/(svgs)/Icons.jsx
import React from "react";

// Shared wrapper: icons are decorative and take their colour from the parent.
function Icon({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconTrendUp = () => (
  <Icon>
    <path d="M4 20V14M10 20V10M16 20V5" />
    <path d="M20 20H3" />
  </Icon>
);

export const IconFork = () => (
  <Icon>
    <path d="M12 21V13" />
    <path d="M12 13C12 9 6 10 6 4M12 13C12 9 18 10 18 4" />
    <path d="M3.5 6.5 6 4l2.5 2.5M15.5 6.5 18 4l2.5 2.5" />
  </Icon>
);

export const IconNoAi = () => (
  <Icon>
    <rect x="5" y="8" width="14" height="11" rx="2.5" />
    <path d="M12 8V5M9.5 13h.01M14.5 13h.01M10 16h4" />
    <path d="M3 3l18 18" />
  </Icon>
);

export const IconCode = () => (
  <Icon>
    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />
  </Icon>
);

export const IconScribble = () => (
  <Icon>
    <path d="M3 9c3-6 5-5 4 0s1 6 4 0 5-4 3 1 1 5 4 1" />
    <path d="M4 19h16" />
  </Icon>
);

export const IconSteps = () => (
  <Icon>
    <path d="M3 20h5v-5h5v-5h5V5h3" />
  </Icon>
);

export const IconTable = () => (
  <Icon>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9.5h18M3 15h18M9 4v16" />
  </Icon>
);

export const IconLambda = () => (
  <Icon>
    <path d="M6 4h2.5L17 20h1.5M11.2 9.5 6 20" />
  </Icon>
);

export const IconRefresh = () => (
  <Icon>
    <path d="M20 11a8 8 0 0 0-14.3-4L4 9M4 4v5h5" />
    <path d="M4 13a8 8 0 0 0 14.3 4L20 15M20 20v-5h-5" />
  </Icon>
);

export const IconPlan = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 8.5l-2 5-5 2 2-5z" />
  </Icon>
);

export const IconInput = () => (
  <Icon>
    <rect x="3" y="7" width="18" height="10" rx="1.5" />
    <path d="M7 10v4M10.5 12h.01" />
    <path d="M18 14.5h3v3h-3z" fill="currentColor" />
  </Icon>
);

export const IconFunction = () => (
  <Icon>
    <path d="M13 4c-3 0-3.5 2-4 5L7.500 17c-.4 2-1 3-3 3M6 10h6.500" />
    <path d="M14.500 13l5 6M19.500 13l-5 6" />
  </Icon>
);

export const IconSave = () => (
  <Icon>
    <path d="M6 3h12v18l-6-4.500L6 21z" />
    <path d="M9.500 8.500h5" />
  </Icon>
);

export const IconPuzzle = () => (
  <Icon>
    <path d="M4 8h4.500a2 2 0 1 1 3.500 0H16v4a2 2 0 1 1 0 4v4H4z" />
  </Icon>
);

export const IconTicket = () => (
  <Icon>
    <path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3z" />
    <path d="M14 7v2M14 11v2M14 15v2" />
  </Icon>
);

export const IconPlay = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M10 9.500v5l4.500-2.500z" />
  </Icon>
);

export const IconKeyboard = () => (
  <Icon>
    <rect x="2.500" y="6" width="19" height="12" rx="2" />
    <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />
  </Icon>
);

export const IconWarning = () => (
  <Icon>
    <path d="M12 4 2.500 20h19zM12 10v4.500M12 17.300h.01" />
  </Icon>
);

export const IconPlus = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const IconArrowRight = () => (
  <Icon>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Icon>
);

export const IconStopwatch = () => (
  <Icon>
    <circle cx="12" cy="14" r="7.500" />
    <path d="M12 14V9.800M9.500 3h5M12 3v3.500M18 7.500l1.500-1.500" />
  </Icon>
);
