// app/services/business-process-automation/(heroScene)/bpaTextures.js
// Canvas 2D drawing for every surface in the BPA hero: the three station
// cards (broken and fixed faces), the deliverable tiles, the problem chip
// atlas, the envelope token and the payoff counter. No three.js here: each
// function returns a canvas, and the scene wraps it in a texture.
//
// Palette lean: monochrome until the fix. Broken faces use white alphas
// only (plus red for the error underline). Accent appears only on fixed
// faces, tiles and the thread, so colour itself tells the story.

// Sizes and content shared with the timeline
import { ST_W, ST_H, TILE_W, TILE_H, CHIP_H, COUNTER_W, COUNTER_H, TOKEN_W, TOKEN_H } from "./bpaTimeline";

export const DP = 100; // design px per world unit
export const MARGIN = 16; // dp of transparent edge around cards and tiles, room for the shadow

// A canvas sized in design px, drawn at `scale` device px per dp
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wDp * scale);
  canvas.height = Math.round(hDp * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx };
};

// Rounded-rectangle path
const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// ── Glyphs: stroke paths on a 24-unit box ───────────────────────────────────
const GLYPHS = {
  envelope: (c) => {
    c.rect(3, 6, 18, 12);
    c.moveTo(3, 7);
    c.lineTo(12, 13.5);
    c.lineTo(21, 7);
  },
  fork: (c) => {
    c.moveTo(4, 12);
    c.lineTo(10, 12);
    c.moveTo(10, 12);
    c.bezierCurveTo(14, 12, 14, 6, 19, 6);
    c.moveTo(10, 12);
    c.bezierCurveTo(14, 12, 14, 18, 19, 18);
    c.moveTo(16.5, 3.5);
    c.lineTo(19, 6);
    c.lineTo(16.5, 8.5);
    c.moveTo(16.5, 15.5);
    c.lineTo(19, 18);
    c.lineTo(16.5, 20.5);
  },
  invoice: (c) => {
    c.moveTo(6, 3);
    c.lineTo(15, 3);
    c.lineTo(19, 7);
    c.lineTo(19, 21);
    c.lineTo(6, 21);
    c.closePath();
    c.moveTo(9, 10);
    c.lineTo(16, 10);
    c.moveTo(9, 13.5);
    c.lineTo(16, 13.5);
    c.moveTo(9, 17);
    c.lineTo(13, 17);
  },
  match: (c) => {
    c.rect(3, 4, 11, 13);
    c.rect(10, 8, 11, 13);
    c.moveTo(12.5, 14.5);
    c.lineTo(15, 17);
    c.lineTo(19, 12);
  },
  approve: (c) => {
    c.moveTo(4, 5);
    c.lineTo(20, 5);
    c.lineTo(20, 16);
    c.lineTo(11, 16);
    c.lineTo(6, 20);
    c.lineTo(6, 16);
    c.lineTo(4, 16);
    c.closePath();
    c.moveTo(8.5, 10.5);
    c.lineTo(11, 13);
    c.lineTo(16, 8);
  },
  audit: (c) => {
    c.rect(5, 4, 14, 17);
    c.moveTo(9, 2.5);
    c.lineTo(15, 2.5);
    c.moveTo(8, 10);
    c.lineTo(9.5, 11.5);
    c.lineTo(12, 9);
    c.moveTo(13.5, 10.5);
    c.lineTo(16, 10.5);
    c.moveTo(8, 15.5);
    c.lineTo(9.5, 17);
    c.lineTo(12, 14.5);
    c.moveTo(13.5, 16);
    c.lineTo(16, 16);
  },
  tray: (c) => {
    c.moveTo(3, 13);
    c.lineTo(6, 5);
    c.lineTo(18, 5);
    c.lineTo(21, 13);
    c.lineTo(21, 19);
    c.lineTo(3, 19);
    c.closePath();
    c.moveTo(3, 13);
    c.lineTo(8.5, 13);
    c.lineTo(10, 15.5);
    c.lineTo(14, 15.5);
    c.lineTo(15.5, 13);
    c.lineTo(21, 13);
  },
  check: (c) => {
    c.arc(12, 12, 9, 0, Math.PI * 2);
    c.moveTo(8, 12.5);
    c.lineTo(11, 15.5);
    c.lineTo(16.5, 9);
  },
  alert: (c) => {
    c.arc(12, 12, 9, 0, Math.PI * 2);
    c.moveTo(12, 7);
    c.lineTo(12, 13);
    c.moveTo(12, 16.5);
    c.lineTo(12, 17);
  },
};

// Draw a glyph at (x, y) with size s (dp)
const glyph = (ctx, name, x, y, s, color, width = 2) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.beginPath();
  GLYPHS[name](ctx);
  ctx.strokeStyle = color;
  ctx.lineWidth = (width * 24) / s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
};

// ── Painter ─────────────────────────────────────────────────────────────────
// `fonts` is the CSS font stack read from the hero; `pal` holds the colour
// strings read from the --bp-* custom properties
export const createPainter = ({ fonts, pal }) => {
  const font = (weight, px) => `${weight} ${px}px ${fonts}`;

  // Text helper: left, right or centre aligned at a baseline
  const text = (ctx, str, x, y, { size = 15, weight = 400, color = pal.w75, align = "left" } = {}) => {
    ctx.font = font(weight, size);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(str, x, y);
    return ctx.measureText(str).width;
  };

  // Raised dark card: gradient surface, 1 px light border, top highlight
  // and a soft contact shadow. Returns the inner origin (card top-left).
  const card = (ctx, w, h, r = 14) => {
    const x = MARGIN;
    const y = MARGIN;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    rr(ctx, x, y, w, h, r);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, pal.surface);
    g.addColorStop(1, pal.mid);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r);
    ctx.strokeStyle = pal.w12;
    ctx.lineWidth = 1;
    ctx.stroke();
    // Top highlight, fading out towards the corners
    const hl = ctx.createLinearGradient(x, 0, x + w, 0);
    hl.addColorStop(0, "rgba(255,255,255,0)");
    hl.addColorStop(0.5, pal.w18);
    hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl;
    ctx.fillRect(x + r, y + 1, w - 2 * r, 1);
    return [x, y];
  };

  // Header row shared by every station face
  const header = (ctx, ox, oy, w, icon, title, status, statusColor) => {
    glyph(ctx, icon, ox + 14, oy + 12, 20, pal.w55, 1.8);
    text(ctx, title, ox + 42, oy + 28, { size: 17, weight: 700, color: pal.w88 });
    if (status) text(ctx, status, ox + w - 14, oy + 28, { size: 15, weight: 700, color: statusColor, align: "right" });
    ctx.fillStyle = pal.w08;
    ctx.fillRect(ox + 12, oy + 44, w - 24, 1);
  };

  // Accent pill with white text, right-aligned at x
  const pill = (ctx, str, right, base, fill = pal.accent) => {
    ctx.font = font(700, 15);
    const w = ctx.measureText(str).width + 18;
    rr(ctx, right - w, base - 17, w, 23, 11.5);
    ctx.fillStyle = fill;
    ctx.fill();
    text(ctx, str, right - w / 2, base, { size: 15, weight: 700, color: pal.white, align: "center" });
    return w;
  };

  // Red wavy underline for a wrong value (broken faces only)
  const wavy = (ctx, x, y, w) => {
    ctx.beginPath();
    for (let i = 0; i <= w; i += 2) ctx.lineTo(x + i, y + Math.sin(i * 0.8) * 1.6);
    ctx.strokeStyle = pal.error;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };

  // ── Station faces ─────────────────────────────────────────────────────────
  // Broken faces keep their content in the left ~150 dp, so the right-hand
  // area stays empty for the chips. Fixed faces use the full width.
  const STATION_FACES = {
    inbox: {
      broken: (ctx, ox, oy, w) => {
        header(ctx, ox, oy, w, "tray", "accounts@", "146 unread", pal.w55);
        ["Ridge Builders", "Harbour Cafe", "Coastline Freight", "Bayside Plumbing"].forEach((s, i) => {
          const y = oy + 74 + i * 32;
          ctx.beginPath();
          ctx.arc(ox + 20, y - 5, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = pal.w55;
          ctx.fill();
          text(ctx, s, ox + 32, y, { weight: 700, color: pal.w75 });
        });
      },
      fixed: (ctx, ox, oy, w) => {
        header(ctx, ox, oy, w, "tray", "accounts@", "Triaged on arrival", pal.glow);
        [
          ["Ridge Builders", "Invoice", true],
          ["Harbour Cafe", "Query", false],
          ["Coastline Freight", "Docket", false],
          ["Bayside Plumbing", "Invoice", true],
        ].forEach(([s, tag, urgent], i) => {
          const y = oy + 74 + i * 32;
          ctx.beginPath();
          ctx.arc(ox + 20, y - 5, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = urgent ? pal.glow : pal.w35;
          ctx.fill();
          text(ctx, s, ox + 32, y, { weight: 700, color: pal.w88 });
          pill(ctx, tag, ox + w - 14, y, tag === "Invoice" ? pal.accent : pal.accentDark);
        });
      },
    },
    invoice: {
      broken: (ctx, ox, oy, w) => {
        header(ctx, ox, oy, w, "invoice", "INV-2041", "Keying by hand", pal.w55);
        const rows = [
          ["Supplier", "Ridge Bui"],
          ["ABN", "51 824 75"],
          ["GST", "$41.25"],
          ["Total", "—"],
        ];
        rows.forEach(([l, v], i) => {
          const y = oy + 74 + i * 32;
          text(ctx, l, ox + 16, y, { color: pal.w55 });
          const vw = text(ctx, v, ox + 84, y, { weight: 700, color: i === 3 ? pal.w35 : pal.w75 });
          if (i === 0) {
            // Typing cursor
            ctx.fillStyle = pal.w75;
            ctx.fillRect(ox + 86 + vw, y - 13, 1.6, 16);
          }
          if (i === 2) wavy(ctx, ox + 84, y + 5, vw);
        });
      },
      fixed: (ctx, ox, oy, w) => {
        header(ctx, ox, oy, w, "invoice", "INV-2041", "Matched to PO-1187", pal.glow);
        [
          ["Supplier", "Ridge Builders"],
          ["ABN", "51 824 753 556"],
          ["GST", "$412.50"],
          ["Total", "$4,537.50"],
        ].forEach(([l, v], i) => {
          const y = oy + 74 + i * 32;
          text(ctx, l, ox + 16, y, { color: pal.w55 });
          text(ctx, v, ox + w - 14, y, { weight: 700, color: i === 3 ? pal.glow : pal.w88, align: "right" });
        });
      },
    },
    approval: {
      broken: (ctx, ox, oy, w) => {
        header(ctx, ox, oy, w, "envelope", "PO-1187", "Pending 3 days", pal.w55);
        ["Fwd: PO approval?", "Re: any news?", "Re: Re: chasing", "No reply yet"].forEach((s, i) => {
          const y = oy + 74 + i * 32;
          const indent = Math.min(i, 2) * 8;
          glyph(ctx, "envelope", ox + 14 + indent, y - 14, 15, pal.w35, 1.6);
          text(ctx, s, ox + 36 + indent, y, { weight: i === 3 ? 400 : 700, color: i === 3 ? pal.w35 : pal.w75 });
        });
      },
      fixed: (ctx, ox, oy, w) => {
        header(ctx, ox, oy, w, "check", "PO-1187", "Approved", pal.glow);
        [
          ["Budget", "Site works · 62% used"],
          ["Approver", "J. Nguyen"],
          ["Logged", "9:42 am · SharePoint"],
        ].forEach(([l, v], i) => {
          const y = oy + 72 + i * 29;
          text(ctx, l, ox + 16, y, { color: pal.w55 });
          text(ctx, v, ox + w - 14, y, { weight: 700, color: pal.w88, align: "right" });
        });
        // Approve / Reject buttons, Approve pressed
        const by = oy + ST_H * DP - 40;
        rr(ctx, ox + 16, by, 124, 28, 7);
        ctx.fillStyle = pal.accent;
        ctx.fill();
        text(ctx, "Approve", ox + 78, by + 19, { weight: 700, color: pal.white, align: "center" });
        rr(ctx, ox + 150.5, by + 0.5, 123, 27, 7);
        ctx.strokeStyle = pal.w18;
        ctx.lineWidth = 1;
        ctx.stroke();
        text(ctx, "Reject", ox + 212, by + 19, { color: pal.w55, align: "center" });
      },
    },
  };
  // One station face as a canvas
  const station = (id, state, scale) => {
    const w = ST_W * DP;
    const h = ST_H * DP;
    const { canvas, ctx } = makeSurface(w + 2 * MARGIN, h + 2 * MARGIN, scale);
    const [ox, oy] = card(ctx, w, h);
    STATION_FACES[id][state](ctx, ox, oy, w);
    return canvas;
  };

  // ── Tiles: accent gradient, white glyph, bold white name that fits ────────
  const tile = ({ name, glyph: g }, scale) => {
    const w = TILE_W * DP;
    const h = TILE_H * DP;
    const { canvas, ctx } = makeSurface(w + 2 * MARGIN, h + 2 * MARGIN, scale);
    const x = MARGIN;
    const y = MARGIN;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    rr(ctx, x, y, w, h, 12);
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, pal.accent);
    grad.addColorStop(1, pal.accentDark);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
    rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 12);
    ctx.strokeStyle = pal.w12;
    ctx.lineWidth = 1;
    ctx.stroke();
    glyph(ctx, g, x + 12, y + h / 2 - 13, 26, pal.white, 2);

    // Step the name down from 20 dp to 16 dp until it fits, wrapping by word
    const maxW = w - 50 - 10;
    let size = 20;
    let lines = [name];
    for (; size >= 16; size--) {
      ctx.font = font(700, size);
      lines = wrap(ctx, name, maxW);
      if (lines.length <= 2 && lines.every((l) => ctx.measureText(l).width <= maxW)) break;
    }
    size = Math.max(size, 16);
    const lh = size * 1.12;
    const top = y + h / 2 - (lines.length * lh) / 2 + size * 0.82;
    lines.forEach((l, i) => text(ctx, l, x + 50, top + i * lh, { size, weight: 700, color: pal.white }));
    return canvas;
  };

  // Greedy word wrap at the current font
  const wrap = (ctx, str, maxW) => {
    const words = str.split(" ");
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxW || !line) line = next;
      else {
        lines.push(line);
        line = word;
      }
    });
    lines.push(line);
    return lines;
  };

  // ── Chip atlas: every problem chip on one canvas, with its UV rect ────────
  const chipAtlas = (labels, scale) => {
    const h = CHIP_H * DP;
    const pad = 6; // dp between chips
    const measure = makeSurface(1, 1, 1).ctx;
    measure.font = font(700, 15);
    const widths = labels.map((l) => Math.ceil(measure.measureText(l).width) + 48);
    const atlasW = 512;
    // Lay chips out in rows
    const places = [];
    let x = pad;
    let y = pad;
    widths.forEach((w) => {
      if (x + w + pad > atlasW) {
        x = pad;
        y += h + pad;
      }
      places.push([x, y, w]);
      x += w + pad;
    });
    const atlasH = y + h + pad;
    const { canvas, ctx } = makeSurface(atlasW, atlasH, scale);
    const rects = labels.map((label, i) => {
      const [cx, cy, w] = places[i];
      rr(ctx, cx, cy, w, h, h / 2);
      ctx.fillStyle = pal.error;
      ctx.fill();
      glyph(ctx, "alert", cx + 9, cy + h / 2 - 9, 18, pal.white, 2);
      text(ctx, label, cx + 34, cy + h / 2 + 5.5, { size: 15, weight: 700, color: pal.white });
      return {
        w: w / DP, // world size
        h: h / DP,
        u0: cx / atlasW,
        u1: (cx + w) / atlasW,
        v0: 1 - (cy + h) / atlasH, // flipY: canvas top is texture v = 1
        v1: 1 - cy / atlasH,
      };
    });
    return { canvas, rects };
  };

  // ── Envelope token that rides the thread ──────────────────────────────────
  const token = (scale) => {
    const w = TOKEN_W * DP;
    const h = TOKEN_H * DP;
    const { canvas, ctx } = makeSurface(w, h, scale);
    rr(ctx, 1, 1, w - 2, h - 2, 3);
    ctx.fillStyle = pal.w88;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(3, 3);
    ctx.lineTo(w / 2, h * 0.6);
    ctx.lineTo(w - 3, 3);
    ctx.strokeStyle = pal.accentDark;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    return canvas;
  };

  // ── Counter: big number with its label (redrawn as the value changes) ─────
  const counter = (value, plus, scale, canvas) => {
    const w = COUNTER_W * DP;
    const h = COUNTER_H * DP;
    let ctx;
    if (canvas) {
      ctx = canvas.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
    } else ({ canvas, ctx } = makeSurface(w, h, scale));
    const num = value.toLocaleString("en-AU");
    ctx.font = font(700, 66);
    const nw = ctx.measureText(num).width;
    const pw = plus ? ctx.measureText("+").width : 0;
    const x0 = w / 2 - (nw + pw) / 2;
    text(ctx, num, x0, 70, { size: 66, weight: 700, color: pal.white });
    if (plus) text(ctx, "+", x0 + nw, 70, { size: 66, weight: 700, color: pal.glow });
    text(ctx, "processes automated", w / 2, 106, { size: 18, weight: 700, color: pal.w65, align: "center" });
    return canvas;
  };

  return { station, tile, chipAtlas, token, counter };
};
