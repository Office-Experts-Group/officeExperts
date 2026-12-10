// app/services/(heroScene)/servicesTextures.js
// Canvas 2D drawing for every surface in the services hub hero: the four
// blueprint cards (redrawn as they build), one atlas holding every tile,
// token, socket, chip and strip label, and the payoff counter plate.
// Plain canvas only: no images and no icon fonts. Colours come from the
// palette the scene reads off the hero's CSS custom properties.

// Story content: layer labels, tile names, chip text and the counter copy
import { LAYERS, COUNTER, clamp01, lerp } from "./servicesTimeline";

export const DP = 100; // design px per world unit
export const CARD_DP = { w: 700, h: 260 };
export const PLATE_DP = { w: 600, h: 80 };
const TILE_DP = { w: 150, h: 100, pad: 12 };
const TOKEN_DP = { w: 100, h: 46, pad: 8 };

// A canvas sized in design px, drawn at `scale` device px per design px
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(wDp * scale);
  canvas.height = Math.ceil(hDp * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return { canvas, ctx };
};

// ── Text helpers ────────────────────────────────────────────────────────────
// Greedy word wrap at the current font
const wrap = (ctx, text, maxW) => {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  words.forEach((w) => {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > maxW) {
      lines.push(line);
      line = w;
    } else line = next;
  });
  if (line) lines.push(line);
  return lines;
};

// Largest size (stepping down) at which the text fits in maxLines
const fitText = (ctx, text, maxW, sizes, family, maxLines = 2) => {
  for (const size of sizes) {
    ctx.font = `700 ${size}px ${family}`;
    const lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW))
      return { size, lines };
  }
  const size = sizes[sizes.length - 1];
  ctx.font = `700 ${size}px ${family}`;
  return { size, lines: wrap(ctx, text, maxW) };
};

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// ── Glyphs: white strokes on a 24-unit box ──────────────────────────────────
// Original, generic shapes (no product logos)
const GLYPHS = {
  grid: (c) => {
    c.rect(3, 4, 18, 16);
    c.moveTo(9, 4); c.lineTo(9, 20);
    c.moveTo(15, 4); c.lineTo(15, 20);
    c.moveTo(3, 9.5); c.lineTo(21, 9.5);
    c.moveTo(3, 14.5); c.lineTo(21, 14.5);
  },
  page: (c) => {
    c.moveTo(6, 3); c.lineTo(15, 3); c.lineTo(19, 7); c.lineTo(19, 21); c.lineTo(6, 21); c.closePath();
    c.moveTo(9, 11); c.lineTo(16, 11);
    c.moveTo(9, 14); c.lineTo(16, 14);
    c.moveTo(9, 17); c.lineTo(14, 17);
  },
  table: (c) => {
    c.rect(3, 5, 18, 14);
    c.moveTo(3, 9); c.lineTo(21, 9);
    c.moveTo(3, 14); c.lineTo(21, 14);
    c.moveTo(9, 9); c.lineTo(9, 19);
  },
  slide: (c) => {
    c.rect(3, 4, 18, 13);
    c.moveTo(8, 14); c.lineTo(8, 11);
    c.moveTo(12, 14); c.lineTo(12, 8);
    c.moveTo(16, 14); c.lineTo(16, 10);
    c.moveTo(12, 17); c.lineTo(12, 21);
    c.moveTo(8.5, 21); c.lineTo(15.5, 21);
  },
  phone: (c) => {
    c.roundRect(7, 2, 10, 20, 2);
    c.moveTo(10.5, 18.5); c.lineTo(13.5, 18.5);
  },
  flow: (c) => {
    c.moveTo(7, 6); c.arc(5, 6, 2, 0, Math.PI * 2);
    c.moveTo(21, 12); c.arc(19, 12, 2, 0, Math.PI * 2);
    c.moveTo(7, 18); c.arc(5, 18, 2, 0, Math.PI * 2);
    c.moveTo(7, 6); c.lineTo(12, 6); c.lineTo(12, 18); c.lineTo(7, 18);
    c.moveTo(12, 12); c.lineTo(17, 12);
  },
  bars: (c) => {
    c.moveTo(6, 20); c.lineTo(6, 13);
    c.moveTo(11, 20); c.lineTo(11, 8);
    c.moveTo(16, 20); c.lineTo(16, 4);
    c.moveTo(3, 20.5); c.lineTo(21, 20.5);
  },
  globe: (c) => {
    c.moveTo(21, 12); c.arc(12, 12, 9, 0, Math.PI * 2);
    c.moveTo(16, 12); c.ellipse(12, 12, 4, 9, 0, 0, Math.PI * 2);
    c.moveTo(3, 12); c.lineTo(21, 12);
  },
  apps: (c) => {
    [6, 12, 18].forEach((y) =>
      [6, 12, 18].forEach((x) => {
        c.moveTo(x + 1.6, y);
        c.arc(x, y, 1.6, 0, Math.PI * 2);
      }),
    );
  },
  sites: (c) => {
    c.moveTo(10, 7); c.arc(7, 7, 3, 0, Math.PI * 2);
    c.moveTo(20, 7); c.arc(17, 7, 3, 0, Math.PI * 2);
    c.moveTo(15, 17); c.arc(12, 17, 3, 0, Math.PI * 2);
    c.moveTo(10, 7); c.lineTo(14, 7);
    c.moveTo(8.5, 9.6); c.lineTo(10.5, 14.4);
    c.moveTo(15.5, 9.6); c.lineTo(13.5, 14.4);
  },
  cloud: (c) => {
    c.moveTo(7, 18);
    c.arc(7, 14, 4, Math.PI / 2, Math.PI * 1.5);
    c.arc(12, 9.5, 5, Math.PI * 1.1, Math.PI * 1.95);
    c.arc(17.5, 13.5, 4.5, -Math.PI / 2, Math.PI / 2);
    c.closePath();
  },
  cylinder: (c) => {
    c.moveTo(19, 6); c.ellipse(12, 6, 7, 2.5, 0, 0, Math.PI * 2);
    c.moveTo(5, 6); c.lineTo(5, 18);
    c.moveTo(19, 6); c.lineTo(19, 18);
    c.moveTo(5, 18); c.ellipse(12, 18, 7, 2.5, 0, Math.PI, 0, true);
    c.moveTo(5, 12); c.ellipse(12, 12, 7, 2.5, 0, Math.PI, 0, true);
  },
  agent: (c) => {
    c.roundRect(5, 8, 14, 11, 3);
    c.moveTo(12, 8); c.lineTo(12, 5);
    c.moveTo(13.2, 4); c.arc(12, 4, 1.2, 0, Math.PI * 2);
    c.moveTo(10.2, 13.5); c.arc(9.5, 13.5, 0.7, 0, Math.PI * 2);
    c.moveTo(15.2, 13.5); c.arc(14.5, 13.5, 0.7, 0, Math.PI * 2);
  },
  spark: (c) => {
    c.moveTo(12, 3); c.lineTo(14, 10); c.lineTo(21, 12); c.lineTo(14, 14);
    c.lineTo(12, 21); c.lineTo(10, 14); c.lineTo(3, 12); c.lineTo(10, 10);
    c.closePath();
  },
};

// ── Blueprint card content ──────────────────────────────────────────────────
// Each card is a list of simple elements in design px (700 × 260).
// f = fill role, o = build order (0 = first), broken = offset while broken.
const R = (x, y, w, h, f, o, more) => ({ s: "rect", x, y, w, h, r: 6, f, o, ...more });
const Ln = (x1, y1, x2, y2, f, o, more) => ({ s: "line", x1, y1, x2, y2, f, o, ...more });
const C = (cx, cy, r, f, o, more) => ({ s: "circle", cx, cy, r, f, o, ...more });
const F = (trace, len, f, o, more) => ({ s: "fn", trace, len, f, o, ...more });

const textLines = (x, y, widths, o) =>
  widths.map((w, k) => Ln(x, y + k * 20, x + w, y + k * 20, "ink", o + k * 0.04));

// A cylinder (database) with top at y, height h
const cylinder = (cx, y, rx, ry, h) => (c, dx = 0, dy = 0) => {
  c.moveTo(cx + rx + dx, y + dy);
  c.ellipse(cx + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
  c.moveTo(cx - rx + dx, y + dy);
  c.lineTo(cx - rx + dx, y + h + dy);
  c.ellipse(cx + dx, y + h + dy, rx, ry, 0, Math.PI, 0, true);
  c.lineTo(cx + rx + dx, y + dy);
};

// A cloud outline inside x, y, w, h
const cloudShape = (x, y, w, h) => (c, dx = 0, dy = 0) => {
  const X = (v) => x + v * w + dx;
  const Y = (v) => y + v * h + dy;
  c.moveTo(X(0.18), Y(1));
  c.arc(X(0.18), Y(0.7), 0.3 * h, Math.PI / 2, Math.PI * 1.5);
  c.arc(X(0.45), Y(0.38), 0.38 * h, Math.PI * 1.1, Math.PI * 1.9);
  c.arc(X(0.78), Y(0.62), 0.38 * h, -Math.PI / 2, Math.PI / 2);
  c.closePath();
};

const CARDS = [
  // 01 Office apps: a workbook, a document and a slide
  [
    R(20, 56, 200, 184, "surface", 0),
    R(20, 56, 200, 24, "accent", 0.1),
    ...[70, 120, 170].map((x, k) => Ln(x, 80, x, 240, "ink", 0.15 + k * 0.03, { thin: true })),
    ...[110, 140, 170, 200].map((y, k) => Ln(20, y, 220, y, "ink", 0.2 + k * 0.03, { thin: true })),
    R(75, 88, 40, 16, "bright", 0.35),
    R(125, 118, 40, 16, "bright", 0.4),
    R(75, 148, 40, 16, "bright", 0.45),
    R(125, 178, 40, 16, "bright", 0.5, { broken: { dx: 12, dy: -7 } }),
    R(26, 212, 188, 22, "accent", 0.6),
    R(250, 56, 200, 184, "surface", 0.05),
    R(270, 74, 120, 18, "bright", 0.2, { broken: { dx: 22, dy: 6 } }),
    ...textLines(270, 112, [160, 140, 160, 120, 150, 90], 0.3),
    R(480, 56, 200, 184, "surface", 0.1),
    R(500, 72, 120, 16, "bright", 0.25),
    R(512, 150, 24, 70, "accent", 0.4),
    R(552, 118, 24, 102, "accent", 0.48, { broken: { dx: -8, dy: 18 } }),
    R(592, 168, 24, 52, "accent", 0.56),
    R(632, 100, 24, 120, "bright", 0.64),
    Ln(500, 222, 662, 222, "ink", 0.7, { thin: true }),
  ],
  // 02 Power Platform: a phone app, a flow and a dashboard
  [
    { ...R(30, 56, 104, 184, "surface", 0), r: 14 },
    R(42, 80, 80, 16, "ink", 0.15),
    R(42, 108, 80, 16, "ink", 0.2),
    R(42, 136, 80, 16, "ink", 0.25),
    R(42, 200, 80, 24, "bright", 0.45),
    R(170, 112, 64, 44, "accent", 0.2),
    C(300, 134, 24, "bright", 0.32),
    R(352, 112, 64, 44, "accent", 0.44, { broken: { dx: 10, dy: 16 } }),
    R(270, 192, 60, 36, "surface", 0.4),
    Ln(234, 134, 276, 134, "ink", 0.3, { thin: true }),
    Ln(324, 134, 352, 134, "ink", 0.42, { thin: true }),
    Ln(300, 158, 300, 192, "ink", 0.38, { thin: true }),
    R(440, 56, 240, 184, "surface", 0.1),
    R(456, 72, 64, 40, "accent", 0.25),
    R(528, 72, 64, 40, "accent", 0.3, { broken: { dx: 6, dy: 12 } }),
    R(600, 72, 64, 40, "accent", 0.35),
    ...[44, 70, 56, 92, 78, 104].map((h, k) => R(462 + k * 36, 226 - h, 22, h, "bright", 0.45 + k * 0.05)),
  ],
  // 03 Microsoft 365 and cloud: shared files, an intranet page and a database
  [
    F(cloudShape(40, 62, 180, 104), 470, "accent", 0.1),
    R(58, 190, 40, 46, "surface", 0.3),
    R(112, 190, 40, 46, "surface", 0.36, { broken: { dx: 18, dy: -10 } }),
    R(166, 190, 40, 46, "surface", 0.42),
    R(255, 56, 210, 184, "surface", 0.05),
    R(255, 56, 210, 24, "accent", 0.12),
    R(270, 94, 86, 64, "bright", 0.3),
    R(366, 94, 86, 64, "accent", 0.36),
    ...textLines(270, 180, [170, 130, 150], 0.45),
    F(cylinder(585, 74, 70, 16, 150), 600, "accent", 0.3, { broken: { dx: 0, dy: 10 } }),
    Ln(515, 124, 655, 124, "ink", 0.5, { thin: true }),
    Ln(515, 174, 655, 174, "ink", 0.55, { thin: true }),
  ],
  // 04 AI and code: a code editor and an agent's links to other systems
  [
    R(20, 56, 420, 184, "surface", 0),
    R(20, 56, 36, 184, "accent", 0.05),
    R(56, 56, 384, 22, "accent", 0.1),
    Ln(74, 100, 230, 100, "bright", 0.2),
    Ln(94, 122, 330, 122, "ink", 0.25),
    Ln(94, 144, 280, 144, "bright", 0.3, { broken: { dx: 26, dy: 0 } }),
    Ln(114, 166, 360, 166, "ink", 0.35),
    Ln(94, 188, 250, 188, "bright", 0.4, { broken: { dx: -18, dy: 0 } }),
    Ln(74, 210, 190, 210, "ink", 0.45),
    Ln(575, 148, 502, 92, "ink", 0.3, { thin: true }),
    Ln(575, 148, 648, 92, "ink", 0.32, { thin: true }),
    Ln(575, 148, 502, 204, "ink", 0.34, { thin: true }),
    Ln(575, 148, 648, 204, "ink", 0.36, { thin: true, broken: { dx: 0, dy: 22 } }),
    C(575, 148, 32, "bright", 0.4),
    C(502, 92, 17, "accent", 0.5),
    C(648, 92, 17, "accent", 0.55),
    C(502, 204, 17, "accent", 0.6),
    C(648, 204, 17, "accent", 0.65, { broken: { dx: 14, dy: 10 } }),
  ],
];

// Rough outline length of an element, for the draw-on dash
const lengthOf = (el) => {
  if (el.s === "rect") return 2 * (el.w + el.h);
  if (el.s === "line") return Math.hypot(el.x2 - el.x1, el.y2 - el.y1);
  if (el.s === "circle") return 2 * Math.PI * el.r;
  return el.len;
};

// Adds the element's path to ctx, shifted by dx, dy
const trace = (ctx, el, dx, dy) => {
  ctx.beginPath();
  if (el.s === "rect") ctx.roundRect(el.x + dx, el.y + dy, el.w, el.h, el.r);
  else if (el.s === "line") {
    ctx.moveTo(el.x1 + dx, el.y1 + dy);
    ctx.lineTo(el.x2 + dx, el.y2 + dy);
  } else if (el.s === "circle") ctx.arc(el.cx + dx, el.cy + dy, el.r, 0, Math.PI * 2);
  else el.trace(ctx, dx, dy);
};

// ── Painter ─────────────────────────────────────────────────────────────────
// Returns draw functions bound to the site font and the palette.
// pal holds CSS colour strings read from the hero's custom properties.
export const createPainter = ({ fonts, pal }) => {
  const family = fonts.family;
  const role = {
    surface: pal.surface,
    accent: pal.accent,
    bright: pal.bright,
    ink: pal.w35,
  };

  // Blueprint → build. ui.draw: hairlines redraw bright and broken parts
  // slide home. ui.fill: hatching thickens element by element into solid.
  const drawCard = (ctx, index, ui, scale) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, CARD_DP.w, CARD_DP.h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Header: number, layer name and status
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 15px ${family}`;
    ctx.fillStyle = pal.bright;
    ctx.fillText(`0${index + 1}`, 16, 32);
    ctx.font = `700 18px ${family}`;
    ctx.fillStyle = pal.white;
    ctx.fillText(LAYERS[index].label, 46, 32);
    ctx.textAlign = "right";
    ctx.font = `700 15px ${family}`;
    if (ui.draw < 1) {
      ctx.fillStyle = pal.error;
      ctx.fillText(`${LAYERS[index].chips.length} issues`, 684, 32);
    } else {
      ctx.fillStyle = ui.fill >= 1 ? pal.bright : pal.w55;
      ctx.fillText(ui.fill >= 1 ? "Built" : "Building", 684, 32);
    }
    ctx.textAlign = "left";

    CARDS[index].forEach((el) => {
      const e = clamp01((ui.fill - el.o * 0.55) / 0.45);
      const k = el.broken ? 1 - ui.draw : 0;
      const dx = el.broken ? el.broken.dx * k : 0;
      const dy = el.broken ? el.broken.dy * k : 0;
      const colour = role[el.f];
      const isLine = el.s === "line";

      // Built surface: ink line drawn along its length, or hatching to solid
      if (e > 0) {
        if (isLine) {
          ctx.strokeStyle = colour;
          ctx.lineWidth = el.thin ? 1.5 : 7;
          ctx.beginPath();
          ctx.moveTo(el.x1 + dx, el.y1 + dy);
          ctx.lineTo(lerp(el.x1, el.x2, e) + dx, lerp(el.y1, el.y2, e) + dy);
          ctx.stroke();
        } else if (e >= 1) {
          trace(ctx, el, dx, dy);
          ctx.fillStyle = colour;
          ctx.fill();
        } else {
          ctx.save();
          trace(ctx, el, dx, dy);
          ctx.clip();
          ctx.strokeStyle = colour;
          ctx.lineWidth = lerp(1.2, 9.5, e);
          ctx.beginPath();
          for (let d = -CARD_DP.h; d < CARD_DP.w; d += 9) {
            ctx.moveTo(d, CARD_DP.h);
            ctx.lineTo(d + CARD_DP.h, 0);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      if (e >= 1) {
        // Finished: a quiet light edge on surfaces only
        if (!isLine) {
          trace(ctx, el, dx, dy);
          ctx.strokeStyle = pal.w12;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        return;
      }

      // Blueprint hairline (red and dashed while broken)
      trace(ctx, el, dx, dy);
      const broken = el.broken && ui.draw < 1;
      ctx.setLineDash(broken ? [5, 4] : []);
      ctx.strokeStyle = broken ? pal.error : pal.w35;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw-on pass in the bright accent
      if (ui.draw > 0) {
        const len = lengthOf(el);
        trace(ctx, el, dx, dy);
        ctx.setLineDash([len * ui.draw, len + 2]);
        ctx.strokeStyle = pal.bright;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.setLineDash([]);
    });
  };

  // A tile: accent gradient, white glyph and bold white name inside
  const drawTile = (ctx, x, y, name, glyph, scale) => {
    const { w, h, pad } = TILE_DP;
    ctx.save();
    ctx.translate(x + pad, y + pad);
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 12 * scale;
    ctx.shadowOffsetY = 4 * scale;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, pal.accent);
    g.addColorStop(1, pal.accentDark);
    roundRect(ctx, 0, 0, w, h, 12);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = pal.w12;
    ctx.lineWidth = 1;
    roundRect(ctx, 0.5, 0.5, w - 1, h - 1, 11.5);
    ctx.stroke();
    ctx.strokeStyle = pal.w35;
    ctx.beginPath();
    ctx.moveTo(14, 1);
    ctx.lineTo(w - 14, 1);
    ctx.stroke();

    // Glyph, 30 dp square
    ctx.save();
    ctx.translate(14, 12);
    ctx.scale(30 / 24, 30 / 24);
    ctx.beginPath();
    GLYPHS[glyph](ctx);
    ctx.strokeStyle = pal.white;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();

    // Name, 20 dp stepping down to 16 dp, two lines at most
    const fit = fitText(ctx, name, w - 26, [20, 19, 18, 17, 16], family);
    ctx.fillStyle = pal.white;
    const lh = fit.size * 1.12;
    fit.lines.forEach((line, k) => {
      ctx.fillText(line, 14, h - 13 - (fit.lines.length - 1 - k) * lh);
    });
    ctx.restore();
  };

  // A language token: dark, compact, white name centred
  const drawToken = (ctx, x, y, name, scale) => {
    const { w, h, pad } = TOKEN_DP;
    ctx.save();
    ctx.translate(x + pad, y + pad);
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 8 * scale;
    ctx.shadowOffsetY = 3 * scale;
    roundRect(ctx, 0, 0, w, h, 9);
    ctx.fillStyle = pal.bg;
    ctx.fill();
    ctx.shadowColor = "transparent";
    roundRect(ctx, 0.5, 0.5, w - 1, h - 1, 8.5);
    ctx.strokeStyle = pal.w18;
    ctx.lineWidth = 1;
    ctx.stroke();
    const fit = fitText(ctx, name, w - 12, [17, 16, 15, 14], family);
    ctx.fillStyle = pal.white;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lh = fit.size * 1.08;
    fit.lines.forEach((line, k) => {
      ctx.fillText(line, w / 2, h / 2 + (k - (fit.lines.length - 1) / 2) * lh + 1);
    });
    ctx.restore();
  };

  // An empty socket: dashed outline with a small plus
  const drawSocket = (ctx, x, y, size) => {
    ctx.save();
    ctx.translate(x + size.pad, y + size.pad);
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = pal.w35;
    ctx.lineWidth = 1.5;
    roundRect(ctx, 1, 1, size.w - 2, size.h - 2, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(size.w / 2 - 6, size.h / 2);
    ctx.lineTo(size.w / 2 + 6, size.h / 2);
    ctx.moveTo(size.w / 2, size.h / 2 - 6);
    ctx.lineTo(size.w / 2, size.h / 2 + 6);
    ctx.stroke();
    ctx.restore();
  };

  // A red problem chip (red exists only while something is broken)
  const chipSize = (ctx, text) => {
    ctx.font = `700 15px ${family}`;
    return { w: Math.ceil(ctx.measureText(text).width) + 40, h: 32, pad: 8 };
  };
  const drawChip = (ctx, x, y, text, size, scale) => {
    ctx.save();
    ctx.translate(x + size.pad, y + size.pad);
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 8 * scale;
    ctx.shadowOffsetY = 2 * scale;
    roundRect(ctx, 0, 0, size.w, size.h, size.h / 2);
    ctx.fillStyle = pal.error;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.arc(15, size.h / 2, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.white;
    ctx.fill();
    ctx.font = `700 15px ${family}`;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 26, size.h / 2 + 1);
    ctx.restore();
  };

  // Payoff row label: number above a name of up to two lines
  const drawLabel = (ctx, x, y, index) => {
    const w = 170;
    const fit = fitText(ctx, LAYERS[index].label, w, [18, 17, 16, 15], family);
    const lh = fit.size * 1.15;
    const blockH = 15 + 8 + fit.lines.length * lh;
    let top = y + (100 - blockH) / 2;
    ctx.textBaseline = "top";
    ctx.font = `700 15px ${family}`;
    ctx.fillStyle = pal.bright;
    ctx.fillText(`0${index + 1}`, x, top);
    top += 23;
    ctx.font = `700 ${fit.size}px ${family}`;
    ctx.fillStyle = pal.white;
    fit.lines.forEach((line, k) => ctx.fillText(line, x, top + k * lh));
    ctx.textBaseline = "alphabetic";
  };

  // Soft white flash for the CRT switch-off
  const drawFlash = (ctx, x, y) => {
    const g = ctx.createRadialGradient(x + 48, y + 48, 0, x + 48, y + 48, 48);
    g.addColorStop(0, pal.white);
    g.addColorStop(0.25, pal.w55);
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 96, 96);
  };

  // One atlas for every small sprite, packed in shelves.
  // Returns uv rectangles (flipY textures) and world sizes per key.
  const buildAtlas = (scale) => {
    const probe = makeSurface(1, 1, 1).ctx;
    const entries = [];
    const tileCell = { w: TILE_DP.w + TILE_DP.pad * 2, h: TILE_DP.h + TILE_DP.pad * 2 };
    const tokenCell = { w: TOKEN_DP.w + TOKEN_DP.pad * 2, h: TOKEN_DP.h + TOKEN_DP.pad * 2 };

    LAYERS.forEach((layer, i) => {
      layer.tiles.forEach((tile, k) =>
        entries.push({ key: `tile-${i}-${k}`, ...tileCell, draw: (c, x, y) => drawTile(c, x, y, tile.name, tile.glyph, scale) }),
      );
      (layer.tokens || []).forEach((name, k) =>
        entries.push({ key: `token-${i}-${k}`, ...tokenCell, draw: (c, x, y) => drawToken(c, x, y, name, scale) }),
      );
      layer.chips.forEach((text, k) => {
        const size = chipSize(probe, text);
        entries.push({
          key: `chip-${i}-${k}`,
          w: size.w + size.pad * 2,
          h: size.h + size.pad * 2,
          draw: (c, x, y) => drawChip(c, x, y, text, size, scale),
        });
      });
      entries.push({ key: `label-${i}`, w: 170, h: 100, draw: (c, x, y) => drawLabel(c, x, y, i) });
    });
    entries.push({ key: "socket-tile", ...tileCell, draw: (c, x, y) => drawSocket(c, x, y, TILE_DP) });
    entries.push({ key: "socket-token", ...tokenCell, draw: (c, x, y) => drawSocket(c, x, y, TOKEN_DP) });
    entries.push({ key: "flash", w: 96, h: 96, draw: drawFlash });

    // Shelf packing, tallest first, with a 4 dp gutter to stop bleeding
    const W = 1024;
    const G = 4;
    const sorted = [...entries].sort((a, b) => b.h - a.h);
    let x = G;
    let y = G;
    let shelf = 0;
    sorted.forEach((e) => {
      if (x + e.w + G > W) {
        x = G;
        y += shelf + G;
        shelf = 0;
      }
      e.x = x;
      e.y = y;
      x += e.w + G;
      shelf = Math.max(shelf, e.h);
    });
    const H = y + shelf + G;

    const { canvas, ctx } = makeSurface(W, H, scale);
    const map = {};
    sorted.forEach((e) => {
      e.draw(ctx, e.x, e.y);
      map[e.key] = {
        uv: [e.x / W, 1 - (e.y + e.h) / H, (e.x + e.w) / W, 1 - e.y / H],
        w: e.w / DP,
        h: e.h / DP,
      };
    });
    return { canvas, map };
  };

  // Payoff plate: big number beside a two-line label, no box
  const drawCounter = (ctx, value, scale) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, PLATE_DP.w, PLATE_DP.h);
    const num = `${value}${COUNTER.suffix}`;
    ctx.font = `700 60px ${family}`;
    // Measure the final value so the group never shifts while counting
    const nw = ctx.measureText(`${COUNTER.value}${COUNTER.suffix}`).width;
    ctx.font = `700 18px ${family}`;
    const lw = Math.max(ctx.measureText(COUNTER.line1).width, ctx.measureText(COUNTER.line2).width);
    const x0 = (PLATE_DP.w - (nw + 18 + lw)) / 2;
    ctx.font = `700 60px ${family}`;
    ctx.fillStyle = pal.white;
    ctx.textAlign = "right";
    ctx.fillText(num, x0 + nw, 62);
    ctx.textAlign = "left";
    ctx.font = `700 18px ${family}`;
    ctx.fillStyle = pal.w88;
    ctx.fillText(COUNTER.line1, x0 + nw + 18, 36);
    ctx.fillStyle = pal.bright;
    ctx.fillText(COUNTER.line2, x0 + nw + 18, 60);
  };

  return { drawCard, buildAtlas, drawCounter };
};
