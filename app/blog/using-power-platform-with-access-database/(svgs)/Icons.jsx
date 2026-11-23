// /app/blog/using-power-platform-with-access-database/(svgs)/Icons.jsx
// 24x24 line icons. Colour comes from currentColor, so the SCSS decides the token.
import React from "react";

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false",
};

export const IconCheck = (props) => (
  <svg {...base} {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const IconArrow = (props) => (
  <svg {...base} {...props}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const IconPhone = (props) => (
  <svg {...base} {...props}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.4" />
    <path d="M10.5 18.5h3" />
    <path d="M10 6h4" />
  </svg>
);

export const IconUsers = (props) => (
  <svg {...base} {...props}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3 19c.4-3.2 2.9-5 6-5s5.6 1.8 6 5" />
    <circle cx="17" cy="9.5" r="2.5" />
    <path d="M17.5 14.2c2.2.2 3.2 1.8 3.5 4" />
  </svg>
);

export const IconShield = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3l7.5 2.8v5.6c0 4.6-3 8.1-7.5 9.6-4.5-1.5-7.5-5-7.5-9.6V5.8L12 3z" />
    <path d="M8.8 12l2.2 2.2 4.2-4.4" />
  </svg>
);

export const IconBolt = (props) => (
  <svg {...base} {...props}>
    <path d="M13 2.5L5 13.2h6l-1 8.3 8-10.7h-6l1-8.3z" />
  </svg>
);

export const IconCoin = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M14.8 9.2c-.4-1-1.4-1.6-2.8-1.6-1.6 0-2.7.8-2.7 2 0 3 5.6 1.2 5.6 4.2 0 1.2-1.1 2-2.9 2-1.5 0-2.6-.7-3-1.8" />
    <path d="M12 6v1.6M12 16.4V18" />
  </svg>
);

export const IconForm = (props) => (
  <svg {...base} {...props}>
    <rect x="4" y="3.5" width="16" height="17" rx="2.2" />
    <path d="M8 8.5h8M8 12h8M8 15.5h4.5" />
  </svg>
);

export const IconReport = (props) => (
  <svg {...base} {...props}>
    <path d="M6 3.5h8.5L19 8v12.5H6z" />
    <path d="M14 3.5V8.5h5" />
    <path d="M9 17v-3M12 17v-5M15 17v-2" />
  </svg>
);

export const IconCode = (props) => (
  <svg {...base} {...props}>
    <path d="M8.5 7L3.5 12l5 5" />
    <path d="M15.5 7l5 5-5 5" />
    <path d="M13.5 5l-3 14" />
  </svg>
);

export const IconLayers = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3.5l9 4.8-9 4.8-9-4.8 9-4.8z" />
    <path d="M3 12.4l9 4.8 9-4.8" />
    <path d="M3 16.4l9 4.8 9-4.8" />
  </svg>
);

export const IconCloud = (props) => (
  <svg {...base} {...props}>
    <path d="M7 18.5h10.2a4 4 0 00.7-7.9 5.6 5.6 0 00-10.8-1.2A4.6 4.6 0 007 18.5z" />
  </svg>
);

export const IconDatabase = (props) => (
  <svg {...base} {...props}>
    <ellipse cx="12" cy="6" rx="7.5" ry="2.8" />
    <path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6" />
    <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
  </svg>
);

export const IconInfo = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.2" />
    <path d="M12 7.8h.01" />
  </svg>
);

export const IconBulb = (props) => (
  <svg {...base} {...props}>
    <path d="M9 17.5h6M10 20.5h4" />
    <path d="M12 3.5a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2h4c0-.8.4-1.5 1-2A6 6 0 0012 3.5z" />
  </svg>
);

export const IconWarn = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3.8l9 15.7H3L12 3.8z" />
    <path d="M12 10v4.4" />
    <path d="M12 17h.01" />
  </svg>
);

export const IconClipboard = (props) => (
  <svg {...base} {...props}>
    <rect x="5" y="4.5" width="14" height="16.5" rx="2.2" />
    <path d="M9 4.5V3.5h6v1" />
    <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" />
  </svg>
);

export const IconRoute = (props) => (
  <svg {...base} {...props}>
    <circle cx="6" cy="18" r="2.4" />
    <circle cx="18" cy="6" r="2.4" />
    <path d="M8.4 18H15a3 3 0 000-6H9a3 3 0 010-6h6.6" />
  </svg>
);

export const IconChevron = (props) => (
  <svg {...base} {...props}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);
