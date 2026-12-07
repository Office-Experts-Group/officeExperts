// utils/wordScene/wordTextures.js
// Canvas 2D drawing of every surface in the Word hero: the four document pages
// (frame, broken content, fixed content), the twelve service tiles, the master
// template chip, the new-document chips and the error chip atlas.
// Everything is original UI drawn in code (no screenshots). Sizes are in design
// px: 100 design px = 1 world unit, so a 15 px label on a page reads at roughly
// 15 px on screen in a close-up. Nothing here goes below 13 design px.

// three.js texture classes and the settings that keep colours exact
import {
  CanvasTexture,
  Color,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
} from "three";
// Story data: tile names and error chip labels
import { CHAOS_LABELS, SIZES } from "./wordTimeline";

export const DPU = 100; // design px per world unit

// ── Fonts ────────────────────────────────────────────────────────────────────
// The scene passes in the site font (read from the hero's computed style) with a
// sans-serif chain after it, so canvas text never falls back to a serif.
let FONT = 'system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const setFontStack = (stack) => {
  FONT = stack;
};
const font = (weight, size) => `${weight} ${size}px ${FONT}`;
// Deliberately "wrong" font, only used on the broken pages
const serif = (size) =>
  `italic 400 ${size}px Georgia, "Times New Roman", serif`;

// ── Palette ──────────────────────────────────────────────────────────────────
// Built from the CSS custom properties on the hero (tokens from globals.scss).
export const makePalette = ({ bg, surface, mid, accent, error }) => {
  const rgb = (css) => {
    const c = new Color(css);
    return [c.r, c.g, c.b].map((v) => Math.round(v * 255));
  };
  const rgba = (css, a) => `rgba(${rgb(css).join(",")},${a})`;
  // Surface lifted 5% towards white, for the top of each card's gradient
  const lift = (css, amount) =>
    `rgb(${rgb(css)
      .map((v) => Math.round(v + (255 - v) * amount))
      .join(",")})`;
  return {
    bg,
    surface,
    mid,
    accent,
    error,
    rgba,
    surfaceLift: lift(surface, 0.05),
    midLift: lift(mid, 0.07),
    accentTint: rgba(accent, 0.16),
    white: "#ffffff",
    white80: "rgba(255,255,255,0.8)",
    white65: "rgba(255,255,255,0.65)",
    white55: "rgba(255,255,255,0.55)",
    line: "rgba(255,255,255,0.22)",
    lineFaint: "rgba(255,255,255,0.13)",
  };
};

// ── Canvas helpers ───────────────────────────────────────────────────────────
// A canvas sized in design px, drawn at `scale` device px per design px
const makeCanvas = (w, h, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx };
};

// Upload settings: display-space colour, premultiplied alpha (clean edges when
// the shaders mix two textures) and mipmaps for the small wide shot
export const toTexture = (canvas, anisotropy = 4) => {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = NoColorSpace;
  texture.premultiplyAlpha = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = anisotropy;
  return texture;
};

// Rounded rectangle as an SVG path string (used with Path2D)
const rrPath = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}` +
  `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
  `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

const fillRR = (ctx, x, y, w, h, r, style) => {
  ctx.fillStyle = style;
  ctx.fill(new Path2D(rrPath(x, y, w, h, r)));
};

const text = (ctx, value, x, y, fontCss, style, align = "left") => {
  ctx.font = fontCss;
  ctx.fillStyle = style;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  return ctx.measureText(value).width;
};

const measure = (ctx, value, fontCss) => {
  ctx.font = fontCss;
  return ctx.measureText(value).width;
};

// Paragraph bars: rows of [x, y, width]
const bars = (ctx, rows, style, height = 7) => {
  rows.forEach(([x, y, w]) => fillRR(ctx, x, y, w, height, height / 2, style));
};

// Red spelling squiggle under a word
const squiggle = (ctx, x, y, w, style) => {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i * 4 < w; i++)
    ctx.lineTo(x + i * 4 + 2, y + (i % 2 ? -2 : 2));
  ctx.strokeStyle = style;
  ctx.lineWidth = 1.4;
  ctx.stroke();
};

// Status chip: red for a problem, tinted with a tick once fixed.
// align "right" anchors the chip's right edge at x.
const chip = (ctx, x, y, label, kind, P, align = "left") => {
  const f = font(700, 13);
  const iconW = kind === "ok" ? 20 : 0;
  const w = measure(ctx, label, f) + 24 + iconW;
  const left = align === "right" ? x - w : x;
  fillRR(ctx, left, y, w, 28, 14, kind === "ok" ? P.accentTint : P.error);
  if (kind === "ok") tick(ctx, left + 18, y + 14, 7, P);
  text(ctx, label, left + 12 + iconW, y + 18.5, f, P.white);
  return w;
};

// Accent circle with a dark tick
const tick = (ctx, cx, cy, r, P) => {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = P.accent;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.45, cy);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.38);
  ctx.lineTo(cx + r * 0.5, cy - r * 0.35);
  ctx.strokeStyle = P.bg;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
};

// Brand mark: accent rounded square with a dark diamond (fictional brand)
const brandMark = (ctx, x, y, size, P) => {
  fillRR(ctx, x, y, size, size, size * 0.27, P.accent);
  const c = size / 2;
  ctx.beginPath();
  ctx.moveTo(x + c, y + c - size * 0.24);
  ctx.lineTo(x + c + size * 0.24, y + c);
  ctx.lineTo(x + c, y + c + size * 0.24);
  ctx.lineTo(x + c - size * 0.24, y + c);
  ctx.closePath();
  ctx.fillStyle = P.bg;
  ctx.fill();
};

// ── Glyphs ───────────────────────────────────────────────────────────────────
// Original line icons on a 24-unit grid. `fill` paths are tinted, `stroke`
// paths are outlined in the accent colour.
// Circle as a path string (centre x, y, radius r)
const circle = (x, y, r) =>
  `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}Z`;

const GLYPHS = {
  // File name row on every page
  word: {
    stroke: ["M6 3H14L19 8V21H6Z", "M14 3V8H19", "M9 12H16M9 15H16M9 18H13"],
  },
  // Corporate identity: brand kit (mark, swatch and colour bar)
  identity: {
    fill: [rrPath(3, 3, 9, 9, 2.4)],
    stroke: [
      circle(17, 7.5, 4),
      rrPath(3, 15.5, 18, 5.5, 2),
      "M9 15.5V21M15 15.5V21",
    ],
  },
  // Brand templates: a page with the brand mark in its header
  brand: {
    fill: [rrPath(7.5, 6, 4, 4, 1)],
    stroke: [rrPath(5, 3, 14, 18, 2), "M13.5 8H16.5M7.5 13.5H16.5M7.5 16.5H14"],
  },
  // Document rebranding: refresh arrows around a page
  rebrand: {
    stroke: [
      "M19.5 9.5A8 8 0 0 0 5.2 7.4M4.5 14.5A8 8 0 0 0 18.8 16.6",
      "M5 3.5V7.6H9.1M19 20.5V16.4H14.9",
      rrPath(9.5, 9, 5, 6, 1),
    ],
  },
  // Template creation: page laid out in blocks
  templates: {
    stroke: [rrPath(4, 3, 16, 18, 2), "M14 12.5H17.5M14 15.5H17.5M14 18.5H16"],
    fill: [rrPath(6.5, 5.5, 11, 3, 1), rrPath(6.5, 11, 5, 7.5, 1)],
  },
  // Corporate global template: globe
  global: {
    stroke: [
      circle(12, 12, 8.5),
      "M12 3.5C8.6 7.5 8.6 16.5 12 20.5M12 3.5C15.4 7.5 15.4 16.5 12 20.5",
      "M3.8 9.5H20.2M3.8 14.5H20.2",
    ],
  },
  // Accessible documents: universal access figure
  accessible: {
    stroke: [
      circle(12, 12, 9),
      circle(12, 7.4, 1.4),
      "M7.5 10.2L12 11.2L16.5 10.2",
      "M12 11.2V14.5L9.6 18.3M12 14.5L14.4 18.3",
    ],
  },
  // Fill-in forms: field with a text cursor
  fillin: {
    stroke: [
      rrPath(3, 7, 18, 10, 2),
      "M9 9.5V14.5M7.8 9.5H10.2M7.8 14.5H10.2",
      "M12.5 12H17",
    ],
  },
  // Popup forms: dialog window with fields and a button
  popup: {
    fill: [rrPath(13, 15, 5.5, 3, 1)],
    stroke: [
      rrPath(3, 4, 18, 16, 2),
      "M3 8H21",
      "M6.5 11.5H17.5",
      "M6.5 15H10.5",
    ],
  },
  // Mail merge: one letter becoming many
  merge: {
    stroke: [
      rrPath(6, 3, 15, 11, 1.8),
      "M6.6 4L13.5 9.2L20.4 4",
      "M3 7.5V18.5A2 2 0 0 0 5 20.5H17",
    ],
  },
  // Quick Parts: stacked building blocks
  quickparts: {
    fill: [rrPath(3, 3, 18, 6, 1.5)],
    stroke: [rrPath(3, 11, 18, 4.5, 1.5), rrPath(3, 17.5, 11, 4, 1.5)],
  },
  // Custom ribbons: ribbon bar and a pointer
  ribbon: {
    stroke: [
      rrPath(3, 3.5, 18, 7, 1.5),
      "M14 12.5L14 21L16.2 19L18 22.4L19.6 21.6L17.8 18.4L20.6 18Z",
    ],
    fill: [rrPath(5.5, 5.5, 3, 3, 0.6), rrPath(10.5, 5.5, 3, 3, 0.6)],
  },
  // Remove repetition: lightning bolt
  repetition: { stroke: ["M13.5 2.5L5.5 13.5H11.5L10.5 21.5L18.5 10.5H12.5Z"] },
};

const glyph = (ctx, id, x, y, size, P, color = P.accent) => {
  const g = GLYPHS[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  (g.fill || []).forEach((d) => {
    ctx.globalAlpha = 0.55;
    ctx.fill(new Path2D(d));
  });
  ctx.globalAlpha = 1;
  (g.stroke || []).forEach((d) => ctx.stroke(new Path2D(d)));
  ctx.restore();
};

// ── Pages ────────────────────────────────────────────────────────────────────
const PAGE_W = SIZES.page.w * DPU; // 300
const PAGE_H = SIZES.page.h * DPU; // 390
export const HEADER_CUT = 1 - 52 / PAGE_H; // uv.y above this is the file name row

// Card body: raised dark surface, 1 px light border, 1 px top highlight.
// The file name lives in the content layers because it changes when fixed.
export const drawFrame = (scale, P) => {
  const { canvas, ctx } = makeCanvas(PAGE_W, PAGE_H, scale);
  const g = ctx.createLinearGradient(0, 0, 0, PAGE_H);
  g.addColorStop(0, P.surfaceLift);
  g.addColorStop(1, P.surface);
  const body = new Path2D(rrPath(1, 1, PAGE_W - 2, PAGE_H - 2, 18));
  ctx.fillStyle = g;
  ctx.fill(body);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  ctx.stroke(body);
  ctx.fillStyle = "rgba(255,255,255,0.24)";
  ctx.fillRect(20, 1.5, PAGE_W - 40, 1);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(1, 51, PAGE_W - 2, 1);
  return canvas;
};

// File name row
const header = (ctx, name, fixed, P) => {
  glyph(ctx, "word", 16, 14, 24, P, fixed ? P.accent : P.white55);
  text(ctx, name, 46, 32, font(600, 14), fixed ? P.white : P.white65);
};

// The art for each page: `broken` while things are wrong, `fixed` after the
// style snap. Rows are laid out so they slide neatly in the snap bands.
const PAGES = {
  // Brand identity: the copied quote
  brand: {
    broken(ctx, P) {
      header(ctx, "Quote_v3_FINAL(2).docx", false, P);
      fillRR(ctx, 22, 70, 26, 26, 3, "rgba(255,255,255,0.16)");
      text(ctx, "your brand", 56, 89, serif(16), P.white55);
      chip(ctx, PAGE_W - 22, 69, "Old logo", "error", P, "right");
      text(ctx, "Quotation", 38, 146, serif(31), P.white80);
      text(ctx, "For:", 22, 182, font(400, 15), P.white55);
      const x = 22 + measure(ctx, "For: ", font(400, 15));
      text(ctx, "Harbor Logistcs", x, 182, font(600, 15), P.white80);
      const w1 = measure(ctx, "Harbor ", font(600, 15));
      squiggle(
        ctx,
        x + w1,
        187,
        measure(ctx, "Logistcs", font(600, 15)),
        P.error,
      );
      bars(
        ctx,
        [
          [22, 204, 236],
          [36, 220, 196],
          [22, 236, 250],
          [48, 252, 168],
        ],
        P.line,
      );
      bars(
        ctx,
        [
          [22, 276, 226],
          [22, 294, 240],
          [22, 312, 150],
        ],
        P.lineFaint,
        10,
      );
      chip(ctx, 22, 340, "Wrong font", "error", P);
    },
    fixed(ctx, P) {
      header(ctx, "Quote template.dotx", true, P);
      brandMark(ctx, 22, 70, 26, P);
      ctx.letterSpacing = "2px";
      text(ctx, "YOUR BRAND", 58, 88, font(700, 14), P.white);
      ctx.letterSpacing = "0px";
      ctx.fillStyle = P.accent;
      ctx.fillRect(22, 108, PAGE_W - 44, 2);
      text(ctx, "Quotation", 22, 146, font(700, 31), P.white);
      text(ctx, "For:", 22, 182, font(400, 15), P.white55);
      const x = 22 + measure(ctx, "For: ", font(400, 15));
      text(ctx, "Harbour Logistics", x, 182, font(600, 15), P.white);
      bars(
        ctx,
        [
          [22, 204, 256],
          [22, 220, 236],
          [22, 236, 250],
          [22, 252, 196],
        ],
        P.line,
      );
      bars(
        ctx,
        [
          [22, 280, 256],
          [22, 296, 232],
          [22, 312, 176],
        ],
        P.line,
      );
      chip(ctx, 22, 340, "On brand", "ok", P);
    },
  },

  // Master template: a proposal with broken numbering
  templates: {
    broken(ctx, P) {
      header(ctx, "Proposal - Copy (3).docx", false, P);
      const rows = [
        { n: "1.", t: "Scope", x: 22, y: 90, f: font(700, 18), bad: false },
        { n: "1.", t: "Timeline", x: 36, y: 154, f: serif(18), bad: true },
        { n: "3.", t: "Pricing", x: 22, y: 216, f: font(700, 21), bad: true },
        { n: "2.", t: "Terms", x: 48, y: 280, f: font(600, 16), bad: true },
      ];
      rows.forEach((r, i) => {
        const w = text(ctx, r.n, r.x, r.y, r.f, r.bad ? P.error : P.white80);
        text(ctx, r.t, r.x + w + 8, r.y, r.f, P.white80);
        bars(
          ctx,
          [
            [r.x + (i % 2) * 10, r.y + 14, 220 - i * 14],
            [r.x, r.y + 30, 180 + (i % 3) * 22],
          ],
          P.line,
        );
      });
      chip(ctx, PAGE_W - 22, 340, "Numbering restarted", "error", P, "right");
    },
    fixed(ctx, P) {
      header(ctx, "Proposal template.dotx", true, P);
      ["Scope", "Timeline", "Pricing", "Terms"].forEach((t, i) => {
        const y = 90 + i * 62;
        const w = text(ctx, `${i + 1}.`, 22, y, font(700, 18), P.accent);
        text(ctx, t, 22 + w + 8, y, font(700, 18), P.white);
        bars(
          ctx,
          [
            [22, y + 14, 256],
            [22, y + 30, 210],
          ],
          P.line,
        );
      });
      chip(ctx, 22, 340, "Styles and numbering", "ok", P);
    },
  },

  // Fill-in form: the same client typed three ways
  forms: {
    broken(ctx, P) {
      header(ctx, "Client letter (Sam's copy).docx", false, P);
      const rows = [
        ["Client", "Harbor Logistcs"],
        ["Contact", "J Smith"],
        ["Date", "3/4"],
      ];
      rows.forEach(([label, value], i) => {
        const y = 88 + i * 28;
        text(ctx, label, 22, y, font(400, 14), P.white55);
        text(ctx, value, 96 + (i === 1 ? 14 : 0), y, font(600, 15), P.white80);
      });
      squiggle(
        ctx,
        96 + measure(ctx, "Harbor ", font(600, 15)),
        93,
        measure(ctx, "Logistcs", font(600, 15)),
        P.error,
      );
      text(ctx, "Dear Harbour Logistic,", 30, 190, serif(16), P.white80);
      bars(
        ctx,
        [
          [22, 206, 240],
          [34, 222, 210],
          [22, 238, 228],
        ],
        P.line,
      );
      text(ctx, "Harbor Logistics P/L", 22, 296, font(400, 15), P.white65);
      chip(ctx, 22, 340, "Typed three different ways", "error", P);
    },
    fixed(ctx, P) {
      header(ctx, "Client letter.dotx", true, P);
      const field = (value, x, y, f) => {
        const w = measure(ctx, value, f);
        fillRR(ctx, x - 5, y - 16, w + 10, 22, 5, P.accentTint);
        text(ctx, value, x, y, f, P.white);
      };
      [
        ["Client", "Harbour Logistics"],
        ["Contact", "Jordan Smith"],
        ["Date", "3 April 2026"],
      ].forEach(([label, value], i) => {
        const y = 88 + i * 28;
        text(ctx, label, 22, y, font(400, 14), P.white55);
        field(value, 96, y, font(600, 15));
      });
      text(ctx, "Dear", 22, 190, font(400, 16), P.white80);
      field(
        "Jordan,",
        22 + measure(ctx, "Dear ", font(400, 16)) + 4,
        190,
        font(600, 16),
      );
      bars(
        ctx,
        [
          [22, 206, 256],
          [22, 222, 238],
          [22, 238, 200],
        ],
        P.line,
      );
      field("Harbour Logistics Pty Ltd", 27, 296, font(600, 15));
      chip(ctx, 22, 340, "Typed once, filled everywhere", "ok", P);
    },
  },

  // Quick Parts: terms copied from an old quote
  parts: {
    broken(ctx, P) {
      header(ctx, "Terms_OLD_2019.docx", false, P);
      text(ctx, "Terms (copied from 2019 quote)", 22, 90, serif(16), P.white80);
      bars(
        ctx,
        [
          [22, 106, 230],
          [30, 122, 250],
          [22, 138, 190],
        ],
        P.lineFaint,
        9,
      );
      ctx.fillStyle = P.error;
      ctx.fillRect(18, 126, 250, 1.6);
      text(ctx, "Payment within 14 days", 22, 184, font(400, 15), P.white65);
      text(ctx, "Payment within 30 days", 34, 208, font(400, 15), P.white65);
      text(ctx, "Signature: ____________ ?", 22, 266, serif(16), P.white55);
      chip(ctx, PAGE_W - 22, 340, "Outdated clause", "error", P, "right");
    },
    fixed(ctx, P) {
      header(ctx, "Approved terms.dotx", true, P);
      text(ctx, "Payment terms", 22, 90, font(700, 18), P.white);
      bars(
        ctx,
        [
          [22, 106, 256],
          [22, 122, 240],
          [22, 138, 200],
        ],
        P.line,
      );
      text(
        ctx,
        "Payment within 30 days of invoice.",
        22,
        190,
        font(400, 15),
        P.white80,
      );
      text(ctx, "Accepted by", 22, 250, font(400, 14), P.white55);
      text(ctx, "Date", 170, 250, font(400, 14), P.white55);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(22, 284, 118, 1.5);
      ctx.fillRect(170, 284, 108, 1.5);
      chip(ctx, 22, 340, "Approved clause", "ok", P);
    },
  },
};

// Transparent page-sized layer with one state of a page's art
export const drawPage = (id, state, scale, P) => {
  const { canvas, ctx } = makeCanvas(PAGE_W, PAGE_H, scale);
  PAGES[id][state](ctx, P);
  return canvas;
};

// ── Service tiles ────────────────────────────────────────────────────────────
const TILE = SIZES.tile.side * DPU; // 120

// Wrap a name onto at most two lines, shrinking from 22 px to 15 px if needed
const fitName = (ctx, name, maxW) => {
  for (const size of [22, 21, 20, 19, 18, 17, 16, 15]) {
    const f = font(700, size);
    ctx.font = f;
    const lines = [];
    let line = "";
    name.split(" ").forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxW || !line) line = test;
      else {
        lines.push(line);
        line = word;
      }
    });
    lines.push(line);
    if (
      lines.length <= 2 &&
      lines.every((l) => ctx.measureText(l).width <= maxW)
    ) {
      return { f, size, lines };
    }
  }
  return { f: font(700, 15), size: 15, lines: [name] };
};

export const drawTile = (tile, scale, P) => {
  const { canvas, ctx } = makeCanvas(TILE, TILE, scale);
  const g = ctx.createLinearGradient(0, 0, 0, TILE);
  g.addColorStop(0, P.midLift);
  g.addColorStop(1, P.mid);
  const body = new Path2D(rrPath(1, 1, TILE - 2, TILE - 2, 16));
  ctx.fillStyle = g;
  ctx.fill(body);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1;
  ctx.stroke(body);
  ctx.fillStyle = "rgba(255,255,255,0.26)";
  ctx.fillRect(16, 1.5, TILE - 32, 1);
  glyph(ctx, tile.id, 14, 13, 34, P);
  const { f, size, lines } = fitName(ctx, tile.name, TILE - 26);
  lines.forEach((line, i) => {
    const y = TILE - 16 - (lines.length - 1 - i) * size * 1.12;
    text(ctx, line, 13, y, f, P.white);
  });
  return canvas;
};

// ── Master template chip (the small centre) ──────────────────────────────────
export const drawCentre = (scale, P) => {
  const w = SIZES.centre.w * DPU;
  const h = SIZES.centre.h * DPU;
  const { canvas, ctx } = makeCanvas(w, h, scale);
  const body = new Path2D(rrPath(1, 1, w - 2, h - 2, 14));
  ctx.fillStyle = P.surfaceLift;
  ctx.fill(body);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1;
  ctx.stroke(body);
  glyph(ctx, "templates", 12, 15, 32, P);
  text(ctx, "Master", 52, 28, font(700, 16), P.white);
  text(ctx, "template", 52, 47, font(700, 16), P.white);
  return canvas;
};

// ── New document chip (sent from the master template) ────────────────────────
export const drawDoc = (doc, scale, P) => {
  const w = SIZES.doc.w * DPU;
  const h = SIZES.doc.h * DPU;
  const { canvas, ctx } = makeCanvas(w, h, scale);
  const body = new Path2D(rrPath(1, 1, w - 2, h - 2, 12));
  ctx.fillStyle = P.surfaceLift;
  ctx.fill(body);
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 1;
  ctx.stroke(body);
  tick(ctx, 22, h / 2, 9, P);
  text(ctx, doc.ref, 40, 22, font(700, 14), P.white);
  text(ctx, doc.client, 40, 39, font(400, 13), P.white65);
  return canvas;
};

// ── Error chip atlas ─────────────────────────────────────────────────────────
// One canvas holding every red chip; returns uv rectangles and world sizes so a
// single instanced draw can show all of them.
export const drawChaosAtlas = (scale, P) => {
  const h = SIZES.chipHeight * DPU;
  const f = font(700, 14);
  const probe = makeCanvas(1, 1, 1).ctx;
  const widths = CHAOS_LABELS.map((l) => Math.ceil(measure(probe, l, f) + 26));
  const W = 512;
  const pad = 6;
  // Simple row packing
  let x = pad;
  let y = pad;
  const spots = widths.map((w) => {
    if (x + w + pad > W) {
      x = pad;
      y += h + pad;
    }
    const spot = { x, y, w };
    x += w + pad;
    return spot;
  });
  const H = y + h + pad;
  const { canvas, ctx } = makeCanvas(W, H, scale);
  const items = spots.map((s, i) => {
    fillRR(ctx, s.x, s.y, s.w, h, h / 2, P.error);
    text(ctx, CHAOS_LABELS[i], s.x + 13, s.y + h / 2 + 5, f, P.white);
    // uv rectangle (flipY: v runs bottom to top)
    return {
      rect: [s.x / W, 1 - (s.y + h) / H, s.w / W, h / H],
      size: [s.w / DPU, h / DPU],
    };
  });
  return { canvas, items };
};
