// app/services/cloud-based-solutions-with-azure/(heroScene)/azureCloudTextures.js
// Canvas 2D drawing for every surface in the Azure cloud hero: the five app
// cards (broken, fixed and live states), the deliverable tiles and the problem
// chip atlas. All UI is original and drawn in code. Colours come from the
// palette the scene reads from the hero's --ac-* custom properties.

// Sizes and the card/tile/chip lists, so drawing matches the timeline
import { DP, CARD_PAD, CARDS, TILES, CHIPS } from "./azureCloudTimeline";

// A canvas sized in design px, drawn at `scale` × resolution
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wDp * scale);
  canvas.height = Math.round(hDp * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx };
};

// [r, g, b, a] palette entry → CSS colour, with an optional extra alpha
const css = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(c[3] ?? 1) * a})`;

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// ── Glyphs: stroke paths on a 24-unit box ───────────────────────────────────
const GLYPHS = {
  database: (c) => {
    c.ellipse(12, 6, 7.5, 3, 0, 0, Math.PI * 2);
    c.moveTo(4.5, 6);
    c.lineTo(4.5, 18);
    c.ellipse(12, 18, 7.5, 3, 0, Math.PI, 0, true);
    c.lineTo(19.5, 6);
    c.moveTo(4.5, 12);
    c.ellipse(12, 12, 7.5, 3, 0, Math.PI, 0, true);
  },
  shield: (c) => {
    c.moveTo(12, 3);
    c.lineTo(19.5, 6);
    c.lineTo(19.5, 11.5);
    c.quadraticCurveTo(19.5, 18, 12, 21);
    c.quadraticCurveTo(4.5, 18, 4.5, 11.5);
    c.lineTo(4.5, 6);
    c.closePath();
    c.moveTo(8.5, 12);
    c.lineTo(11, 14.5);
    c.lineTo(15.5, 9.5);
  },
  window: (c) => {
    c.roundRect(3, 4.5, 18, 15, 2);
    c.moveTo(3, 8.5);
    c.lineTo(21, 8.5);
    c.moveTo(7.5, 16.5);
    c.lineTo(7.5, 13.5);
    c.moveTo(11.5, 16.5);
    c.lineTo(11.5, 11.5);
    c.moveTo(15.5, 16.5);
    c.lineTo(15.5, 12.5);
  },
  form: (c) => {
    c.roundRect(4, 3, 16, 18, 2);
    c.moveTo(7.5, 8);
    c.lineTo(16.5, 8);
    c.moveTo(7.5, 12);
    c.lineTo(16.5, 12);
    c.moveTo(7.5, 16);
    c.lineTo(12.5, 16);
  },
  phone: (c) => {
    c.roundRect(6.5, 2.5, 11, 19, 2.5);
    c.moveTo(10.5, 18);
    c.lineTo(13.5, 18);
  },
  globe: (c) => {
    c.arc(12, 12, 8.5, 0, Math.PI * 2);
    c.moveTo(12 + 3.8, 12);
    c.ellipse(12, 12, 3.8, 8.5, 0, 0, Math.PI * 2);
    c.moveTo(3.5, 12);
    c.lineTo(20.5, 12);
  },
  check: (c) => {
    c.moveTo(5, 12.5);
    c.lineTo(10, 17.5);
    c.lineTo(19, 7);
  },
};

const drawGlyph = (ctx, key, x, y, size, colour, width = 2) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  GLYPHS[key](ctx);
  ctx.strokeStyle = colour;
  ctx.lineWidth = (width * 24) / size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
};

// ── Painter ─────────────────────────────────────────────────────────────────
// Returns the draw functions, bound to the site font and the palette
export function createPainter({ fonts, pal, scale }) {
  const font = (size, weight = 400) => `${weight} ${size}px ${fonts}`;
  const white = (a) => css(pal.white, a);

  // Text helper: left/right/centre aligned, baseline at y
  const text = (ctx, str, x, y, size, weight, colour, align = "left") => {
    ctx.font = font(size, weight);
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(str, x, y);
    return ctx.measureText(str).width;
  };

  // Raised dark card: gradient, 1 px light border, top highlight, soft shadow
  const frame = (ctx, w, h) => {
    const r = 14;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    roundRect(ctx, 0, 0, w, h, r);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, css(pal.surface));
    g.addColorStop(1, css(pal.mid));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    roundRect(ctx, 0.5, 0.5, w - 1, h - 1, r);
    ctx.strokeStyle = white(0.12);
    ctx.lineWidth = 1;
    ctx.stroke();
    // Top highlight
    ctx.beginPath();
    ctx.moveTo(r, 1.5);
    ctx.lineTo(w - r, 1.5);
    ctx.strokeStyle = white(0.18);
    ctx.stroke();
  };

  // Header row: place on the left, app type on the right
  const header = (ctx, w, place, kind, fixed) => {
    text(ctx, place, 16, 30, 16, 700, fixed ? white(0.92) : white(0.7));
    if (kind) text(ctx, kind, w - 16, 30, 15, 400, white(fixed ? 0.55 : 0.35), "right");
  };

  // Soft accent bar behind a line that just changed in the payoff
  const highlight = (ctx, x, y, w, h) => {
    roundRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = css(pal.accent, 0.55);
    ctx.fill();
  };

  // Small filled pill (status). Never an accent border, only fills.
  const pill = (ctx, label, xRight, yBase, bg, fg) => {
    ctx.font = font(15, 700);
    const w = ctx.measureText(label).width + 20;
    roundRect(ctx, xRight - w, yBase - 16, w, 22, 11);
    ctx.fillStyle = bg;
    ctx.fill();
    text(ctx, label, xRight - w / 2, yBase, 15, 700, fg, "center");
    return w;
  };

  // A red status line with a dot, only ever on broken cards
  const errorLine = (ctx, label, x, y) => {
    ctx.beginPath();
    ctx.arc(x + 4, y - 5, 4, 0, Math.PI * 2);
    ctx.fillStyle = css(pal.error);
    ctx.fill();
    text(ctx, label, x + 14, y, 15, 700, css(pal.error));
  };

  // Label + value field rows (Access form)
  const field = (ctx, label, value, y, w, fixed) => {
    text(ctx, label, 16, y + 5, 15, 400, white(fixed ? 0.55 : 0.35));
    roundRect(ctx, 76, y - 12, w - 92, 23, 6);
    ctx.fillStyle = white(0.07);
    ctx.fill();
    if (value) text(ctx, value, 84, y + 5, 15, 600, white(0.9));
  };

  // ── Card contents, one function per card ──
  const CONTENT = {
    db: (ctx, w, h, state) => {
      if (state === "broken") {
        header(ctx, w, "Sydney", "Office PC", false);
        text(ctx, "jobs.accdb", 16, 68, 18, 700, white(0.85));
        text(ctx, "Shared from one PC", 16, 96, 15, 400, white(0.55));
        errorLine(ctx, "Last backup: never", 16, 128);
        return;
      }
      header(ctx, w, "Azure SQL", null, true);
      // Online dot
      ctx.beginPath();
      ctx.arc(w - 70, 25, 4, 0, Math.PI * 2);
      ctx.fillStyle = css(pal.glow);
      ctx.fill();
      text(ctx, "Online", w - 16, 30, 15, 700, css(pal.glow), "right");
      const rows = [
        ["Region", "Australia East"],
        ["Sign-in", "Entra ID + MFA"],
        ["Restore", "Up to 35 days"],
      ];
      rows.forEach(([k, v], i) => {
        text(ctx, k, 16, 62 + i * 25, 15, 400, white(0.55));
        text(ctx, v, 92, 62 + i * 25, 15, 600, white(0.9));
      });
      if (state === "live") {
        highlight(ctx, 10, h - 31, w - 20, 24);
        text(ctx, "Job #2417 · On site", 16, h - 14, 15, 700, white(1));
      } else {
        text(ctx, "Job #2417 · Booked", 16, h - 14, 15, 400, white(0.55));
      }
    },

    access: (ctx, w, h, state) => {
      const fixed = state !== "broken";
      header(ctx, w, "Melbourne", "Access", fixed);
      field(ctx, "Job", fixed ? "#2417" : "", 56, w, fixed);
      field(ctx, "Client", fixed ? "Ridge Builders" : "", 84, w, fixed);
      if (!fixed) {
        errorLine(ctx, "Can't reach Office PC", 16, 118);
        return;
      }
      text(ctx, "Status", 16, 117, 15, 400, white(0.55));
      if (state === "live") pill(ctx, "On site", w - 16, 117, css(pal.accent), white(1));
      else pill(ctx, "Booked", w - 16, 117, white(0.12), white(0.9));
    },

    desktop: (ctx, w, h, state) => {
      const fixed = state !== "broken";
      header(ctx, w, "Brisbane", "Desktop app", fixed);
      if (!fixed) {
        drawGlyph(ctx, "form", 14, 46, 20, white(0.45), 1.6);
        text(ctx, "jobs_v7_FINAL.xlsx", 40, 62, 15, 600, white(0.75));
        errorLine(ctx, "Emailed 3 weeks ago", 16, 92);
        // Faded, out-of-date chart
        [16, 26, 12, 20, 9].forEach((bh, i) => {
          ctx.fillStyle = white(0.1);
          ctx.fillRect(16 + i * 16, 122 - bh, 10, bh);
        });
        return;
      }
      text(ctx, "46", 16, 78, 32, 700, white(1));
      text(ctx, "jobs this week", 16, 98, 15, 400, white(0.55));
      // Live bar chart
      [22, 30, 18, 36, 28, 40].forEach((bh, i) => {
        ctx.fillStyle = css(pal.glow, i === 5 ? 0.95 : 0.45);
        ctx.fillRect(w - 82 + i * 11, 92 - bh, 7, bh);
      });
      if (state === "live") {
        highlight(ctx, 10, h - 29, w - 20, 23);
        text(ctx, "Job #2417", 16, h - 12, 15, 700, white(1));
        text(ctx, "On site", w - 16, h - 12, 15, 700, white(1), "right");
      } else {
        text(ctx, "Job #2417", 16, h - 12, 15, 600, white(0.85));
        text(ctx, "Booked", w - 16, h - 12, 15, 400, white(0.55), "right");
      }
    },

    web: (ctx, w, h, state) => {
      const fixed = state !== "broken";
      header(ctx, w, "Perth", "Customer portal", fixed);
      text(ctx, "Book a job", 16, 64, 18, 700, fixed ? white(1) : white(0.5));
      if (!fixed) {
        errorLine(ctx, "Phone bookings only", 16, 92);
        text(ctx, "Call 9 am to 5 pm", 16, 118, 15, 400, white(0.35));
        return;
      }
      text(ctx, "Ridge Builders", 16, 90, 15, 400, white(0.75));
      if (state === "live") {
        highlight(ctx, 10, h - 31, w - 20, 24);
        text(ctx, "Tech on site 9:32 am", 16, h - 14, 15, 700, white(1));
      } else {
        drawGlyph(ctx, "check", 14, h - 30, 18, css(pal.glow), 2.2);
        text(ctx, "#2417 confirmed", 38, h - 14, 15, 700, css(pal.glow));
      }
    },

    mobile: (ctx, w, h, state) => {
      const fixed = state !== "broken";
      // Phone screen inset inside the card
      roundRect(ctx, 9, 9, w - 18, h - 18, 10);
      ctx.fillStyle = white(0.05);
      ctx.fill();
      text(ctx, "Field team", w / 2, 36, 15, 700, fixed ? white(0.92) : white(0.7), "center");
      if (!fixed) {
        text(ctx, "No connection", w / 2, 86, 15, 700, css(pal.error), "center");
        text(ctx, "Paper job sheet", w / 2, 112, 15, 400, white(0.5), "center");
        return;
      }
      text(ctx, "Today", 20, 62, 15, 400, white(0.55));
      roundRect(ctx, 16, 70, w - 32, 52, 8);
      ctx.fillStyle = white(0.07);
      ctx.fill();
      text(ctx, "#2417 · 9:30", 24, 92, 15, 700, white(1));
      text(ctx, "Ridge Builders", 24, 113, 15, 400, white(0.75));
      // Big filled button (accent fill, never an accent border)
      roundRect(ctx, 16, h - 52, w - 32, 34, 8);
      ctx.fillStyle = state === "live" ? css(pal.accentDark) : css(pal.accent);
      ctx.fill();
      text(ctx, state === "live" ? "On site 9:32" : "Mark on site", w / 2, h - 29, 15, 700, white(1), "center");
    },
  };

  // One card state → canvas (includes a shadow margin of CARD_PAD all round)
  const card = (key, state) => {
    const c = CARDS.find((x) => x.key === key);
    const pad = CARD_PAD * DP;
    const w = c.w * DP;
    const h = c.h * DP;
    const s = makeSurface(w + pad * 2, h + pad * 2, scale);
    s.ctx.translate(pad, pad);
    frame(s.ctx, w, h);
    CONTENT[key](s.ctx, w, h, state);
    return s.canvas;
  };

  // Deliverable tile: accent gradient, white stroke glyph, bold white name that
  // steps down from 20 dp to 16 dp until it fits, wrapping rather than cutting
  const tile = (key, w, h) => {
    const t = TILES.find((x) => x.key === key);
    const wDp = w * DP;
    const hDp = h * DP;
    const s = makeSurface(wDp, hDp, scale);
    const ctx = s.ctx;
    roundRect(ctx, 0, 0, wDp, hDp, 12);
    const g = ctx.createLinearGradient(0, 0, wDp, hDp);
    g.addColorStop(0, css(pal.accent));
    g.addColorStop(1, css(pal.accentDark));
    ctx.fillStyle = g;
    ctx.fill();
    roundRect(ctx, 0.5, 0.5, wDp - 1, hDp - 1, 12);
    ctx.strokeStyle = white(0.12);
    ctx.stroke();
    drawGlyph(ctx, t.glyph, 11, hDp / 2 - 11, 22, white(1), 2);

    const x0 = 41;
    const maxW = wDp - x0 - 8;
    const words = t.name.split(" ");
    // Greedy wrap at a given size; returns the lines or null if a line overflows
    const wrap = (size, maxLines) => {
      ctx.font = font(size, 700);
      const lines = [];
      let line = "";
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width <= maxW) line = next;
        else {
          if (!line) return null;
          lines.push(line);
          line = word;
        }
      }
      lines.push(line);
      if (lines.some((l) => ctx.measureText(l).width > maxW)) return null;
      return lines.length <= maxLines ? lines : null;
    };
    let size = 20;
    let lines = null;
    for (; size >= 16 && !lines; size--) lines = wrap(size, 2);
    if (!lines) {
      size = 16;
      lines = wrap(16, 3) || [t.name];
    } else size++;
    const lh = size * 1.12;
    const top = hDp / 2 - (lines.length * lh) / 2 + size * 0.82;
    lines.forEach((l, i) => text(ctx, l, x0, top + i * lh, size, 700, white(1)));
    return s.canvas;
  };

  // All problem chips in one atlas. Returns the canvas and each chip's UV rect
  // (u0, v0, u1, v1) and world size.
  const chipAtlas = () => {
    const size = 17;
    const hDp = 32;
    const measure = makeSurface(1, 1, 1).ctx;
    measure.font = font(size, 700);
    const widths = CHIPS.map((c) => Math.ceil(measure.measureText(c.label).width) + 30);
    const atlasW = 512;
    // Shelf packing
    let x = 0;
    let y = 0;
    const pos = widths.map((w) => {
      if (x + w > atlasW) {
        x = 0;
        y += hDp + 6;
      }
      const p = [x, y];
      x += w + 6;
      return p;
    });
    const atlasH = y + hDp;
    const s = makeSurface(atlasW, atlasH, scale);
    const ctx = s.ctx;
    const rects = CHIPS.map((chip, i) => {
      const [cx, cy] = pos[i];
      const w = widths[i];
      roundRect(ctx, cx, cy, w, hDp, hDp / 2);
      ctx.fillStyle = css(pal.error);
      ctx.fill();
      // Small warning mark
      ctx.beginPath();
      ctx.arc(cx + 13, cy + hDp / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = white(0.9);
      ctx.fill();
      text(ctx, chip.label, cx + 21, cy + hDp / 2 + size * 0.35, size, 700, white(1));
      return {
        uv: [cx / atlasW, 1 - (cy + hDp) / atlasH, (cx + w) / atlasW, 1 - cy / atlasH],
        w: w / DP,
        h: hDp / DP,
      };
    });
    return { canvas: s.canvas, rects };
  };

  return { card, tile, chipAtlas };
}
