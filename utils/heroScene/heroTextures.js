// utils/heroScene/heroTextures.js
// Every surface in the hero is drawn here once with Canvas 2D, then used as a
// texture by the three.js scene: the broken and fixed version of each card,
// the platform tiles, toasts, badges, the hub label, the AI agent chip and the
// atlas of "chaos" chips. Nothing here touches three.js.
//
// Drawing is done in design units (100 per world unit) and scaled up by `px`
// so the textures stay sharp. All UI is original and drawn in code: no product
// screenshots, no official logos unless USE_LOGOS is switched on.

import { CARDS, PLATFORMS, AGENT_IDLE, ENQUIRIES } from "./heroTimeline";

// Cool neutral ladder from the dark keynote style. The accent comes from the
// site's CSS ($accent-on-dark) and red only exists while there is a problem.
export const PAL = {
  bg0: "#0A0B0F",
  surf: "#12151C",
  surf2: "#1A1E28",
  surf3: "#222734",
  edge: "#2A3040",
  text: "#E8EAF0",
  dim: "#8A90A0",
  mute: "#5C6272",
  red: "#FF5A5F",
  redText: "#FF9EA1",
  paper: "#D9DCE2",
  paperFixed: "#EEF0F4",
  ink: "#2B2F3A",
};

let F = { ui: "system-ui, sans-serif", mono: "ui-monospace, monospace" };
let ACCENT = "#4DA3FF";

const font = (size, weight = 500, mono = false) =>
  `${weight} ${size}px ${mono ? F.mono : F.ui}`;

export const rgba = (hex, a) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

// Canvas sized in design units, scaled by px
const sheet = (w, h, px) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * px);
  canvas.height = Math.ceil(h * px);
  const g = canvas.getContext("2d");
  g.scale(px, px);
  g.textBaseline = "middle";
  return { canvas, g };
};

const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
};

// Trims text with an ellipsis so it never runs past maxWidth
const fit = (g, text, maxWidth) => {
  if (g.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && g.measureText(`${out}…`).width > maxWidth)
    out = out.slice(0, -1);
  return `${out}…`;
};

const tones = () => ({
  bad: { bg: rgba(PAL.red, 0.16), fg: PAL.redText, dot: PAL.red },
  good: { bg: rgba(ACCENT, 0.16), fg: ACCENT, dot: ACCENT },
  idle: { bg: "rgba(255,255,255,.06)", fg: PAL.dim, dot: PAL.dim },
});

// Small status pill, anchored by its right edge when align is "right"
const pill = (g, x, y, text, tone, align = "left") => {
  const t = tones()[tone];
  g.font = font(9.5, 650);
  const w = g.measureText(text).width + 25;
  const left = align === "right" ? x - w : x;
  rr(g, left, y - 9.5, w, 19, 9.5);
  g.fillStyle = t.bg;
  g.fill();
  g.fillStyle = t.dot;
  g.beginPath();
  g.arc(left + 9.5, y, 2.8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = t.fg;
  g.fillText(text, left + 16.5, y + 0.5);
};

// ── Glyphs (neutral icons, drawn in a size × size box at x, y) ────────────
const GLYPHS = {
  grid(g, x, y, s) {
    rr(g, x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8, s * 0.12);
    g.stroke();
    g.beginPath();
    for (const k of [0.37, 0.63]) {
      g.moveTo(x + s * 0.1, y + s * k);
      g.lineTo(x + s * 0.9, y + s * k);
      g.moveTo(x + s * k, y + s * 0.1);
      g.lineTo(x + s * k, y + s * 0.9);
    }
    g.stroke();
  },
  bars(g, x, y, s) {
    [0.45, 0.68, 0.9].forEach((k, i) => {
      rr(
        g,
        x + s * (0.14 + i * 0.27),
        y + s * (0.95 - k),
        s * 0.18,
        s * k - s * 0.05,
        s * 0.06,
      );
      g.fill();
    });
  },
  db(g, x, y, s) {
    const cx = x + s / 2,
      rx = s * 0.36,
      ry = s * 0.12;
    g.beginPath();
    g.ellipse(cx, y + s * 0.22, rx, ry, 0, 0, Math.PI * 2);
    g.moveTo(cx - rx, y + s * 0.22);
    g.lineTo(cx - rx, y + s * 0.78);
    g.ellipse(cx, y + s * 0.78, rx, ry, 0, Math.PI, 0, true);
    g.lineTo(cx + rx, y + s * 0.22);
    g.moveTo(cx - rx, y + s * 0.5);
    g.ellipse(cx, y + s * 0.5, rx, ry, 0, Math.PI, 0, true);
    g.stroke();
  },
  doc(g, x, y, s) {
    g.beginPath();
    g.moveTo(x + s * 0.2, y + s * 0.08);
    g.lineTo(x + s * 0.6, y + s * 0.08);
    g.lineTo(x + s * 0.82, y + s * 0.3);
    g.lineTo(x + s * 0.82, y + s * 0.92);
    g.lineTo(x + s * 0.2, y + s * 0.92);
    g.closePath();
    g.moveTo(x + s * 0.6, y + s * 0.08);
    g.lineTo(x + s * 0.6, y + s * 0.3);
    g.lineTo(x + s * 0.82, y + s * 0.3);
    for (const k of [0.48, 0.62, 0.76]) {
      g.moveTo(x + s * 0.32, y + s * k);
      g.lineTo(x + s * 0.7, y + s * k);
    }
    g.stroke();
  },
  slides(g, x, y, s) {
    rr(g, x + s * 0.08, y + s * 0.16, s * 0.84, s * 0.58, s * 0.08);
    g.stroke();
    g.beginPath();
    g.moveTo(x + s * 0.5, y + s * 0.74);
    g.lineTo(x + s * 0.5, y + s * 0.92);
    g.moveTo(x + s * 0.32, y + s * 0.92);
    g.lineTo(x + s * 0.68, y + s * 0.92);
    g.stroke();
    g.beginPath();
    g.moveTo(x + s * 0.38, y + s * 0.45);
    g.arc(x + s * 0.38, y + s * 0.45, s * 0.15, -Math.PI / 2, Math.PI);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + s * 0.62, y + s * 0.36);
    g.lineTo(x + s * 0.8, y + s * 0.36);
    g.moveTo(x + s * 0.62, y + s * 0.5);
    g.lineTo(x + s * 0.76, y + s * 0.5);
    g.stroke();
  },
  share(g, x, y, s) {
    const pts = [
      [0.3, 0.3],
      [0.74, 0.24],
      [0.5, 0.74],
    ];
    g.beginPath();
    g.moveTo(x + s * 0.3, y + s * 0.3);
    g.lineTo(x + s * 0.74, y + s * 0.24);
    g.lineTo(x + s * 0.5, y + s * 0.74);
    g.closePath();
    g.stroke();
    for (const [px, py] of pts) {
      g.beginPath();
      g.arc(x + s * px, y + s * py, s * 0.13, 0, Math.PI * 2);
      g.fill();
    }
  },
  app(g, x, y, s) {
    rr(g, x + s * 0.24, y + s * 0.06, s * 0.52, s * 0.88, s * 0.12);
    g.stroke();
    for (const [a, b] of [
      [0.34, 0.24],
      [0.52, 0.24],
      [0.34, 0.42],
      [0.52, 0.42],
    ]) {
      rr(g, x + s * a, y + s * b, s * 0.14, s * 0.14, s * 0.03);
      g.fill();
    }
    g.beginPath();
    g.moveTo(x + s * 0.42, y + s * 0.82);
    g.lineTo(x + s * 0.58, y + s * 0.82);
    g.stroke();
  },
  layers(g, x, y, s) {
    for (const k of [0.62, 0.45, 0.28]) {
      g.beginPath();
      g.moveTo(x + s * 0.5, y + s * (k - 0.16));
      g.lineTo(x + s * 0.88, y + s * k);
      g.lineTo(x + s * 0.5, y + s * (k + 0.16));
      g.lineTo(x + s * 0.12, y + s * k);
      g.closePath();
      g.stroke();
    }
  },
  code(g, x, y, s) {
    g.beginPath();
    g.moveTo(x + s * 0.32, y + s * 0.26);
    g.lineTo(x + s * 0.1, y + s * 0.5);
    g.lineTo(x + s * 0.32, y + s * 0.74);
    g.moveTo(x + s * 0.68, y + s * 0.26);
    g.lineTo(x + s * 0.9, y + s * 0.5);
    g.lineTo(x + s * 0.68, y + s * 0.74);
    g.moveTo(x + s * 0.57, y + s * 0.18);
    g.lineTo(x + s * 0.43, y + s * 0.82);
    g.stroke();
  },
  flow(g, x, y, s) {
    g.beginPath();
    g.arc(x + s * 0.2, y + s * 0.3, s * 0.11, 0, Math.PI * 2);
    g.moveTo(x + s * 0.31, y + s * 0.3);
    g.lineTo(x + s * 0.62, y + s * 0.3);
    g.quadraticCurveTo(x + s * 0.82, y + s * 0.3, x + s * 0.82, y + s * 0.5);
    g.quadraticCurveTo(x + s * 0.82, y + s * 0.7, x + s * 0.62, y + s * 0.7);
    g.lineTo(x + s * 0.32, y + s * 0.7);
    g.moveTo(x + s * 0.42, y + s * 0.58);
    g.lineTo(x + s * 0.3, y + s * 0.7);
    g.lineTo(x + s * 0.42, y + s * 0.82);
    g.stroke();
  },
  people(g, x, y, s) {
    for (const [cx, r, sh] of [
      [0.36, 0.13, 0.26],
      [0.68, 0.1, 0.2],
    ]) {
      g.beginPath();
      g.arc(x + s * cx, y + s * 0.32, s * r, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(x + s * cx, y + s * 0.86, s * sh, Math.PI, 0);
      g.fill();
    }
  },
  mail(g, x, y, s) {
    rr(g, x + s * 0.1, y + s * 0.22, s * 0.8, s * 0.56, s * 0.08);
    g.stroke();
    g.beginPath();
    g.moveTo(x + s * 0.14, y + s * 0.28);
    g.lineTo(x + s * 0.5, y + s * 0.54);
    g.lineTo(x + s * 0.86, y + s * 0.28);
    g.stroke();
  },
  spark(g, x, y, s) {
    const cx = x + s / 2,
      cy = y + s / 2,
      r = s * 0.46,
      k = 0.16;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 - Math.PI / 2;
      const b = a + Math.PI / 4;
      const a2 = a + Math.PI / 2;
      if (i === 0) g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.quadraticCurveTo(
        cx + Math.cos(b) * r * k,
        cy + Math.sin(b) * r * k,
        cx + Math.cos(a2) * r,
        cy + Math.sin(a2) * r,
      );
    }
    g.closePath();
    g.fill();
  },
  alert(g, x, y, s) {
    g.beginPath();
    g.moveTo(x + s * 0.5, y + s * 0.1);
    g.lineTo(x + s * 0.92, y + s * 0.86);
    g.lineTo(x + s * 0.08, y + s * 0.86);
    g.closePath();
    g.fill();
    g.save();
    g.fillStyle = PAL.surf2;
    rr(g, x + s * 0.46, y + s * 0.36, s * 0.08, s * 0.28, s * 0.04);
    g.fill();
    rr(g, x + s * 0.46, y + s * 0.7, s * 0.08, s * 0.08, s * 0.04);
    g.fill();
    g.restore();
  },
  cloudOff(g, x, y, s) {
    g.beginPath();
    g.moveTo(x + s * 0.28, y + s * 0.74);
    g.arc(x + s * 0.28, y + s * 0.6, s * 0.14, Math.PI / 2, Math.PI * 1.45);
    g.arc(x + s * 0.5, y + s * 0.44, s * 0.2, Math.PI * 1.1, Math.PI * 1.95);
    g.arc(x + s * 0.74, y + s * 0.6, s * 0.14, Math.PI * 1.6, Math.PI / 2);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(x + s * 0.14, y + s * 0.16);
    g.lineTo(x + s * 0.86, y + s * 0.9);
    g.stroke();
  },
  chat(g, x, y, s) {
    rr(g, x + s * 0.1, y + s * 0.16, s * 0.8, s * 0.54, s * 0.16);
    g.stroke();
    g.beginPath();
    g.moveTo(x + s * 0.3, y + s * 0.7);
    g.lineTo(x + s * 0.24, y + s * 0.88);
    g.lineTo(x + s * 0.46, y + s * 0.7);
    g.stroke();
  },
  check(g, x, y, s) {
    g.beginPath();
    g.moveTo(x + s * 0.22, y + s * 0.52);
    g.lineTo(x + s * 0.42, y + s * 0.72);
    g.lineTo(x + s * 0.8, y + s * 0.3);
    g.stroke();
  },
};

const TILE_GLYPH = {
  excel: "grid",
  powerbi: "bars",
  access: "db",
  word: "doc",
  powerpoint: "slides",
  sharepoint: "share",
  powerapps: "app",
  dataverse: "layers",
  code: "code",
  automate: "flow",
  teams: "people",
  outlook: "mail",
};

const glyph = (g, name, x, y, s, color, width = 1.4) => {
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  GLYPHS[name](g, x, y, s);
  g.restore();
};

// ── Card shells ───────────────────────────────────────────────────────────
// Raised dark surface, 1 px border, 1 px inner top highlight, title bar with
// only a small glyph and a title (no traffic lights or menu bars).
const windowFrame = (g, w, h, { title, status, tone, icon }) => {
  rr(g, 0.5, 0.5, w - 1, h - 1, 14);
  const body = g.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, "#1F2430");
  body.addColorStop(0.22, PAL.surf2);
  body.addColorStop(1, PAL.surf);
  g.fillStyle = body;
  g.fill();
  g.save();
  rr(g, 0.5, 0.5, w - 1, h - 1, 14);
  g.clip();
  g.fillStyle = "rgba(255,255,255,.04)";
  g.fillRect(0, 0, w, 34);
  g.fillStyle = "rgba(255,255,255,.08)";
  g.fillRect(0, 34, w, 1);
  g.restore();
  rr(g, 0.5, 0.5, w - 1, h - 1, 14);
  g.lineWidth = 1;
  g.strokeStyle = "rgba(255,255,255,.13)";
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,.1)";
  g.beginPath();
  g.moveTo(14, 1.5);
  g.lineTo(w - 14, 1.5);
  g.stroke();
  glyph(g, icon, 12, 9, 16, PAL.dim, 1.5);
  g.font = font(11, 600);
  g.fillStyle = "#C3C8D4";
  g.fillText(fit(g, title, w - 150), 35, 17.5);
  pill(g, w - 10, 17.5, status, tone, "right");
};

// Landscape field tablet: bezel, screen and a status bar
const tabletFrame = (g, w, h, offline) => {
  rr(g, 0.5, 0.5, w - 1, h - 1, 20);
  g.fillStyle = "#0D0F14";
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.16)";
  g.lineWidth = 1;
  g.stroke();
  rr(g, 9, 9, w - 18, h - 18, 13);
  const screen = g.createLinearGradient(0, 0, 0, h);
  screen.addColorStop(0, "#1D2230");
  screen.addColorStop(0.3, PAL.surf2);
  screen.addColorStop(1, PAL.surf);
  g.fillStyle = screen;
  g.fill();
  g.font = font(9, 650);
  g.fillStyle = PAL.text;
  g.fillText("9:41", 20, 21);
  g.fillStyle = offline ? PAL.mute : PAL.text;
  [3, 5, 7, 9].forEach((bh, i) => g.fillRect(w - 40 + i * 4, 25 - bh, 2.6, bh));
  if (offline) {
    g.strokeStyle = PAL.red;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(w - 42, 14);
    g.lineTo(w - 24, 27);
    g.stroke();
  }
};

// Spreadsheet grid helper: rows of strings, errors (starting "#") in red
const cells = (
  g,
  x,
  y,
  cols,
  rowH,
  rows,
  { total = false, accentTotal = false },
) => {
  const width = cols.reduce((a, b) => a + b, 0);
  const height = rowH * rows.length;
  g.fillStyle = "rgba(255,255,255,.04)";
  g.fillRect(x, y, width, rowH);
  g.fillRect(x, y, cols[0], height);
  g.strokeStyle = "rgba(255,255,255,.07)";
  g.lineWidth = 0.7;
  g.beginPath();
  for (let r = 0; r <= rows.length; r++) {
    g.moveTo(x, y + r * rowH);
    g.lineTo(x + width, y + r * rowH);
  }
  let cx = x;
  for (let c = 0; c <= cols.length; c++) {
    g.moveTo(cx, y);
    g.lineTo(cx, y + height);
    cx += cols[c] || 0;
  }
  g.stroke();
  rows.forEach((row, r) => {
    const ry = y + r * rowH;
    g.font = font(8, 500);
    g.fillStyle = PAL.mute;
    g.textAlign = "center";
    if (r > 0) g.fillText(String(r), x + cols[0] / 2, ry + rowH / 2 + 0.5);
    const isTotal = total && r === rows.length - 1;
    if (isTotal && accentTotal) {
      g.fillStyle = rgba(ACCENT, 0.13);
      g.fillRect(x + cols[0], ry, width - cols[0], rowH);
    }
    let rx = x + cols[0];
    row.forEach((value, c) => {
      const w = cols[c + 1];
      const error = typeof value === "string" && value.startsWith("#");
      if (error) {
        g.fillStyle = rgba(PAL.red, 0.2);
        g.fillRect(rx + 0.5, ry + 0.5, w - 1, rowH - 1);
      }
      const bold = r === 0 || isTotal || error;
      g.font = font(9.5, bold ? 700 : 500);
      g.fillStyle = error
        ? PAL.redText
        : bold
          ? PAL.text
          : c === 0
            ? PAL.dim
            : "#C3C8D4";
      g.textAlign = c === 0 || r === 0 ? "left" : "right";
      const tx = g.textAlign === "left" ? rx + 6 : rx + w - 6;
      g.fillText(fit(g, value, w - 9), tx, ry + rowH / 2 + 0.5);
      rx += w;
    });
  });
  g.textAlign = "left";
};

const formulaBar = (g, w, ref, formula, color) => {
  rr(g, 12, 43, 32, 17, 4);
  g.fillStyle = "rgba(255,255,255,.06)";
  g.fill();
  g.font = font(9, 650);
  g.fillStyle = PAL.dim;
  g.textAlign = "center";
  g.fillText(ref, 28, 52);
  g.textAlign = "left";
  g.font = `italic ${font(10, 600)}`;
  g.fillStyle = PAL.mute;
  g.fillText("fx", 52, 52);
  g.font = font(9.5, 500, true);
  g.fillStyle = color;
  g.fillText(fit(g, formula, w - 82), 70, 52);
};

const squiggle = (g, x, y, w) => {
  g.strokeStyle = PAL.red;
  g.lineWidth = 0.9;
  g.beginPath();
  for (let i = 0; i <= w; i += 2) g.lineTo(x + i, y + (i % 4 === 0 ? 0 : 1.8));
  g.stroke();
};

const bars = (g, x, y, widths, gap, h, color) => {
  g.fillStyle = color;
  widths.forEach(([dx, w], i) => {
    rr(g, x + dx, y + i * gap, w, h, h / 2);
    g.fill();
  });
};

// Side panel with a heading and rows (used by the document card)
const sidePanel = (g, x, y, w, h, heading) => {
  rr(g, x, y, w, h, 9);
  g.fillStyle = "rgba(255,255,255,.035)";
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.07)";
  g.lineWidth = 0.8;
  g.stroke();
  g.font = font(10.5, 700);
  g.fillStyle = PAL.text;
  g.fillText(heading, x + 11, y + 15);
};

// ── The four cards: broken, then fixed (all 340 × 230 design units) ───────
const CARD_ART = {
  sheet: {
    bad(g, w, h) {
      windowFrame(g, w, h, {
        title: "Q3_costing_FINAL_v7.xlsx",
        status: "3 errors",
        tone: "bad",
        icon: "grid",
      });
      formulaBar(g, w, "D2", "=VLOOKUP(B4,Sheet3!A:F,7,0)", PAL.redText);
      cells(
        g,
        12,
        70,
        [20, 66, 62, 60, 60, 48],
        22,
        [
          ["Job", "Labour", "Materials", "Margin", "Total"],
          ["J-1042", "4,280", "1,960", "#REF!", "6,240"],
          ["J-1043", "3,115", "#VALUE!", "18%", "#REF!"],
          ["J-1044", "#N/A", "2,410", "#DIV/0!", "#####"],
          ["J-1045", "4,4l0", "2,0O5", "22%", "6,415"],
          ["Total", "=SUM(B2", "", "", "#REF!"],
        ],
        {},
      );
      // Marching-ants selection on the broken lookup
      g.setLineDash([3, 2.5]);
      g.strokeStyle = PAL.red;
      g.lineWidth = 1.4;
      g.strokeRect(12 + 20 + 66 + 62 + 0.5, 70 + 22 + 0.5, 59, 21);
      g.setLineDash([]);
    },
    good(g, w, h) {
      windowFrame(g, w, h, {
        title: "Q3 costing.xlsx",
        status: "0 errors",
        tone: "good",
        icon: "grid",
      });
      formulaBar(
        g,
        w,
        "D2",
        "=XLOOKUP([@Job],Jobs[ID],Jobs[Margin])",
        PAL.text,
      );
      cells(
        g,
        12,
        70,
        [20, 46, 52, 46, 40],
        22,
        [
          ["Job", "Revenue", "Cost", "Margin"],
          ["J-1042", "6,240", "4,880", "22%"],
          ["J-1043", "5,410", "4,170", "23%"],
          ["J-1044", "8,312", "6,350", "24%"],
          ["J-1045", "6,890", "5,190", "25%"],
          ["Total", "26,852", "20,590", "23%"],
        ],
        { total: true, accentTotal: true },
      );
      // Live report panel
      const px = 224,
        py = 70,
        pw = w - px - 12,
        ph = 132;
      rr(g, px, py, pw, ph, 9);
      g.fillStyle = "rgba(255,255,255,.035)";
      g.fill();
      g.strokeStyle = "rgba(255,255,255,.08)";
      g.lineWidth = 0.8;
      g.stroke();
      g.font = font(10.5, 700);
      g.fillStyle = PAL.text;
      g.fillText("Margin by job", px + 10, py + 15);
      g.font = font(8.5, 600);
      g.fillStyle = ACCENT;
      g.fillText("● Live report", px + 10, py + 30);
      const values = [22, 23, 24, 25];
      const base = py + ph - 12;
      values.forEach((v, i) => {
        const bh = ((v - 15) / 10) * 66;
        const last = i === values.length - 1;
        rr(g, px + 14 + i * 21, base - bh, 14, bh, 2.5);
        g.fillStyle = last ? ACCENT : "rgba(255,255,255,.22)";
        g.fill();
      });
      g.fillStyle = "rgba(255,255,255,.14)";
      g.fillRect(px + 8, base + 0.5, pw - 16, 1);
    },
  },

  doc: {
    bad(g, w, h) {
      windowFrame(g, w, h, {
        title: "Proposal_new (2).docx",
        status: "No template",
        tone: "bad",
        icon: "doc",
      });
      // The page, slightly askew
      g.save();
      g.translate(92, 132);
      g.rotate(-0.02);
      g.translate(-92, -132);
      rr(g, 14, 44, 156, 176, 3);
      g.fillStyle = PAL.paper;
      g.fill();
      g.fillStyle = PAL.ink;
      g.font = "italic 700 19px Georgia, 'Times New Roman', serif";
      g.fillText("PROPOSAL!!", 24, 66);
      bars(
        g,
        24,
        82,
        [
          [0, 104],
          [12, 88],
          [2, 116],
          [20, 64],
        ],
        9,
        4,
        "rgba(43,47,58,.5)",
      );
      squiggle(g, 24, 87, 96);
      g.save();
      g.translate(128, 136);
      g.rotate(0.08);
      g.setLineDash([3, 2]);
      g.strokeStyle = "#7A7F8C";
      g.lineWidth = 1;
      g.strokeRect(-24, -16, 48, 32);
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(-6, -6);
      g.lineTo(6, 6);
      g.moveTo(6, -6);
      g.lineTo(-6, 6);
      g.stroke();
      g.restore();
      [
        ["•", 26, 132],
        ["–", 38, 148],
        ["»", 24, 164],
      ].forEach(([b, x, y], i) => {
        g.font = `${i % 2 ? 700 : 400} ${9 + i * 2}px Georgia, serif`;
        g.fillStyle = PAL.ink;
        g.fillText(b, x, y);
        rr(g, x + 10, y - 2, 52 + i * 8, 3.6, 1.8);
        g.fillStyle = "rgba(43,47,58,.48)";
        g.fill();
      });
      g.font = "700 12px Arial, sans-serif";
      g.fillStyle = "rgba(43,47,58,.85)";
      g.fillText("Pricing", 92, 186);
      bars(
        g,
        24,
        198,
        [
          [0, 120],
          [34, 90],
        ],
        8,
        3,
        "rgba(43,47,58,.42)",
      );
      g.restore();

      sidePanel(g, 182, 44, w - 194, 176, "Styles in use");
      [
        "Normal (modified)",
        "Heading 1 copy",
        "Body Text 2",
        "Title (old)",
      ].forEach((label, i) => {
        const y = 78 + i * 26;
        g.font = font(10, 500);
        g.fillStyle = "#C3C8D4";
        g.fillText(label, 194, y);
        g.fillStyle = PAL.red;
        g.beginPath();
        g.arc(w - 24, y, 3.2, 0, Math.PI * 2);
        g.fill();
      });
      pill(g, 192, 200, "9 fonts in one file", "bad");
    },
    good(g, w, h) {
      windowFrame(g, w, h, {
        title: "Proposal.docx",
        status: "Template applied",
        tone: "good",
        icon: "doc",
      });
      rr(g, 14, 44, 156, 176, 3);
      g.fillStyle = PAL.paperFixed;
      g.fill();
      g.save();
      rr(g, 14, 44, 156, 176, 3);
      g.clip();
      g.fillStyle = "#171A23";
      g.fillRect(14, 44, 156, 24);
      g.restore();
      rr(g, 22, 50, 12, 12, 3);
      g.fillStyle = ACCENT;
      g.fill();
      g.font = font(8, 700);
      g.fillStyle = "#FFFFFF";
      g.fillText("YOUR BRAND", 40, 56.5);
      g.font = font(16, 750);
      g.fillStyle = "#151822";
      g.fillText("Proposal", 22, 88);
      g.font = font(8.5, 500);
      g.fillStyle = "#5C6272";
      g.fillText("Workflow automation", 22, 102);
      g.font = font(9, 700);
      g.fillStyle = "#151822";
      g.fillText("1   Overview", 22, 122);
      bars(
        g,
        22,
        130,
        [
          [0, 136],
          [0, 136],
          [0, 92],
        ],
        7.5,
        3.2,
        "rgba(21,24,34,.3)",
      );
      g.font = font(9, 700);
      g.fillStyle = "#151822";
      g.fillText("2   Scope and pricing", 22, 166);
      g.strokeStyle = "#C9CDD6";
      g.lineWidth = 0.7;
      for (let r = 0; r < 3; r++) {
        g.beginPath();
        g.moveTo(22, 176 + r * 12);
        g.lineTo(162, 176 + r * 12);
        g.stroke();
        bars(
          g,
          26,
          180 + r * 12,
          [
            [0, 44],
            [64, 18],
            [100, 30],
          ].map((b) => b),
          0,
          3,
          "rgba(21,24,34,.3)",
        );
      }
      g.font = font(7, 500);
      g.fillStyle = "#8A90A0";
      g.textAlign = "right";
      g.fillText("Page 1 of 4", 162, 212);
      g.textAlign = "left";

      sidePanel(g, 182, 44, w - 194, 176, "Brand template");
      [ACCENT, "#171A23", "#8A90A0", "#EEF0F4"].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(200 + i * 26, 80, 9, 0, Math.PI * 2);
        g.fill();
      });
      ["Heading styles", "Body text", "Logo locked"].forEach((label, i) => {
        const y = 112 + i * 24;
        glyph(g, "check", 190, y - 7, 14, ACCENT, 1.8);
        g.font = font(10, 550);
        g.fillStyle = PAL.text;
        g.fillText(label, 210, y);
      });
      pill(g, 192, 200, "One click, every time", "good");
    },
  },

  system: {
    bad(g, w, h) {
      windowFrame(g, w, h, {
        title: "Orders system",
        status: "Crashed",
        tone: "bad",
        icon: "app",
      });
      g.fillStyle = "rgba(255,255,255,.025)";
      g.fillRect(1, 35, 70, h - 36);
      bars(
        g,
        14,
        54,
        [
          [0, 42],
          [0, 34],
          [0, 38],
          [0, 30],
        ],
        18,
        5,
        "rgba(255,255,255,.08)",
      );
      for (let r = 0; r < 6; r++) {
        g.fillStyle = "rgba(255,255,255,.04)";
        g.fillRect(82, 48 + r * 29, w - 94, 21);
      }
      g.fillStyle = "rgba(8,9,12,.58)";
      g.fillRect(1, 35, w - 2, h - 36);
      // Crash dialog
      g.save();
      g.shadowColor = "rgba(0,0,0,.6)";
      g.shadowBlur = 18;
      g.shadowOffsetY = 6;
      rr(g, 46, 60, 248, 130, 12);
      g.fillStyle = PAL.surf3;
      g.fill();
      g.restore();
      rr(g, 46, 60, 248, 130, 12);
      g.strokeStyle = "rgba(255,255,255,.15)";
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = PAL.red;
      g.beginPath();
      g.arc(76, 94, 15, 0, Math.PI * 2);
      g.fill();
      g.font = font(18, 800);
      g.fillStyle = "#FFFFFF";
      g.textAlign = "center";
      g.fillText("!", 76, 95);
      g.textAlign = "left";
      g.font = font(13.5, 700);
      g.fillStyle = PAL.text;
      g.fillText("Orders system has", 102, 86);
      g.fillText("stopped working", 102, 104);
      g.font = font(9.5, 500);
      g.fillStyle = PAL.dim;
      g.fillText("Unsaved orders may be lost", 102, 124);
      [
        ["Wait", 170],
        ["Close", 230],
      ].forEach(([label, x]) => {
        rr(g, x, 152, 52, 24, 6);
        g.fillStyle = "rgba(255,255,255,.08)";
        g.fill();
        g.font = font(10, 650);
        g.fillStyle = PAL.text;
        g.textAlign = "center";
        g.fillText(label, x + 26, 164.5);
        g.textAlign = "left";
      });
      g.strokeStyle = PAL.dim;
      g.lineWidth = 2.2;
      g.lineCap = "round";
      g.beginPath();
      g.arc(78, 164, 8, 0, Math.PI * 1.5);
      g.stroke();
    },
    good(g, w, h) {
      windowFrame(g, w, h, {
        title: "Orders app",
        status: "Online",
        tone: "good",
        icon: "app",
      });
      g.fillStyle = "rgba(255,255,255,.025)";
      g.fillRect(1, 35, 70, h - 36);
      ["Orders", "Customers", "Dispatch", "Reports"].forEach((label, i) => {
        const y = 56 + i * 22;
        if (i === 0) {
          rr(g, 6, y - 9, 60, 18, 5);
          g.fillStyle = "rgba(255,255,255,.08)";
          g.fill();
        }
        g.font = font(9.5, i === 0 ? 650 : 500);
        g.fillStyle = i === 0 ? PAL.text : PAL.dim;
        g.fillText(label, 13, y + 0.5);
      });
      [
        ["Open orders", "128"],
        ["Due today", "14"],
        ["On time", "96%"],
      ].forEach(([label, value], i) => {
        const x = 82 + i * 82;
        rr(g, x, 44, 76, 50, 8);
        g.fillStyle = "rgba(255,255,255,.04)";
        g.fill();
        g.font = font(8.5, 550);
        g.fillStyle = PAL.dim;
        g.fillText(label, x + 9, 57);
        g.font = font(19, 750);
        g.fillStyle = PAL.text;
        g.fillText(value, x + 9, 78);
      });
      [
        ["Harbour Fitouts", "Approved", true],
        ["Ridgeway Clinic", "Packing", false],
        ["Coastline Cafe", "Approved", true],
        ["Summit Builders", "Dispatched", false],
      ].forEach(([name, status, done], r) => {
        const y = 104 + r * 30;
        g.fillStyle = "rgba(255,255,255,.07)";
        g.fillRect(82, y + 27, w - 94, 0.8);
        g.font = font(10.5, 650);
        g.fillStyle = PAL.text;
        g.fillText(name, 84, y + 14);
        pill(g, w - 12, y + 14, status, done ? "good" : "idle", "right");
      });
    },
  },

  device: {
    bad(g, w, h) {
      tabletFrame(g, w, h, true);
      g.font = font(9, 550);
      g.fillStyle = PAL.dim;
      g.fillText("Job sheet", 22, 42);
      g.font = font(13.5, 700);
      g.fillStyle = PAL.text;
      g.fillText("#2481 · Site visit", 22, 59);
      rr(g, 20, 70, 156, 34, 8);
      g.fillStyle = rgba(PAL.red, 0.2);
      g.fill();
      glyph(g, "cloudOff", 27, 77, 20, PAL.redText, 1.6);
      g.font = font(11, 700);
      g.fillStyle = PAL.redText;
      g.fillText("Offline", 54, 82);
      g.font = font(9, 550);
      g.fillText("Synced 14 days ago", 54, 95);
      ["Site address", "Parts list (old)", "Safety form v2"].forEach(
        (label, i) => {
          const y = 114 + i * 32;
          rr(g, 20, y, 156, 26, 7);
          g.fillStyle = "rgba(255,255,255,.04)";
          g.fill();
          g.font = font(10, 500);
          g.fillStyle = "rgba(138,144,160,.65)";
          g.fillText(label, 30, y + 13.5);
          g.font = font(10, 700);
          g.fillStyle = PAL.mute;
          g.textAlign = "right";
          g.fillText("?", 166, y + 13.5);
          g.textAlign = "left";
        },
      );
      // Map that won't load
      rr(g, 188, 34, w - 208, h - 54, 9);
      g.fillStyle = "rgba(255,255,255,.035)";
      g.fill();
      glyph(g, "cloudOff", 230, 90, 48, "rgba(138,144,160,.4)", 2.4);
      g.font = font(9.5, 550);
      g.fillStyle = PAL.mute;
      g.textAlign = "center";
      g.fillText("Map unavailable", 188 + (w - 208) / 2, 162);
      g.textAlign = "left";
    },
    good(g, w, h) {
      tabletFrame(g, w, h, false);
      g.font = font(9, 550);
      g.fillStyle = PAL.dim;
      g.fillText("Job sheet", 22, 42);
      g.font = font(13.5, 700);
      g.fillStyle = PAL.text;
      g.fillText("#2481 · Site visit", 22, 59);
      rr(g, 20, 70, 156, 34, 8);
      g.fillStyle = rgba(ACCENT, 0.16);
      g.fill();
      glyph(g, "check", 27, 77, 20, ACCENT, 2.2);
      g.font = font(11, 700);
      g.fillStyle = ACCENT;
      g.fillText("Synced just now", 54, 82);
      g.font = font(9, 550);
      g.fillStyle = PAL.dim;
      g.fillText("Live job data", 54, 95);
      ["Address confirmed", "Parts reserved", "Safety check done"].forEach(
        (label, i) => {
          const y = 114 + i * 32;
          g.fillStyle = rgba(ACCENT, 0.18);
          g.beginPath();
          g.arc(31, y + 13, 8, 0, Math.PI * 2);
          g.fill();
          glyph(g, "check", 24, y + 6, 14, ACCENT, 1.8);
          g.font = font(10.5, 600);
          g.fillStyle = PAL.text;
          g.fillText(label, 46, y + 13.5);
        },
      );
      // Live map with the route to site
      const mx = 188,
        my = 34,
        mw = w - 208,
        mh = h - 84;
      rr(g, mx, my, mw, mh, 9);
      g.fillStyle = "#151A24";
      g.fill();
      g.save();
      rr(g, mx, my, mw, mh, 9);
      g.clip();
      g.strokeStyle = "rgba(255,255,255,.08)";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(mx - 5, my + 40);
      g.lineTo(mx + mw + 5, my + 70);
      g.moveTo(mx + 50, my - 5);
      g.lineTo(mx + 70, my + mh + 5);
      g.moveTo(mx - 5, my + 110);
      g.lineTo(mx + mw + 5, my + 96);
      g.stroke();
      g.strokeStyle = ACCENT;
      g.lineWidth = 2.6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(mx + 16, my + mh - 14);
      g.quadraticCurveTo(mx + 60, my + 90, mx + 64, my + 58);
      g.quadraticCurveTo(mx + 70, my + 30, mx + mw - 26, my + 34);
      g.stroke();
      g.restore();
      g.fillStyle = ACCENT;
      g.beginPath();
      g.arc(mx + mw - 26, my + 34, 6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = PAL.bg0;
      g.beginPath();
      g.arc(mx + mw - 26, my + 34, 2.2, 0, Math.PI * 2);
      g.fill();
      rr(g, mx, h - 44, mw, 26, 8);
      g.fillStyle = ACCENT;
      g.fill();
      g.font = font(10.5, 750);
      g.fillStyle = PAL.bg0;
      g.textAlign = "center";
      g.fillText("Submit job", mx + mw / 2, h - 30.5);
      g.textAlign = "left";
    },
  },
};

// ── Small textures ────────────────────────────────────────────────────────
// Platform tile: a large icon tile with the product name inside it, under
// the icon (two lines for long names). 120 × 120 design units.
export const TILE_ART = { size: 120 };

const tileCanvas = (id, px, logo) => {
  const { size } = TILE_ART;
  const { canvas, g } = sheet(size, size, px);
  rr(g, 1, 1, size - 2, size - 2, 26);
  const fill = g.createLinearGradient(0, 0, 0, size);
  fill.addColorStop(0, "#30374A");
  fill.addColorStop(1, "#1A1E28");
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.2)";
  g.lineWidth = 1.4;
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,.18)";
  g.beginPath();
  g.moveTo(26, 2.5);
  g.lineTo(size - 26, 2.5);
  g.stroke();

  const icon = 48;
  const ix = (size - icon) / 2;
  if (logo) g.drawImage(logo, ix - 3, 14, icon + 6, icon + 6);
  else glyph(g, TILE_GLYPH[id], ix, 17, icon, PAL.text, 3.2);

  // Name: one line if it fits at 15, otherwise two lines at 14
  const name = PLATFORMS[id];
  g.fillStyle = PAL.text;
  g.textAlign = "center";
  g.font = font(15, 700);
  if (g.measureText(name).width <= size - 14) g.fillText(name, size / 2, 92);
  else {
    const words = name.split(" ");
    const cut = Math.ceil(words.length / 2);
    g.font = font(14, 700);
    g.fillText(fit(g, words.slice(0, cut).join(" "), size - 12), size / 2, 85);
    g.fillText(fit(g, words.slice(cut).join(" "), size - 12), size / 2, 102);
  }
  g.textAlign = "left";
  return canvas;
};

const toastCanvas = (text, tone, px) => {
  const probe = sheet(1, 1, 1).g;
  probe.font = font(12.5, 650);
  const w = Math.ceil(probe.measureText(text).width) + 42;
  const { canvas, g } = sheet(w, 30, px);
  const t = tones()[tone];
  rr(g, 0.5, 0.5, w - 1, 29, 14.5);
  g.fillStyle = PAL.surf3;
  g.fill();
  g.fillStyle = t.bg;
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.14)";
  g.lineWidth = 1;
  g.stroke();
  g.save();
  g.shadowColor = t.dot;
  g.shadowBlur = 6;
  g.fillStyle = t.dot;
  g.beginPath();
  g.arc(15, 15, 3.8, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.font = font(12.5, 650);
  g.fillStyle = tone === "bad" ? "#FFE3E4" : PAL.text;
  g.fillText(text, 27, 15.5);
  return { canvas, aspect: w / 30 };
};

const badgeCanvas = (tone, px) => {
  const { canvas, g } = sheet(26, 26, px);
  g.fillStyle = tone === "bad" ? PAL.red : ACCENT;
  g.beginPath();
  g.arc(13, 13, 12, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.35)";
  g.lineWidth = 1;
  g.stroke();
  if (tone === "bad") {
    g.font = font(15, 800);
    g.fillStyle = "#FFFFFF";
    g.textAlign = "center";
    g.fillText("!", 13, 14);
  } else glyph(g, "check", 5, 5, 16, PAL.bg0, 2.4);
  return canvas;
};

// AI agent chip: compact, two lines, sized to read at a glance
export const CHIP_ART = { w: 190, h: 52 };

const chipCanvas = (text, px) => {
  const { w, h } = CHIP_ART;
  const { canvas, g } = sheet(w, h, px);
  rr(g, 0.5, 0.5, w - 1, h - 1, 16);
  const fill = g.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, PAL.surf3);
  fill.addColorStop(1, PAL.surf2);
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.16)";
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = rgba(ACCENT, 0.2);
  g.beginPath();
  g.arc(26, h / 2, 16, 0, Math.PI * 2);
  g.fill();
  glyph(g, "spark", 16, h / 2 - 10, 20, ACCENT);
  g.font = font(9.5, 800);
  if ("letterSpacing" in g) g.letterSpacing = "1.2px";
  g.fillStyle = ACCENT;
  g.fillText("AI AGENT", 50, 17);
  if ("letterSpacing" in g) g.letterSpacing = "0px";
  let size = 14.5;
  g.font = font(size, 700);
  while (size > 11 && g.measureText(text).width > w - 60)
    g.font = font((size -= 0.5), 700);
  g.fillStyle = PAL.text;
  g.fillText(fit(g, text, w - 58), 50, 35);
  return canvas;
};

const envelopeCanvas = (px) => {
  const { canvas, g } = sheet(34, 34, px);
  rr(g, 1, 1, 32, 32, 9);
  g.fillStyle = PAL.surf3;
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.18)";
  g.lineWidth = 1;
  g.stroke();
  glyph(g, "mail", 7, 7, 20, PAL.text, 1.6);
  g.fillStyle = ACCENT;
  g.beginPath();
  g.arc(27, 7, 3.5, 0, Math.PI * 2);
  g.fill();
  return canvas;
};

// Atlas of 16 chips that pile up in act 1 (4 × 4 cells of 112 × 40)
export const CHAOS_CELL = { w: 112, h: 40, cols: 4, rows: 4 };
const CHAOS_ITEMS = [
  ["mail", "RE: FW: urgent!!", true],
  ["grid", "budget (3).xlsx", false],
  ["doc", "final_v2 (1).docx", false],
  ["alert", "Not responding", true],
  ["mail", "99+ unread", true],
  ["grid", "Timesheets_old", false],
  ["cloudOff", "Sync failed", true],
  ["alert", "Macro error 1004", true],
  ["doc", "Letterhead_2019", false],
  ["chat", "Who has latest?", false],
  ["db", "orders_old.mdb", false],
  ["alert", "#N/A", true],
  ["chat", "Ask Dave", false],
  ["cloudOff", "Version conflict", true],
  ["doc", "Copy of proposal", false],
  ["alert", "Duplicate entry", true],
];

const chaosAtlas = (px) => {
  const { w, h, cols, rows } = CHAOS_CELL;
  const { canvas, g } = sheet(w * cols, h * rows, px);
  CHAOS_ITEMS.forEach(([icon, text, bad], i) => {
    const x = (i % cols) * w;
    const y = Math.floor(i / cols) * h;
    rr(g, x + 2, y + 2, w - 4, h - 4, 9);
    const fill = g.createLinearGradient(0, y, 0, y + h);
    fill.addColorStop(0, PAL.surf3);
    fill.addColorStop(1, PAL.surf2);
    g.fillStyle = fill;
    g.fill();
    if (bad) {
      g.fillStyle = rgba(PAL.red, 0.12);
      g.fill();
    }
    g.strokeStyle = "rgba(255,255,255,.12)";
    g.lineWidth = 1;
    g.stroke();
    glyph(g, icon, x + 10, y + 12, 16, bad ? PAL.red : PAL.dim, 1.4);
    g.font = font(9.5, 650);
    g.fillStyle = bad ? "#FFD3D4" : PAL.text;
    g.fillText(fit(g, text, w - 42), x + 33, y + h / 2 + 0.5);
  });
  return canvas;
};

// Loads the optional product icons; resolves with null for any that fail
const loadLogo = (id) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `/logos/${id}.svg`;
  });

// Builds every canvas the scene needs. px is texture pixels per design unit.
export const paintTextures = async ({
  accent,
  uiFont,
  monoFont,
  px,
  useLogos,
}) => {
  ACCENT = accent;
  F = { ui: uiFont, mono: monoFont };

  const cards = {};
  for (const card of CARDS) {
    const w = card.w * 100;
    const h = card.h * 100;
    const bad = sheet(w, h, px);
    const good = sheet(w, h, px);
    CARD_ART[card.id].bad(bad.g, w, h);
    CARD_ART[card.id].good(good.g, w, h);
    cards[card.id] = {
      bad: bad.canvas,
      good: good.canvas,
      toastBad: toastCanvas(card.bad, "bad", px * 0.9),
      toastGood: toastCanvas(card.good, "good", px * 0.9),
    };
  }

  const tiles = {};
  for (const card of CARDS)
    for (const id of card.tiles) {
      const logo = useLogos ? await loadLogo(id) : null;
      tiles[id] = tileCanvas(id, px * 1.25, logo);
    }

  return {
    cards,
    tiles,
    badgeBad: badgeCanvas("bad", px * 0.9),
    badgeGood: badgeCanvas("good", px * 0.9),
    chips: [AGENT_IDLE, ...ENQUIRIES.map((e) => e.text)].map((text) =>
      chipCanvas(text, px * 1.1),
    ),
    envelope: envelopeCanvas(px * 0.8),
    chaos: chaosAtlas(px * 0.75),
  };
};
