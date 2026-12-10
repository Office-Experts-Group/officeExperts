// app/services/microsoft-excel/excel-formulas-and-custom-formulas/(heroScene)/excelFormulasTextures.js

/*
  Canvas 2D drawing for every surface in the Excel Formulas hero: the sheet,
  the three formula layers (broken and fixed faces), the six tiles and the
  chip atlas. Deep blueprint palette lean: $accent-dark panels, $white-35
  hairline crop marks and $accent-on-dark highlights. Red only while broken.

  Colours come in from the --ef-* custom properties (see the stylesheet), so
  there is no hex here. Sizes are in design px (DP per world unit).
*/

// Sizes, sheet geometry and tile list shared with the timeline
import { DP, SIZES, SHEET_GEOM, TILES, CHIPS } from "./excelFormulasTimeline";

export const PAD = 18; // transparent margin round each card for its shadow
export const TILE_PAD = 12; // same for tiles

/* ─── Canvas content ─────────────────────────────────────────────────────── */
const SHEET_ROWS = [
  { product: "Widget", state: "NSW", units: "1,240", broken: "#N/A", fixed: "$223.20", by: "lookup" },
  { product: "Gasket", state: "VIC", units: "3,810", broken: "$838.20", fixed: "$838.20", by: null },
  { product: "Bracket", state: "NSW", units: "2,090", broken: "#REF!", fixed: "$313.50", by: "lookup" },
  { product: "Valve", state: "QLD", units: "4,550", broken: "$1,228.50", fixed: "$1,228.50", by: null },
  { product: "Flange", state: "WA", units: "1,670", broken: "#VALUE!", fixed: "$350.70", by: "custom" },
];

const SHEET_FORMULA =
  '=IF(AND(D2>500,C2<>"WA"),IFERROR(VLOOKUP(A2,Prices!$A:$F,4,FALSE),IFERROR(VLOOKUP(A2,Old!$A:$F,4,FALSE),0))*(1-0.05),…';
const SHEET_HOT = ["VLOOKUP", "Old!$A:$F", "0.05"];

// One entry per formula layer. "hot" substrings are drawn red while broken.
const LAYERS = [
  {
    label: "Layer 1 · Lookups",
    problems: "3 problems",
    broken: "=IFERROR(VLOOKUP(A2,Prices!$A:$F,4,FALSE),IFERROR(VLOOKUP(A2,Old!$A:$F,4,FALSE),0))",
    hot: ["VLOOKUP", "Old!$A:$F", ",0)"],
    brokenNote: "Returns 0 when a product is missing, and breaks when a column moves.",
    fixed: '=XLOOKUP(A2, Prices[Product], Prices[Price], "Not found")',
    fixedNote: "One lookup that survives new columns and says when it misses.",
  },
  {
    label: "Layer 2 · Totals",
    problems: "3 problems",
    broken: '=SUM(IF(C$2:C$900="NSW",E$2:E$900*0.1))+SUM(IF(C$2:C$900="VIC",E$2:E$900*0.12))+…',
    hot: ["*0.1)", "*0.12)", "C$900"],
    brokenNote: "Rates typed into the formula, and 900 rows recalculated on every edit.",
    fixed: "=SUMIFS(Sales[Margin], Sales[State], C2)",
    fixedNote: "Rates live in one table, so every total by state stays right.",
  },
  {
    label: "Layer 3 · Custom",
    problems: "2 problems",
    broken: '=IF(AND(D2>500,C2<>"WA"),E2*(1-0.05),IF(D2>1000,E2*(1-0.08),E2))-F2/1.1',
    hot: ["0.05", "0.08", "/1.1"],
    brokenNote: "The same pricing rule pasted into 1,400 cells.",
    fixed: "=MARGIN(B2, C2)",
    fixedSub: "MARGIN = LAMBDA(product, state, …)",
    fixedNote: "One named function, written and tested once.",
  },
];

// Layer card layout in design px
const LAYER_GEOM = {
  wide: { pad: 22, headH: 34, bodyY: 60, mono: 16, monoLh: 24, note: 16, noteLh: 22, lines: 3 },
  compact: { pad: 18, headH: 34, bodyY: 60, mono: 17, monoLh: 25, note: 17, noteLh: 23, lines: 3 },
};

// Tile glyphs as stroke paths on a 24-unit box
const GLYPHS = {
  repair: "M14.7 6.3a4 4 0 0 0-5.2 5.2L4 17v3h3l5.5-5.5a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z",
  lookup: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.2 15.2L20 20",
  sum: "M17 5H7l6 7-6 7h10",
  spill: "M4 4h6v6H4zM10 7h9M16 4l3 3-3 3M7 10v9M4 16l3 3 3-3",
  lambda: "M6 4h3l9 16M12.5 11L6 20",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14",
};

/* ─── Small helpers ──────────────────────────────────────────────────────── */
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(wDp * scale);
  canvas.height = Math.ceil(hDp * scale);
  const g = canvas.getContext("2d");
  g.scale(scale, scale);
  return { canvas, g };
};

// Rounded rectangle path (own version so older Safari works)
const rr = (g, x, y, w, h, r) => {
  const q = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + q, y);
  g.arcTo(x + w, y, x + w, y + h, q);
  g.arcTo(x + w, y + h, x, y + h, q);
  g.arcTo(x, y + h, x, y, q);
  g.arcTo(x, y, x + w, y, q);
  g.closePath();
};

// Greedy word wrap for proportional text
const wrapWords = (g, text, maxW) => {
  const lines = [];
  let line = "";
  text.split(" ").forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
};

// Wrap a formula: break after commas and before "+", hard-split if needed
const wrapFormula = (g, text, maxW, maxLines) => {
  const pieces = [];
  let piece = "";
  for (const ch of text) {
    if (ch === "+" && piece) {
      pieces.push(piece);
      piece = "";
    }
    piece += ch;
    if (ch === ",") {
      pieces.push(piece);
      piece = "";
    }
  }
  if (piece) pieces.push(piece);

  const lines = [];
  let line = "";
  pieces.forEach((p) => {
    if (g.measureText(line + p).width <= maxW) {
      line += p;
      return;
    }
    if (line) lines.push(line);
    line = "";
    // A piece wider than the line is split character by character
    for (const ch of p) {
      if (g.measureText(line + ch).width > maxW) {
        lines.push(line);
        line = "";
      }
      line += ch;
    }
  });
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].slice(0, -1)}…`;
    return kept;
  }
  return lines;
};

// Draw one line of mono text with some substrings in a second colour
const drawHotLine = (g, line, x, y, hot, base, hotColour) => {
  const marks = new Array(line.length).fill(false);
  hot.forEach((token) => {
    let at = line.indexOf(token);
    while (at !== -1) {
      for (let i = at; i < at + token.length; i += 1) marks[i] = true;
      at = line.indexOf(token, at + token.length);
    }
  });
  let cx = x;
  let i = 0;
  while (i < line.length) {
    let j = i;
    while (j < line.length && marks[j] === marks[i]) j += 1;
    const run = line.slice(i, j);
    g.fillStyle = marks[i] ? hotColour : base;
    g.fillText(run, cx, y);
    cx += g.measureText(run).width;
    i = j;
  }
};

/* ─── Painter ────────────────────────────────────────────────────────────── */
// fonts: { sans, mono } font-family strings
// pal: { css: { key: cssColour }, rgb255: { key: [r, g, b] } }
// scale: texture px per design px (2, or 1.5 on compact screens)
export function createPainter({ fonts, pal, scale }) {
  const c = pal.css;
  const rgba = (key, a) => {
    const [r, g, b] = pal.rgb255[key];
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  };
  const sans = (size, weight = 400) => `${weight} ${size}px ${fonts.sans}`;
  const mono = (size, weight = 400) => `${weight} ${size}px ${fonts.mono}`;

  // Small $white-35 crop marks in the corners: the blueprint touch
  const cropMarks = (g, x, y, w, h) => {
    const m = 7;
    const len = 9;
    g.strokeStyle = c.hair;
    g.lineWidth = 0.75;
    g.beginPath();
    [
      [x + m, y + m, 1, 1],
      [x + w - m, y + m, -1, 1],
      [x + m, y + h - m, 1, -1],
      [x + w - m, y + h - m, -1, -1],
    ].forEach(([px, py, sx, sy]) => {
      g.moveTo(px, py + sy * len);
      g.lineTo(px, py);
      g.lineTo(px + sx * len, py);
    });
    g.stroke();
  };

  // Raised blueprint card: shadow, $accent-dark → $dark-mid gradient,
  // 1 px $white-12 border and a 1 px top highlight. Never an accent border.
  const panel = (g, w, h, r = 14) => {
    const x = PAD;
    const y = PAD;
    g.save();
    g.shadowColor = rgba("bg", 0.75);
    g.shadowBlur = 16;
    g.shadowOffsetY = 6;
    rr(g, x, y, w, h, r);
    g.fillStyle = c.accentDark;
    g.fill();
    g.restore();

    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, c.accentDark);
    grad.addColorStop(1, c.mid);
    rr(g, x, y, w, h, r);
    g.fillStyle = grad;
    g.fill();

    g.lineWidth = 1;
    g.strokeStyle = c.line;
    rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r);
    g.stroke();

    g.strokeStyle = c.lineStrong;
    g.beginPath();
    g.moveTo(x + r, y + 1.5);
    g.lineTo(x + w - r, y + 1.5);
    g.stroke();

    cropMarks(g, x, y, w, h);
  };

  // Red pill with white text, right-aligned to x (error values and chips)
  const errorPill = (g, text, xRight, cy, size) => {
    g.font = sans(size, 700);
    const w = g.measureText(text).width + 16;
    const h = size + 10;
    rr(g, xRight - w, cy - h / 2, w, h, h / 2);
    g.fillStyle = c.error;
    g.fill();
    g.fillStyle = c.white;
    g.textAlign = "left";
    g.fillText(text, xRight - w + 8, cy + size * 0.35);
  };

  /* Sheet: formula bar, table, total row and status bar.
     ui: { lookup, totals, custom } 0 broken / 1 fixed per region */
  const sheet = (ui, compact) => {
    const sizes = compact ? SIZES.compact : SIZES.wide;
    const geo = compact ? SHEET_GEOM.compact : SHEET_GEOM.wide;
    const w = sizes.sheet[0] * DP;
    const h = sizes.sheet[1] * DP;
    const { canvas, g } = makeSurface(w + 2 * PAD, h + 2 * PAD, scale);
    panel(g, w, h);
    g.translate(PAD, PAD);
    g.textBaseline = "alphabetic";

    const left = geo.pad;
    const right = w - geo.pad;
    const f = geo.font;

    // Formula bar
    rr(g, left, geo.barY, right - left, geo.barH, 8);
    g.fillStyle = c.bg;
    g.fill();
    rr(g, left, geo.barY, geo.barH, geo.barH, 8);
    g.fillStyle = c.accent;
    g.fill();
    g.fillStyle = c.white;
    g.font = `italic ${sans(f, 700)}`;
    g.textAlign = "center";
    g.fillText("fx", left + geo.barH / 2, geo.barY + geo.barH / 2 + f * 0.35);
    g.textAlign = "left";

    const fx = left + geo.barH + 12;
    const fy = geo.barY + geo.barH / 2 + f * 0.33;
    g.save();
    g.beginPath();
    g.rect(fx, geo.barY, right - fx - 8, geo.barH);
    g.clip();
    if (ui.custom) {
      g.font = mono(f + 1, 700);
      g.fillStyle = c.text;
      g.fillText("=", fx, fy);
      const eq = g.measureText("=").width;
      g.fillStyle = c.glow;
      g.fillText("MARGIN", fx + eq, fy);
      const mw = g.measureText("MARGIN").width;
      g.fillStyle = c.text;
      g.fillText("(B2, C2)", fx + eq + mw, fy);
    } else {
      g.font = mono(f);
      drawHotLine(g, SHEET_FORMULA, fx, fy, SHEET_HOT, c.soft, c.error);
    }
    g.restore();
    if (!ui.custom) {
      // The long formula fades out at the right: it runs off the bar
      const fade = g.createLinearGradient(right - 70, 0, right, 0);
      fade.addColorStop(0, rgba("bg", 0));
      fade.addColorStop(1, c.bg);
      g.fillStyle = fade;
      g.fillRect(right - 70, geo.barY + 2, 66, geo.barH - 4);
    }

    // Column headers
    const heads = compact ? ["Product", "State", "Margin"] : ["Product", "State", "Units", "Margin"];
    rr(g, left, geo.headY, right - left, geo.headH, 6);
    g.fillStyle = c.faint;
    g.fill();
    g.font = sans(f - 1, 700);
    g.fillStyle = c.text;
    heads.forEach((label, i) => {
      const isMargin = i === geo.marginCol;
      g.textAlign = isMargin ? "right" : "left";
      const x = isMargin ? geo.cols[i + 1] - 12 : geo.cols[i] + 12;
      g.fillText(label, x, geo.headY + geo.headH / 2 + f * 0.33);
    });

    // Rows
    const rowsTop = geo.headY + geo.headH;
    SHEET_ROWS.forEach((row, r) => {
      const y = rowsTop + r * geo.rowH;
      const cy = y + geo.rowH / 2;
      g.strokeStyle = c.line;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(left, y + geo.rowH + 0.5);
      g.lineTo(right, y + geo.rowH + 0.5);
      g.stroke();

      const cells = compact ? [row.product, row.state] : [row.product, row.state, row.units];
      g.font = sans(f);
      g.fillStyle = c.text;
      g.textAlign = "left";
      cells.forEach((value, i) => g.fillText(value, geo.cols[i] + 12, cy + f * 0.35));

      const fixed = row.by ? ui[row.by] : 1;
      const xr = geo.cols[geo.marginCol + 1] - 12;
      if (!fixed) {
        errorPill(g, row.broken, xr, cy, f - 1);
      } else {
        g.font = sans(f, 700);
        g.fillStyle = row.by ? c.glow : c.text;
        g.textAlign = "right";
        g.fillText(row.fixed, xr, cy + f * 0.35);
      }
    });

    // Column hairlines (blueprint drawing)
    g.strokeStyle = c.line;
    geo.cols.slice(1, -1).forEach((x) => {
      g.beginPath();
      g.moveTo(x + 0.5, geo.headY + geo.headH);
      g.lineTo(x + 0.5, rowsTop + geo.rows * geo.rowH);
      g.stroke();
    });

    // Total row
    const ty = rowsTop + geo.rows * geo.rowH;
    const tcy = ty + geo.totalH / 2;
    rr(g, left, ty + 3, right - left, geo.totalH - 6, 6);
    g.fillStyle = c.faint;
    g.fill();
    g.font = sans(f, 700);
    g.fillStyle = c.white;
    g.textAlign = "left";
    g.fillText("NSW total", geo.cols[0] + 12, tcy + f * 0.35);
    const txr = geo.cols[geo.marginCol + 1] - 12;
    if (!ui.totals) {
      errorPill(g, "$0.00", txr, tcy, f - 1);
    } else {
      g.fillStyle = c.glow;
      g.textAlign = "right";
      g.fillText("$536.70", txr, tcy + f * 0.35);
    }

    // Status bar
    const sy = geo.statusY + geo.statusH / 2;
    const sf = compact ? 16 : 15;
    g.beginPath();
    g.arc(left + 6, sy, 4, 0, Math.PI * 2);
    g.fillStyle = ui.totals ? c.glow : c.error;
    g.fill();
    g.font = sans(sf, 700);
    g.textAlign = "left";
    g.fillStyle = c.soft;
    if (ui.totals) {
      g.fillText("Ready", left + 18, sy + sf * 0.35);
    } else {
      const label = compact ? "Calculating… 37%" : "Calculating (4 threads): 37%";
      g.fillText(label, left + 18, sy + sf * 0.35);
      if (!compact) {
        // Stalled progress bar beside the status text
        const bx = left + 18 + g.measureText(label).width + 14;
        rr(g, bx, sy - 3, 120, 6, 3);
        g.fillStyle = c.line;
        g.fill();
        rr(g, bx, sy - 3, 44, 6, 3);
        g.fillStyle = c.error;
        g.fill();
      }
    }
    return canvas;
  };

  /* Formula layer card. Returns the canvas plus where its body sits in UV
     space, which the card shader needs for the concertina fix. */
  const layer = (i, fixed, compact) => {
    const sizes = compact ? SIZES.compact : SIZES.wide;
    const geo = compact ? LAYER_GEOM.compact : LAYER_GEOM.wide;
    const data = LAYERS[i];
    const w = sizes.layer[0] * DP;
    const h = sizes.layer[1] * DP;
    const W = w + 2 * PAD;
    const H = h + 2 * PAD;
    const { canvas, g } = makeSurface(W, H, scale);
    panel(g, w, h);
    g.translate(PAD, PAD);
    g.textBaseline = "alphabetic";
    const left = geo.pad;
    const right = w - geo.pad;

    // Header: label and status pill
    g.font = sans(15, 700);
    g.fillStyle = c.muted;
    g.textAlign = "left";
    g.fillText(data.label.toUpperCase(), left, geo.pad + 15);
    const pill = fixed ? "Fixed" : data.problems;
    g.font = sans(15, 700);
    const pw = g.measureText(pill).width + 22;
    rr(g, right - pw, geo.pad - 4, pw, 26, 13);
    g.fillStyle = fixed ? rgba("glow", 0.18) : c.error;
    g.fill();
    g.fillStyle = fixed ? c.glow : c.white;
    g.fillText(pill, right - pw + 11, geo.pad + 14);

    // Hairline under the header
    g.strokeStyle = c.line;
    g.beginPath();
    g.moveTo(left, geo.bodyY - 8.5);
    g.lineTo(right, geo.bodyY - 8.5);
    g.stroke();

    const maxW = right - left;
    let y = geo.bodyY + geo.mono;
    if (!fixed) {
      g.font = mono(geo.mono);
      wrapFormula(g, data.broken, maxW, geo.lines).forEach((line) => {
        drawHotLine(g, line, left, y, data.hot, c.soft, c.error);
        y += geo.monoLh;
      });
      y += 8;
      g.font = sans(geo.note);
      g.fillStyle = c.text;
      wrapWords(g, data.brokenNote, maxW).forEach((line) => {
        g.fillText(line, left, y);
        y += geo.noteLh;
      });
    } else if (data.fixedSub) {
      // Layer 3: the new function name, big, then its definition
      g.font = mono(geo.mono + 10, 700);
      y += 8;
      g.fillStyle = c.glow;
      g.fillText(data.fixed, left, y);
      y += geo.monoLh + 4;
      g.font = mono(geo.mono);
      g.fillStyle = c.soft;
      wrapFormula(g, data.fixedSub, maxW, 2).forEach((line) => {
        g.fillText(line, left, y);
        y += geo.monoLh;
      });
      y += 8;
      g.font = sans(geo.note);
      g.fillStyle = c.text;
      wrapWords(g, data.fixedNote, maxW).forEach((line) => {
        g.fillText(line, left, y);
        y += geo.noteLh;
      });
    } else {
      g.font = mono(geo.mono, 700);
      g.fillStyle = c.glow;
      wrapFormula(g, data.fixed, maxW, geo.lines).forEach((line) => {
        g.fillText(line, left, y);
        y += geo.monoLh;
      });
      y += 8;
      g.font = sans(geo.note);
      g.fillStyle = c.text;
      wrapWords(g, data.fixedNote, maxW).forEach((line) => {
        g.fillText(line, left, y);
        y += geo.noteLh;
      });
    }

    return {
      canvas,
      // UV y below which the body starts (UVs run bottom to top)
      bodyTop: 1 - (PAD + geo.bodyY - 10) / H,
      // UV x range the body text may occupy
      bodyX: [(PAD + left - 2) / W, (PAD + right + 2) / W],
    };
  };

  /* Tile: accent gradient, white stroke glyph, bold white name that steps
     down from 20 to 16 dp until it fits, wrapping onto two lines */
  const tile = (m, compact) => {
    const sizes = compact ? SIZES.compact : SIZES.wide;
    const w = sizes.tile[0] * DP;
    const h = sizes.tile[1] * DP;
    const { canvas, g } = makeSurface(w + 2 * TILE_PAD, h + 2 * TILE_PAD, scale);
    const x = TILE_PAD;
    const y = TILE_PAD;
    const r = 12;

    g.save();
    g.shadowColor = rgba("bg", 0.7);
    g.shadowBlur = 10;
    g.shadowOffsetY = 4;
    rr(g, x, y, w, h, r);
    g.fillStyle = c.accentDark;
    g.fill();
    g.restore();

    const grad = g.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, c.accent);
    grad.addColorStop(1, c.accentDark);
    rr(g, x, y, w, h, r);
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = c.lineStrong;
    g.lineWidth = 1;
    rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r);
    g.stroke();
    g.strokeStyle = c.hair;
    g.beginPath();
    g.moveTo(x + r, y + 1.5);
    g.lineTo(x + w - r, y + 1.5);
    g.stroke();

    // Glyph
    const gs = 26;
    const gx = x + 13;
    const gy = y + (h - gs) / 2;
    g.save();
    g.translate(gx, gy);
    g.scale(gs / 24, gs / 24);
    g.strokeStyle = c.white;
    g.lineWidth = 2;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.stroke(new Path2D(GLYPHS[TILES[m].glyph]));
    g.restore();

    // Name
    const tx = gx + gs + 11;
    const maxW = x + w - 10 - tx;
    const name = TILES[m].name;
    let size = 0;
    let lines = null;
    // One line at 20 → 16 dp first, then two lines at 18 → 15 dp
    for (let s = 20; s >= 16 && !lines; s -= 1) {
      g.font = sans(s, 700);
      if (g.measureText(name).width <= maxW) {
        size = s;
        lines = [name];
      }
    }
    for (let s = 18; s >= 15 && !lines; s -= 1) {
      g.font = sans(s, 700);
      const wrapped = wrapWords(g, name, maxW);
      if (wrapped.length <= 2 && wrapped.every((l) => g.measureText(l).width <= maxW)) {
        size = s;
        lines = wrapped;
      }
    }
    if (!lines) {
      size = 15;
      g.font = sans(size, 700);
      lines = wrapWords(g, name, maxW).slice(0, 2);
    }
    g.font = sans(size, 700);
    g.fillStyle = c.white;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const lh = size * 1.15;
    const top = y + h / 2 - (lines.length * lh) / 2;
    lines.forEach((line, i) => g.fillText(line, tx, top + lh * (i + 0.78)));
    return canvas;
  };

  /* Chip atlas: every red chip in one canvas. Returns UV rects and world
     sizes (including the shadow margin) per chip, in CHIPS order. */
  const chipAtlas = () => {
    const h = 36;
    const pad = 8;
    const size = 16;
    const probe = makeSurface(1, 1, 1).g;
    probe.font = sans(size, 700);
    const widths = CHIPS.map((chip) => Math.ceil(probe.measureText(chip.label).width) + 30);
    const atlasW = 560;
    const rects = [];
    let cx = 0;
    let cy = 0;
    widths.forEach((cw) => {
      const fw = cw + 2 * pad;
      if (cx + fw > atlasW) {
        cx = 0;
        cy += h + 2 * pad;
      }
      rects.push({ x: cx, y: cy, w: fw, h: h + 2 * pad });
      cx += fw;
    });
    const atlasH = cy + h + 2 * pad;
    const { canvas, g } = makeSurface(atlasW, atlasH, scale);
    g.textBaseline = "alphabetic";
    rects.forEach((rect, k) => {
      const x = rect.x + pad;
      const y = rect.y + pad;
      const w = rect.w - 2 * pad;
      g.save();
      g.shadowColor = rgba("bg", 0.6);
      g.shadowBlur = 6;
      g.shadowOffsetY = 2;
      rr(g, x, y, w, h, h / 2);
      g.fillStyle = c.error;
      g.fill();
      g.restore();
      g.strokeStyle = c.lineStrong;
      g.lineWidth = 1;
      rr(g, x + 0.5, y + 0.5, w - 1, h - 1, h / 2);
      g.stroke();
      g.font = sans(size, 700);
      g.fillStyle = c.white;
      g.fillText(CHIPS[k].label, x + 15, y + h / 2 + size * 0.35);
    });
    return {
      canvas,
      chips: rects.map((rect) => ({
        uv: [
          rect.x / atlasW,
          1 - (rect.y + rect.h) / atlasH,
          (rect.x + rect.w) / atlasW,
          1 - rect.y / atlasH,
        ],
        size: [rect.w / DP, rect.h / DP],
      })),
    };
  };

  return { sheet, layer, tile, chipAtlas };
}
