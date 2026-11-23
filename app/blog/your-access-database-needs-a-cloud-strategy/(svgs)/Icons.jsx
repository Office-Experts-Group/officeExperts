// /app/blog/your-access-database-needs-a-cloud-strategy/(svgs)/Icons.jsx
// 24x24 line icons. Colour comes from currentColor, so each icon follows the
// text colour of the element that holds it. Decorative only (aria-hidden).

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false",
};

export const CheckIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const ArrowIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const DatabaseIcon = (props) => (
  <svg {...base} {...props}>
    <ellipse cx="12" cy="5.5" rx="7" ry="2.8" />
    <path d="M5 5.5v6.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V5.5" />
    <path d="M5 12v6.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V12" />
  </svg>
);

export const CloudIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.8 8.6 4.9 4.9 0 0 1 17.5 18.5z" />
  </svg>
);

export const ListIcon = (props) => (
  <svg {...base} {...props}>
    <rect x="4" y="4" width="16" height="16" rx="2.5" />
    <path d="M8 9h8M8 13h8M8 17h5" />
  </svg>
);

export const BoltIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M13 3L5.5 13.2h5.3L10 21l8-10.5h-5.4z" />
  </svg>
);

export const ShieldIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3l7 2.8v5.4c0 4.4-2.9 8-7 9.8-4.1-1.8-7-5.4-7-9.8V5.8z" />
    <path d="M9 12l2.2 2.2L15.3 10" />
  </svg>
);

export const UsersIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19c.5-3.2 2.8-5 5.5-5s5 1.8 5.5 5" />
    <circle cx="17" cy="9.5" r="2.4" />
    <path d="M16.5 14.2c2.2.1 3.7 1.5 4.2 4" />
  </svg>
);

export const ScaleIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4 20V13M10 20V8M16 20v-9M22 20H2" />
    <path d="M13 4h5v5" />
    <path d="M18 4l-6 6" />
  </svg>
);

export const CoinIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M14.8 9.2c-.5-.8-1.5-1.2-2.8-1.2-1.6 0-2.7.8-2.7 1.9 0 2.7 5.6 1.2 5.6 4 0 1.1-1.1 2-2.9 2-1.3 0-2.4-.5-3-1.4M12 6.5V8M12 16v1.5" />
  </svg>
);

export const BulbIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M9 17.5h6M10 20.5h4" />
    <path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.7.5 1.2 1.3 1.2 2.2v.3h4v-.3c0-.9.5-1.7 1.2-2.2a5.5 5.5 0 0 0-3.2-10z" />
  </svg>
);

export const AlertIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 4l9 15.5H3z" />
    <path d="M12 10v4.2M12 17h.01" />
  </svg>
);

export const PlusIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
