// app/services/microsoft-word/document-rebranding-services/(heroScene)/documentRebrandingTextures.js
// Canvas 2D drawing for every surface in the Document Rebranding hero: the five
// documents (an off-brand and an on-brand version of each), the deliverable
// tiles, the problem-chip atlas and the soft contact shadow.
// All colours come from the palette read off the hero's --dr-* custom properties,
// so nothing here hard-codes hex. Sizes are in design px (100 dp = 1 world unit).

import { DOC_W, DOC_H, TILE_W, TILE_H, CHIPS } from "./documentRebrandingTimeline";

export const DP = 100;

// Fictional client used on every page
const BRAND = "Harbour Group";

// Page types, in the same order as the documents in the timeline
const TITLES = ["Client letter", "Annual report", "Proposal", "Tender response", "Staff manual"];

// Tile names and glyphs (stroke paths on a 24-unit box), one per page
export const TILES = [
  { name: "Brand templates", glyph: "M6 3h8l5 5v13H6z M14 3v5h5 M9 13h7 M9 17h5" },
  { name: "Style sets", glyph: "M3 19l5-14 5 14 M4.8 14h6.4 M18 10.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M21 10v9" },
  { name: "Headers & footers", glyph: "M5 3h14v18H5z M5 7.5h14 M5 16.5h14 M8 11h8 M8 13.5h5" },
  { name: "Bulk conversion", glyph: "M3 8h10v13H3z M7 8V4h10l4 4v9h-4 M6 13h4 M6 16.5h3" },
  { name: "Quick Parts", glyph: "M5 3h14v18H5z M8 7h8 M8 11h8v6H8z" },
];

// A canvas sized in design px at the given resolution scale
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wDp * scale);
  canvas.height = Math.round(hDp * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx };
};

export const createPainter = ({ fonts, pal }) => {
  const sans = (weight, size) => `${weight} ${size}px ${fonts.sans}`;
  const serif = (weight, size) => `${weight} ${size}px ${fonts.serif}`;

  // ── Small drawing helpers ────────────────────────────────────────────────
  const rr = (ctx, x, y, w, h, r, fill) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  };

  // Placeholder text line
  const bar = (ctx, x, y, w, colour = pal.lineStrong, h = 4) => rr(ctx, x, y, w, h, h / 2, colour);

  // Brand mark: a circle with a peak inside (same idea as the page's old SVG)
  const mark = (ctx, cx, cy, r, outer, inner) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = outer;
    ctx.fill();
    const k = r / 14;
    ctx.beginPath();
    ctx.moveTo(cx - 6 * k, cy + 6 * k);
    ctx.lineTo(cx, cy - 6 * k);
    ctx.lineTo(cx + 6 * k, cy + 6 * k);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
  };

  // Mark drawn at 8 px and blown up with no smoothing: a pixelated logo
  const pixelMark = (ctx, x, y, size, outer, inner) => {
    const tiny = document.createElement("canvas");
    tiny.width = 8;
    tiny.height = 8;
    mark(tiny.getContext("2d"), 4, 4, 3.6, outer, inner);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tiny, x, y, size, size);
    ctx.restore();
  };

  const text = (ctx, str, x, y, font, colour, align = "left") => {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  };

  const paper = (ctx) => rr(ctx, 0, 0, 160, 226, 6, pal.white);

  // Header band with only its top corners rounded
  const band = (ctx, colour, h = 46) => {
    ctx.beginPath();
    ctx.roundRect(0, 0, 160, h, [6, 6, 0, 0]);
    ctx.fillStyle = colour;
    ctx.fill();
  };

  // ── Page bodies: one per document type, coloured by a small "ink" set ───
  // ink = { a: main accent, b: secondary, text: heading colour }
  const body = (ctx, i, ink) => {
    if (i === 0) {
      // Letter: paragraphs and a signature
      [132, 120, 126].forEach((w, r) => bar(ctx, 14, 98 + r * 10, w));
      [128, 96].forEach((w, r) => bar(ctx, 14, 134 + r * 10, w));
      ctx.beginPath();
      ctx.moveTo(16, 174);
      ctx.bezierCurveTo(26, 158, 34, 182, 44, 168);
      ctx.bezierCurveTo(52, 158, 58, 178, 70, 166);
      ctx.strokeStyle = ink.a;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.stroke();
      bar(ctx, 14, 186, 60);
    } else if (i === 1) {
      // Report: intro lines and a bar chart
      [132, 110].forEach((w, r) => bar(ctx, 14, 98 + r * 10, w));
      bar(ctx, 14, 170, 132, pal.line, 1.5);
      [26, 40, 32, 52, 44].forEach((h, c) =>
        rr(ctx, 20 + c * 25, 170 - h, 16, h, 3, c % 2 ? ink.b : ink.a),
      );
      [124, 90].forEach((w, r) => bar(ctx, 14, 182 + r * 10, w));
    } else if (i === 2) {
      // Proposal: a fee callout (AUD, en-AU formatting)
      [132, 116].forEach((w, r) => bar(ctx, 14, 98 + r * 10, w));
      rr(ctx, 14, 122, 132, 44, 8, ink.a);
      text(ctx, "Fee $48,500", 26, 138, sans(700, 16), pal.white);
      bar(ctx, 26, 152, 70, pal.white);
      [130, 104].forEach((w, r) => bar(ctx, 14, 178 + r * 10, w));
    } else if (i === 3) {
      // Tender: a compliance checklist
      [0, 1, 2].forEach((r) => {
        const y = 100 + r * 24;
        rr(ctx, 14, y, 14, 14, 3, ink.a);
        ctx.beginPath();
        ctx.moveTo(17.5, y + 7.5);
        ctx.lineTo(20, y + 10);
        ctx.lineTo(24.5, y + 4.5);
        ctx.strokeStyle = pal.white;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        bar(ctx, 36, y + 5, [104, 88, 96][r]);
      });
      [132, 112].forEach((w, r) => bar(ctx, 14, 176 + r * 10, w));
    } else {
      // Manual: numbered sections
      [0, 1, 2].forEach((r) => {
        const y = 110 + r * 28;
        ctx.beginPath();
        ctx.arc(24, y, 10, 0, Math.PI * 2);
        ctx.fillStyle = ink.a;
        ctx.fill();
        text(ctx, String(r + 1), 24, y + 0.5, sans(700, 15), pal.white, "center");
        bar(ctx, 42, y - 5, [100, 84, 94][r]);
        bar(ctx, 42, y + 4, [72, 90, 64][r]);
      });
    }
  };

  const footer = (ctx, colour) => {
    bar(ctx, 14, 205, 132, colour, 1.5);
    bar(ctx, 14, 212, 60);
    ctx.beginPath();
    ctx.arc(144, 214, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  };

  // ── On-brand page: identical identity on every document ─────────────────
  const docFixed = (i, scale) => {
    const { canvas, ctx } = makeSurface(DOC_W * DP, DOC_H * DP, scale);
    paper(ctx);
    band(ctx, pal.accent);
    mark(ctx, 23, 23, 11, pal.white, pal.accent);
    text(ctx, BRAND, 41, 23.5, sans(700, 15), pal.white);
    text(ctx, TITLES[i], 14, 72, sans(700, 18), pal.ink);
    rr(ctx, 14, 84, 30, 3, 1.5, pal.accent);
    body(ctx, i, { a: pal.accent, b: pal.ink });
    footer(ctx, pal.accent);
    return canvas;
  };

  // ── Off-brand pages: each one wrong in its own way ──────────────────────
  const docBroken = (i, scale) => {
    const { canvas, ctx } = makeSurface(DOC_W * DP, DOC_H * DP, scale);
    paper(ctx);
    ctx.save();
    // Clip to the page so stretched or oversized logos get cut off at the edge
    ctx.beginPath();
    ctx.roundRect(0, 0, 160, 226, 6);
    ctx.clip();

    if (i === 0) {
      // Old logo: square green mark, serif wordmark, no header band
      rr(ctx, 12, 12, 22, 22, 3, pal.success);
      text(ctx, "HG", 23, 23.5, serif(700, 11), pal.white, "center");
      text(ctx, BRAND, 40, 23.5, serif(400, 16), pal.success);
      bar(ctx, 12, 42, 136, pal.line, 1.5);
      text(ctx, TITLES[i], 14, 72, serif(700, 18), pal.ink);
      rr(ctx, 14, 84, 30, 3, 1.5, pal.grey);
      body(ctx, i, { a: pal.success, b: pal.grey });
      footer(ctx, pal.grey);
    } else if (i === 1) {
      // Stretched logo on a grey band, headings in the wrong blue
      band(ctx, pal.grey);
      ctx.save();
      ctx.translate(26, 23);
      ctx.scale(1.9, 0.75);
      mark(ctx, 0, 0, 11, pal.white, pal.grey);
      ctx.restore();
      ctx.save();
      ctx.translate(52, 23.5);
      ctx.scale(1.3, 0.8);
      text(ctx, BRAND, 0, 0, sans(700, 15), pal.white);
      ctx.restore();
      text(ctx, TITLES[i], 14, 72, sans(700, 18), pal.accentOnDark);
      rr(ctx, 14, 84, 30, 3, 1.5, pal.accentOnDark);
      body(ctx, i, { a: pal.accentOnDark, b: pal.grey });
      footer(ctx, pal.accentOnDark);
    } else if (i === 2) {
      // Wrong-blue band, an oversized off-centre logo and red headings
      band(ctx, pal.accentOnDark, 56);
      text(ctx, BRAND, 14, 27, sans(700, 15), pal.ink);
      mark(ctx, 128, 30, 19, pal.ink, pal.accentOnDark);
      text(ctx, TITLES[i], 14, 76, sans(700, 18), pal.error);
      rr(ctx, 14, 88, 30, 3, 1.5, pal.error);
      body(ctx, i, { a: pal.replace, b: pal.ink });
      footer(ctx, pal.error);
    } else if (i === 3) {
      // Pixelated logo, everything set in the wrong (serif) font
      band(ctx, pal.accent);
      pixelMark(ctx, 12, 12, 22, pal.white, pal.accent);
      text(ctx, BRAND, 41, 23.5, serif(400, 16), pal.white);
      text(ctx, TITLES[i], 14, 72, serif(700, 18), pal.ink);
      rr(ctx, 14, 84, 30, 3, 1.5, pal.success);
      body(ctx, i, { a: pal.success, b: pal.ink });
      footer(ctx, pal.success);
    } else {
      // Green band, a tilted red mark and a footer still dated 2019
      band(ctx, pal.success);
      ctx.save();
      ctx.translate(24, 23);
      ctx.rotate(0.45);
      mark(ctx, 0, 0, 11, pal.error, pal.success);
      ctx.restore();
      text(ctx, BRAND, 42, 25, sans(400, 15), pal.white);
      text(ctx, TITLES[i], 14, 72, sans(700, 18), pal.textSecondary);
      rr(ctx, 14, 84, 30, 3, 1.5, pal.success);
      body(ctx, i, { a: pal.grey, b: pal.grey });
      bar(ctx, 14, 205, 132, pal.grey, 1.5);
      text(ctx, "© 2019", 14, 216, sans(400, 15), pal.grey);
    }
    ctx.restore();
    return canvas;
  };

  // ── Deliverable tile: accent gradient, white glyph, bold white name ─────
  const tile = (i, scale) => {
    const w = TILE_W * DP;
    const h = TILE_H * DP;
    const { canvas, ctx } = makeSurface(w, h, scale);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, pal.accent);
    grad.addColorStop(1, pal.accentDark);
    rr(ctx, 0, 0, w, h, 10, grad);
    // 1 px light border and top highlight (never an accent border)
    ctx.beginPath();
    ctx.roundRect(0.5, 0.5, w - 1, h - 1, 9.5);
    ctx.strokeStyle = pal.white12;
    ctx.lineWidth = 1;
    ctx.stroke();
    bar(ctx, 12, 1, w - 24, pal.white18, 1);

    // Glyph
    ctx.save();
    ctx.translate(14, h / 2 - 15);
    ctx.scale(30 / 24, 30 / 24);
    ctx.strokeStyle = pal.white;
    ctx.lineWidth = 1.75;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(TILES[i].glyph));
    ctx.restore();

    // Name: steps down from 20 to 16 dp until it fits, wrapping to two lines
    const maxW = w - 56 - 10;
    const words = TILES[i].name.split(" ");
    let size = 20;
    let lines = [TILES[i].name];
    for (; size >= 16; size -= 1) {
      ctx.font = sans(700, size);
      if (ctx.measureText(TILES[i].name).width <= maxW) {
        lines = [TILES[i].name];
        break;
      }
      // Best two-line split for this size
      let best = null;
      for (let s = 1; s < words.length; s += 1) {
        const a = words.slice(0, s).join(" ");
        const b = words.slice(s).join(" ");
        const widest = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
        if (!best || widest < best.widest) best = { lines: [a, b], widest };
      }
      if (best && best.widest <= maxW) {
        lines = best.lines;
        break;
      }
    }
    size = Math.max(size, 16);
    const lh = size * 1.12;
    lines.forEach((line, r) =>
      text(ctx, line, 56, h / 2 + (r - (lines.length - 1) / 2) * lh, sans(700, size), pal.white),
    );
    return canvas;
  };

  // ── Problem chips: one atlas, each with its own UVs ─────────────────────
  // Compact screens draw the chips larger so the wide pile shot stays legible.
  const chipAtlas = (scale, compact) => {
    const size = compact ? 19 : 16;
    const h = compact ? 38 : 34;
    const pad = 12;
    const atlasW = 520;
    const probe = makeSurface(1, 1, 1).ctx;
    probe.font = sans(700, size);
    const items = CHIPS.map((c) => ({
      label: c.label,
      w: Math.ceil(probe.measureText(c.label).width) + pad * 2 + h * 0.5,
    }));
    // Shelf packing
    let x = 0;
    let y = 0;
    items.forEach((it) => {
      if (x + it.w > atlasW) {
        x = 0;
        y += h + 4;
      }
      it.x = x;
      it.y = y;
      x += it.w + 4;
    });
    const atlasH = y + h;
    const { canvas, ctx } = makeSurface(atlasW, atlasH, scale);
    items.forEach((it) => {
      rr(ctx, it.x, it.y, it.w, h, h / 2, pal.error);
      // Small warning dot
      const cx = it.x + pad + h * 0.17;
      ctx.beginPath();
      ctx.arc(cx, it.y + h / 2, h * 0.17, 0, Math.PI * 2);
      ctx.fillStyle = pal.white;
      ctx.fill();
      text(ctx, "!", cx, it.y + h / 2 + 0.5, sans(800, h * 0.3), pal.error, "center");
      text(ctx, it.label, it.x + pad + h * 0.42, it.y + h / 2 + 0.5, sans(700, size), pal.white);
    });
    const rects = items.map((it) => ({
      u: it.x / atlasW,
      v: 1 - (it.y + h) / atlasH,
      du: it.w / atlasW,
      dv: h / atlasH,
      w: it.w / DP,
      h: h / DP,
    }));
    return { canvas, rects };
  };

  // ── Soft contact shadow, shared by every page ──────────────────────────
  const shadow = (scale) => {
    const { canvas, ctx } = makeSurface(200, 266, scale);
    ctx.shadowColor = pal.shadow;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 0;
    rr(ctx, 20, 20, 160, 226, 8, pal.shadow);
    return canvas;
  };

  return { docFixed, docBroken, tile, chipAtlas, shadow };
};
