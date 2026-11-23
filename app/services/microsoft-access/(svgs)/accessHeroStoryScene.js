// /app/services/microsoft-access/(svgs)/accessHeroStoryScene.js
// Story data and sceneAt(t) for the Microsoft Access hub hero (AccessHeroStory).
// Pure JavaScript: no React or DOM, so the server can render the opening frame
// and the shared useStoryPlayer hook can call it on every animation frame.
// Same shape as utils/heroStoryScene.js (see docs/hero-animation.md).
//
// Act 1 (0 to 9s):   one shared Access file. A remote user joins, copies multiply, the
//                    file creeps toward the 2 GB limit, records lock and the
//                    window stops responding.
// Act 2 (9 to 19s):  Office Experts scans it, splits the database and moves the
//                    tables to SQL Server. Linked tables reconnect, search speeds up.
// Act 3 (19 to 31s): office, warehouse, remote and browser users all work on the
//                    same live data. Records save, a live report fills, backups run.

// ── Timing ────────────────────────────────────────────────────────────────────
// One duration (seconds) per hero frame. HeroRotator uses these for its tabs.
export const STORY_DURATIONS = [9, 10, 12];

// { start, end } for each act in global story time
export const ACTS = STORY_DURATIONS.reduce((acts, duration, i) => {
  const start = i === 0 ? 0 : acts[i - 1].end;
  acts.push({ start, end: start + duration });
  return acts;
}, []);

// Server-rendered opening frame, and one still per frame for reduced motion
export const INITIAL_T = 0;
export const REDUCED_MOTION_T = [7.6, 17.6, 29.5];

export const VIEW = { w: 720, h: 540 };

// Caption bar above the drawing (HTML, so it stays readable on phones)
export const CAPTIONS = [
  {
    tag: "Before",
    text: "One shared file, more users every year",
    tone: "neutral",
    start: 0,
    end: 4.5,
  },
  {
    tag: "Problem",
    text: "Locked records, a frozen window, a file near 2 GB",
    tone: "error",
    start: 4.5,
    end: 9,
  },
  {
    tag: "Fix",
    text: "We split the database and move the tables to SQL Server",
    tone: "accent",
    start: 9,
    end: 14.2,
  },
  {
    tag: "Faster",
    text: "Your Access forms stay, the data lives on a server",
    tone: "accent",
    start: 14.2,
    end: 19,
  },
  {
    tag: "After",
    text: "Office, site and remote staff on the same live data",
    tone: "success",
    start: 19,
    end: 25,
  },
  {
    tag: "Ongoing",
    text: "Live reports, nightly backups and support on call",
    tone: "success",
    start: 25,
    end: 31.5,
  },
];

// ── Layout (viewBox units) ────────────────────────────────────────────────────
// The Access window (front end)
export const WIN = { x: 30, y: 56, w: 370, h: 274, bar: 32, nav: 98 };

// Navigation pane rows (the selected one is "Forms")
export const NAV_ITEMS = ["Tables", "Queries", "Forms", "Reports"];
export const NAV_Y = [112, 140, 168, 196];
export const NAV_ACTIVE = 2;

// Form fields: label, top of the input box
export const FIELDS = [
  { label: "Client", y: 122 },
  { label: "Site", y: 152 },
  { label: "Status", y: 182 },
];
export const FIELD_X = 214;
export const FIELD_W = 178;

// Records that cycle through the form once the database is fixed
export const RECORDS = [
  ["Coastal Homes", "Unit 4, Harbour Rd", "Booked"],
  ["Ridge Civil", "12 Mill St", "In progress"],
  ["Bay Electrical", "88 Quay St", "Invoiced"],
  ["Summit Joinery", "3 Peak Ave", "Booked"],
];

// Datasheet inside the file (act 1), replaced by linked tables (act 2)
export const GRID = { x: 140, y: 216, w: 252, row: 22 };
export const GRID_COLS = ["Job", "Client", "Due"];
export const GRID_BARS = [
  [46, 62, 38],
  [40, 70, 44],
];
export const LINKED = ["tblJobs", "tblClients", "tblInvoices"];

// Status bar file size gauge
export const GAUGE = { x: 140, y: 309, w: 160, h: 10 };
const LIMIT_MB = 2000;

// Stray copies of the file (act 1), swept into the server in act 2
export const COPIES = [
  { name: "Jobs.accdb", x: 566, y: 118 },
  { name: "Jobs_copy.accdb", x: 640, y: 206 },
  { name: "Jobs_OLD.accdb", x: 566, y: 292 },
];

// The SQL Server / Azure SQL back end
export const CYL = { cx: 590, cy: 178, rx: 72, ry: 16, top: 104, bottom: 252 };

// Linked tables: window rows to the server
export const LINKS = [
  {
    id: "jobs",
    p: [
      [400, 228],
      [455, 228],
      [462, 150],
      [518, 150],
    ],
  },
  {
    id: "clients",
    p: [
      [400, 250],
      [455, 250],
      [462, 180],
      [518, 180],
    ],
  },
  {
    id: "invoices",
    p: [
      [400, 272],
      [455, 272],
      [462, 210],
      [518, 210],
    ],
  },
];

// Search speed readout (act 2)
export const SPEED = { x: 512, y: 280, w: 156, h: 36 };

// People using the database. The last one (browser) joins in act 3.
export const USER_Y = 452;
export const USERS = [
  { id: "office", label: "Office", x: 70, to: 92, appear: 0 },
  { id: "warehouse", label: "Warehouse", x: 175, to: 200, appear: 0 },
  { id: "remote", label: "Remote", x: 280, to: 308, appear: 1.2, vpn: true },
  { id: "browser", label: "Browser", x: 385, appear: 19.4 },
];

// Wires from the first three users up to the shared file
export const WIRES = USERS.filter((user) => user.to).map((user) => ({
  id: user.id,
  p: [
    [user.x, 428],
    [user.x, 384],
    [user.to, 374],
    [user.to, 330],
  ],
}));

// Browser user straight to the server (act 3)
export const CLOUD = {
  p: [
    [385, 428],
    [385, 360],
    [590, 352],
    [590, 270],
  ],
};

// Error pop-ups (act 1)
export const TOASTS = [
  { text: "Record locked by another user", x: 262, y: 186, at: 4.6 },
  { text: "Connection lost", x: 300, y: 404, at: 6.2 },
  { text: "Database needs to be repaired", x: 540, y: 362, at: 7.2 },
].map((toast) => ({
  ...toast,
  width: Math.round(toast.text.length * 7.4 + 30),
}));

// Live report (act 3)
export const DASH = { x: 470, y: 388, w: 230, h: 128 };
export const BARS = [0.42, 0.55, 0.5, 0.7, 0.64, 0.95];
export const BAR_X = 604;
export const BAR_GAP = 15;
export const BAR_W = 10;
export const BAR_BASE = 502;
const BAR_MAX = 62;
export const TREND_POINTS = BARS.map(
  (v, i) => `${BAR_X + i * BAR_GAP + BAR_W / 2},${BAR_BASE - BAR_MAX * v - 9}`,
).join(" ");

// ── Helpers ───────────────────────────────────────────────────────────────────
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOut = (u) =>
  u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const lin = (t, a, b) => clamp01((t - a) / (b - a));
const prog = (t, a, b) => easeInOut(lin(t, a, b));
// In over a to b, out over c to d
const fade = (t, a, b, c, d) => Math.min(prog(t, a, b), 1 - prog(t, c, d));
const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
// Pulses fade in and out at the ends of their path
const edge = (u) => clamp01(Math.min(u / 0.12, (1 - u) / 0.12));

// Point on a cubic Bezier given as four [x, y] pairs
const bezier = (p, u) => {
  const v = 1 - u;
  const a = v * v * v;
  const b = 3 * v * v * u;
  const c = 3 * v * u * u;
  const d = u * u * u;
  return [
    a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0],
    a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1],
  ];
};

// "M x y C ..." for a four-point Bezier
export const pathD = (p) =>
  `M${p[0][0]} ${p[0][1]}C${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]} ${p[3][0]} ${p[3][1]}`;

const scaleAbout = (x, y, s) =>
  `translate(${r2(x)} ${r2(y)}) scale(${r3(s)}) translate(${-x} ${-y})`;

const pulse = (path, u, alpha) => {
  const [x, y] = bezier(path, u);
  return { cx: r2(x), cy: r2(y), opacity: r3(alpha * edge(u)) };
};

const sizeLabel = (mb) =>
  mb >= 1000 ? `${(mb / 1000).toFixed(1)} of 2 GB` : `${Math.round(mb)} MB`;

// ── The scene ─────────────────────────────────────────────────────────────────
export const sceneAt = (t) => {
  const s = {};

  // Backdrop: red wash while it breaks, calm glow once it's fixed
  s["fx.alert"] = { opacity: r3(0.9 * fade(t, 5.6, 7.4, 9, 10.2)) };
  s["fx.calm"] = { opacity: r3(0.85 * prog(t, 12, 14.5)) };

  CAPTIONS.forEach((caption, i) => {
    s[`caption.${i}`] = {
      "data-on": t >= caption.start && t < caption.end ? "true" : "false",
    };
  });

  // ── Window ──
  const frozen = t >= 5.8 && t < 8.8;
  s["win.title"] = {
    text: frozen
      ? "Jobs database (Not Responding)"
      : t >= 12
        ? "Jobs front end"
        : "Jobs database",
  };
  s["win.dim"] = { opacity: r3(0.55 * fade(t, 5.8, 6.3, 8.6, 9.1)) };
  s["win.check"] = { opacity: r3(prog(t, 27.2, 28)) };

  // The datasheet lifts out of the file and flies into the server
  const fly = prog(t, 11, 12.2);
  const gridCx = GRID.x + GRID.w / 2;
  const gridCy = GRID.y + GRID.row * 1.5;
  s["win.grid"] = {
    opacity: r3(1 - prog(t, 11.6, 12.2)),
    transform: `translate(${r2((CYL.cx - gridCx) * fly)} ${r2((CYL.cy - gridCy) * fly)}) ${scaleAbout(gridCx, gridCy, 1 - 0.7 * fly)}`,
  };
  LINKED.forEach((_, i) => {
    s[`linked.${i}`] = { opacity: r3(prog(t, 12 + i * 0.2, 12.6 + i * 0.2)) };
  });

  // Dashed cut line and "Split" chip
  s["fx.cut"] = { opacity: r3(fade(t, 10.5, 10.9, 11.7, 12.1)) };

  // Form values: one record until act 3, then a new one every 2.2s
  const cycling = t >= 20.5;
  const step = cycling ? Math.floor((t - 20.5) / 2.2) : -1;
  const record = RECORDS[(step + 1) % RECORDS.length];
  FIELDS.forEach((_, i) => {
    s[`field.${i}`] = { text: record[i] };
  });
  const phase = cycling ? (t - 20.5) % 2.2 : 0;
  s["field.flash"] = {
    opacity: cycling ? r3(fade(phase, 0, 0.2, 1.3, 1.7)) : 0,
  };

  // Status bar: the file grows toward 2 GB, then drops to a small front end
  const grown = 1120 + 820 * lin(t, 0, 8);
  const split = prog(t, 11.8, 13.2);
  const mb = t < 11.8 ? grown : grown * (1 - split) + 46 * split;
  const fillW = r2(Math.max(3, (GAUGE.w * mb) / LIMIT_MB));
  s["gauge.label"] = { text: t < 11.8 ? "Shared file" : "Front end" };
  s["gauge.value"] = { text: sizeLabel(mb) };
  s["gauge.fill"] = { width: fillW };
  s["gauge.warn"] = {
    width: fillW,
    opacity: r3(prog(t, 5, 6.5) * (1 - prog(t, 11.8, 12.6))),
  };

  // ── Copies of the file ──
  COPIES.forEach((copy, i) => {
    const shown = i === 0 ? 1 : prog(t, 1.6 + i * 0.8, 2.1 + i * 0.8);
    const go = prog(t, 10.6 + i * 0.15, 11.6 + i * 0.15);
    const x = copy.x + (CYL.cx - copy.x) * go;
    const y = copy.y + (CYL.cy - copy.y) * go;
    const scale = (0.7 + 0.3 * shown) * (1 - 0.75 * go);
    s[`copy.${i}`] = {
      opacity: r3(shown * (1 - prog(t, 11.1 + i * 0.15, 11.6 + i * 0.15))),
      transform: `translate(${r2(x)} ${r2(y)}) scale(${r3(scale)})`,
    };
    if (i > 0) {
      s[`copy.${i}.warn`] = {
        opacity: r3(fade(t, 4.8 + i * 0.3, 5.2 + i * 0.3, 9.6, 10.2)),
      };
    }
  });

  // ── Analysis sweep ──
  s["fx.scan"] = {
    opacity: r3(fade(t, 9.3, 9.5, 10.6, 10.9)),
    transform: `translate(${r2(30 + 650 * lin(t, 9.3, 10.8))} 0)`,
  };

  // ── Server ──
  const server = prog(t, 10.4, 11.3);
  s["cyl"] = {
    opacity: r3(server),
    transform: scaleAbout(CYL.cx, CYL.cy, 0.8 + 0.2 * server),
  };
  s["cyl.backup"] = { opacity: r3(prog(t, 26, 26.8)) };

  const ring = lin(t, 12.2, 13.6);
  s["fx.ring"] = {
    r: r2(84 + 96 * ring),
    opacity: r3(ring > 0 && ring < 1 ? 0.7 * (1 - ring) : 0),
  };

  s["label.front"] = { opacity: r3(prog(t, 12, 12.8)) };
  s["label.back"] = { opacity: r3(prog(t, 12, 12.8)) };

  // Linked table connectors, with data pulses once they're drawn
  LINKS.forEach((link, i) => {
    s[`link.${i}`] = {
      strokeDashoffset: r3(1 - prog(t, 12 + i * 0.15, 13 + i * 0.15)),
    };
    const on = prog(t, 13, 13.4);
    [0, 1].forEach((k) => {
      const u = t >= 13 ? ((t - 13) * 0.45 + k * 0.5 + i * 0.21) % 1 : 0;
      s[`link.${i}.pulse.${k}`] = pulse(link.p, u, on);
    });
  });

  // Search time counts down once the tables are on the server
  s["speed"] = { opacity: r3(fade(t, 12.6, 13.2, 19, 19.8)) };
  const seconds = 12.4 - 12.1 * prog(t, 13.2, 15.2);
  s["speed.value"] = { text: `${seconds.toFixed(1)} s` };

  // ── People ──
  USERS.forEach((user, i) => {
    // Users with appear 0 are already there in the opening frame
    const shown =
      user.appear === 0 ? 1 : prog(t, user.appear, user.appear + 0.6);
    s[`user.${i}`] = {
      opacity: r3(shown),
      transform: `translate(${user.x} ${USER_Y}) scale(${r3(0.6 + 0.4 * shown)})`,
    };
  });

  const redAt = [4.4, 5.4, 6];
  WIRES.forEach((wire, i) => {
    const appear = USERS[i].appear;
    s[`wire.${i}`] = {
      strokeDashoffset:
        appear === 0 ? 0 : r3(1 - prog(t, appear, appear + 0.8)),
    };
    s[`wire.${i}.red`] = {
      opacity: r3(fade(t, redAt[i], redAt[i] + 0.4, 9.4, 10.2)),
    };
    // Act 3: data flowing up from each user to their front end
    const u = t >= 20 ? ((t - 20) * 0.5 + i * 0.33) % 1 : 0;
    s[`wire.${i}.pulse`] = pulse(wire.p, u, prog(t, 20, 20.4));
  });
  s["wire.2.tag"] = { opacity: r3(prog(t, 1.8, 2.4)) };

  s["cloud"] = { strokeDashoffset: r3(1 - prog(t, 20, 21.4)) };
  [0, 1].forEach((k) => {
    const u = t >= 21.4 ? ((t - 21.4) * 0.42 + k * 0.5) % 1 : 0;
    s[`cloud.pulse.${k}`] = pulse(CLOUD.p, u, prog(t, 21.4, 21.8));
  });

  // ── Error pop-ups ──
  TOASTS.forEach((toast, i) => {
    const shown = fade(t, toast.at, toast.at + 0.3, 8.6, 9);
    s[`toast.${i}`] = {
      opacity: r3(shown),
      transform: `translate(${toast.x} ${r2(toast.y + 6 * (1 - prog(t, toast.at, toast.at + 0.3)))})`,
    };
  });

  // ── Live report ──
  const dash = prog(t, 21.6, 22.4);
  s["dash"] = {
    opacity: r3(dash),
    transform: `translate(0 ${r2(12 * (1 - dash))})`,
  };
  s["dash.value"] = {
    text: String(Math.round(96 + 32 * prog(t, 22.4, 25.4))),
  };
  s["dash.live"] = {
    opacity:
      t >= 22.4 ? r3(0.45 + 0.55 * Math.abs(Math.cos((t - 22.4) * 2.2))) : 0,
  };
  BARS.forEach((value, i) => {
    const h = BAR_MAX * value * prog(t, 22.6 + i * 0.12, 23.4 + i * 0.12);
    s[`bar.${i}`] = { y: r2(BAR_BASE - h), height: r2(h) };
  });
  s["dash.trend"] = { strokeDashoffset: r3(1 - prog(t, 24, 25.4)) };

  return s;
};
