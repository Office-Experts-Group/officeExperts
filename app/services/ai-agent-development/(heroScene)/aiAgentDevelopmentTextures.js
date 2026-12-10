// app/services/ai-agent-development/(heroScene)/aiAgentDevelopmentTextures.js
// Canvas 2D drawing for every surface in the AI agent development hero.
//
// All UI is original and drawn in code: paper application pages, dark support
// cards, the review summary, the sign-off stamp, one chip atlas and one tile
// atlas. Colours come from the palette the scene reads off the hero's
// --ag-* custom properties (globals.scss tokens), never from hex in here.
// 100 design px (dp) = 1 world unit; surfaces render at 2× (1.5× compact).

// Page geometry shared with the timeline so rows, badges and threads line up
import { PAGE_DP, POLICY_DP } from "./aiAgentDevelopmentTimeline";

export const DP = 100;

// ── Surfaces ─────────────────────────────────────────────────────────────────
// A canvas sized for wDp × hDp plus `pad` on every side (room for the contact
// shadow). The context is pre-transformed so (0, 0) is the card's top-left.
export const makeSurface = (wDp, hDp, scale, pad = 0) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((wDp + pad * 2) * scale);
  canvas.height = Math.ceil((hDp + pad * 2) * scale);
  const ctx = canvas.getContext("2d");
  return { canvas, ctx, wDp, hDp, pad, scale };
};

const begin = (s) => {
  const { ctx, canvas, scale, pad } = s;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, pad * scale, pad * scale);
  return ctx;
};

// ── Small drawing helpers ────────────────────────────────────────────────────
const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// Glyphs: stroke paths on a 24-unit box (no icon fonts, no images)
const GLYPHS = {
  research: "M16 10a6 6 0 1 1-12 0a6 6 0 1 1 12 0M14.5 14.5L20 20",
  policy: "M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6zM8.5 12l2.5 2.5l4.5-5",
  review: "M4 5h16v14H4zM4 10h16M10 10v9M13 14.5h4",
  report: "M7 3h7l4 4v14H7zM14 3v4h4M9.5 12h6M9.5 15.5h6M9.5 9h3",
  audit: "M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h7",
  tick: "M5 12.5l4.5 4.5L19 7.5",
};
const glyphCache = {};
const glyphPath = (name) => (glyphCache[name] ||= new Path2D(GLYPHS[name]));

const drawGlyph = (ctx, name, x, y, size, color, width = 2) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = (width * 24) / size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(glyphPath(name));
  ctx.restore();
};

// ── Painter ──────────────────────────────────────────────────────────────────
// Returns the draw functions bound to the site font and palette.
export const createPainter = ({ family, pal }) => {
  const font = (weight, size) => `${weight} ${size}px ${family}`;

  // Normalises any CSS colour to rgba() with a new alpha, using the canvas
  // parser so tokens work whatever format Sass emitted them in
  const probe = document.createElement("canvas").getContext("2d");
  const withAlpha = (color, a) => {
    probe.fillStyle = "#000";
    probe.fillStyle = color;
    const c = probe.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
    if (c.startsWith("#")) {
      const n = parseInt(c.slice(1), 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    }
    const [r, g, b, a0 = 1] = c.match(/[\d.]+/g).map(Number);
    return `rgba(${r}, ${g}, ${b}, ${a0 * a})`;
  };

  // Draws one line. With maxW it steps the size down (never below 15 dp) and,
  // as a last resort, lets fillText condense it, so nothing is ever clipped.
  const text = (ctx, str, x, y, { size = 17, weight = 400, color = pal.ink, align = "left", spacing = 0, maxW } = {}) => {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
    let s = size;
    ctx.font = font(weight, s);
    while (maxW && s > Math.min(15, size) && ctx.measureText(str).width > maxW) {
      s -= 1;
      ctx.font = font(weight, s);
    }
    if (maxW) ctx.fillText(str, x, y, maxW);
    else ctx.fillText(str, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  };

  // Largest size (from..to) at which `str` fits maxW on one or two lines
  const fitLines = (ctx, str, maxW, from, to, weight) => {
    for (let size = from; size >= to; size--) {
      ctx.font = font(weight, size);
      if (ctx.measureText(str).width <= maxW) return { size, lines: [str] };
      const words = str.split(" ");
      for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(" ");
        const b = words.slice(i).join(" ");
        if (ctx.measureText(a).width <= maxW && ctx.measureText(b).width <= maxW) return { size, lines: [a, b] };
      }
    }
    return { size: to, lines: str.split(" ").slice(0, 2) };
  };

  // Soft contact shadow under a card, tinted from the stage colour
  const shadow = (ctx, w, h, r) => {
    ctx.save();
    ctx.shadowColor = withAlpha(pal.bg, 0.85);
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    roundRect(ctx, 0, 0, w, h, r);
    ctx.fillStyle = pal.bg;
    ctx.fill();
    ctx.restore();
  };

  // Light "paper" surface floating on the dark stage (paper-led palette)
  const paper = (ctx, w, h, r = 8) => {
    shadow(ctx, w, h, r);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal.white);
    g.addColorStop(1, pal.paper);
    roundRect(ctx, 0, 0, w, h, r);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  // Raised dark card: surface → mid gradient, 1px light border, top highlight
  const darkCard = (ctx, w, h, r = 8) => {
    shadow(ctx, w, h, r);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal.surface);
    g.addColorStop(1, pal.mid);
    roundRect(ctx, 0, 0, w, h, r);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = pal.white12;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r, 0.75);
    ctx.lineTo(w - r, 0.75);
    ctx.strokeStyle = pal.white18;
    ctx.stroke();
  };

  const divider = (ctx, x0, x1, y) => {
    ctx.beginPath();
    ctx.moveTo(x0, y + 0.5);
    ctx.lineTo(x1, y + 0.5);
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  // Reference badge: accent disc with a white number, scaled by k (snaps in)
  const badge = (ctx, x, y, label, k, r = PAGE_DP.badgeR) => {
    if (k <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.globalAlpha *= Math.min(1, k);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    text(ctx, label, 0, 0.5, { size: 15, weight: 700, color: pal.white, align: "center" });
    ctx.restore();
  };

  // Red problem mark ("?" in an error disc). Red exists only while broken.
  const problem = (ctx, x, y, alpha) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = pal.error;
    ctx.fill();
    text(ctx, "?", x, y + 0.5, { size: 15, weight: 700, color: pal.white, align: "center" });
    ctx.restore();
  };

  // Hollow "not yet checked" mark for rows that aren't flagged red
  const pending = (ctx, x, y, alpha) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = pal.muted;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  };

  const tick = (ctx, x, y, k) => {
    if (k <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, k);
    drawGlyph(ctx, "tick", x - 9, y - 9, 18, pal.accent, 2.4);
    ctx.restore();
  };

  // Header block shared by the three application pages
  const pageHeader = (ctx, label, title, sub) => {
    const { pad, w } = PAGE_DP;
    const maxW = w - pad * 2;
    text(ctx, label, pad, 28, { size: 15, weight: 700, color: pal.muted, spacing: 1.2, maxW });
    text(ctx, title, pad, 56, { size: 22, weight: 700, color: pal.ink, maxW });
    text(ctx, sub, pad, 80, { size: 16, color: pal.text2, maxW });
    divider(ctx, pad, w - pad, 98);
  };

  // Placeholder lines for the parts of a page the story doesn't visit
  const placeholderLines = (ctx, y0, widths) => {
    widths.forEach((w, i) => {
      const y = y0 + i * 22;
      roundRect(ctx, PAGE_DP.pad, y - 4, 10, 12, 2);
      ctx.fillStyle = pal.line;
      ctx.fill();
      roundRect(ctx, PAGE_DP.pad + 18, y - 1, w, 6, 3);
      ctx.fill();
    });
  };

  // Room for a row label before the tick
  const ROW_LABEL_W = PAGE_DP.tickX - 11 - PAGE_DP.pad - 6;

  const rowSeparators = (ctx, count) => {
    for (let i = 0; i < count; i++) {
      divider(ctx, PAGE_DP.pad, PAGE_DP.w - PAGE_DP.pad, PAGE_DP.rows[i] + PAGE_DP.rowH / 2);
    }
  };

  // ── Application pages ──────────────────────────────────────────────────────
  // ui.rows[i] is 0 (broken) → 1 (fixed, may overshoot while snapping)
  const pageApplicant = (ctx, ui) => {
    pageHeader(ctx, "APPLICATION", "Coastline Solar", "Pty Ltd · A$1,850,000");
    ["ABN active, 2016", "Directors clear", "Press coverage"].forEach((label, i) => {
      const y = PAGE_DP.rows[i];
      const k = ui.rows[i];
      text(ctx, label, PAGE_DP.pad, y, { size: 17, maxW: ROW_LABEL_W });
      problem(ctx, PAGE_DP.badgeX, y, 1 - Math.min(1, k * 2.5));
      tick(ctx, PAGE_DP.tickX, y, k);
      badge(ctx, PAGE_DP.badgeX, y, String(i + 1), k);
    });
    rowSeparators(ctx, 3);
    text(ctx, "DOCUMENTS", PAGE_DP.pad, 250, { size: 15, weight: 700, color: pal.muted, spacing: 1.2 });
    placeholderLines(ctx, 276, [150, 118, 168]);
  };

  const pagePolicy = (ctx, ui) => {
    pageHeader(ctx, "COMPLIANCE", "Policy checks", "Policy v3.2 · 4 clauses");
    const labels = ["4.1 Eligible sector", "4.2 Track record", "4.3 Related party", "5.1 Exposure limit"];
    const flagged = [false, true, true, false];
    labels.forEach((label, i) => {
      const y = PAGE_DP.rows[i];
      const k = ui.rows[i];
      text(ctx, label, PAGE_DP.pad, y, { size: 17, maxW: ROW_LABEL_W });
      const fade = 1 - Math.min(1, k * 2.5);
      if (flagged[i]) problem(ctx, PAGE_DP.badgeX, y, fade);
      else pending(ctx, PAGE_DP.badgeX, y, fade);
      tick(ctx, PAGE_DP.tickX, y, k);
      badge(ctx, PAGE_DP.badgeX, y, String(i + 4), k);
    });
    rowSeparators(ctx, 4);
    placeholderLines(ctx, 290, [160, 124]);
  };

  // Financials: values are right-aligned; the cash figure scrambles to the
  // reconciled value. Badges only (no ticks) to leave room for the numbers.
  const pageFinancials = (ctx, ui) => {
    pageHeader(ctx, "FINANCIALS", "FY2026 accounts", "Coastline Solar · A$");
    const rows = [
      ["Revenue", "4,212,000"],
      ["Expenses", "3,688,000"],
      ["Net profit", "524,000"],
      ["Cash", "611,400"],
    ];
    const valueX = PAGE_DP.badgeX - PAGE_DP.badgeR - 8;
    rows.forEach(([label, value], i) => {
      const y = PAGE_DP.rows[i];
      const k = ui.rows[i];
      text(ctx, label, PAGE_DP.pad, y, { size: 17, maxW: 86 });
      if (i === 3) {
        // Broken: wrong figure in red with a wavy underline
        let shown = "716,400";
        let color = pal.error;
        if (ui.scr >= 1) {
          shown = value;
          color = pal.ink;
        } else if (ui.scr > 0) {
          // Digits scramble and settle left to right on the final value
          shown = value.replace(/\d/g, (d, idx) =>
            idx / value.length < ui.scr ? d : String(Math.floor(((Math.sin(ui.seed * 91.7 + idx * 13.1) + 1) / 2) * 10) % 10),
          );
          color = pal.accent;
        }
        text(ctx, shown, valueX, y, { size: 17, weight: 700, color, align: "right" });
        if (ui.scr < 1) {
          ctx.save();
          ctx.globalAlpha = 1 - ui.scr;
          ctx.beginPath();
          for (let x = valueX - 62; x <= valueX; x += 2) {
            const yy = y + 12 + Math.sin(x * 0.7) * 1.4;
            if (x === valueX - 62) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
          }
          ctx.strokeStyle = pal.error;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
        }
      } else {
        text(ctx, value, valueX, y, { size: 17, color: pal.ink, align: "right" });
      }
      if (i >= 2) {
        problem(ctx, PAGE_DP.badgeX, y, 1 - Math.min(1, k * 2.5));
        badge(ctx, PAGE_DP.badgeX, y, String(i + 6), k);
      }
    });
    rowSeparators(ctx, 4);
    placeholderLines(ctx, 290, [140, 170]);
  };

  const page = (s, index, ui) => {
    const ctx = begin(s);
    paper(ctx, s.wDp, s.hDp, 8);
    [pageApplicant, pagePolicy, pageFinancials][index](ctx, ui);
  };

  // ── Support cards (dark) ───────────────────────────────────────────────────
  // A small accent dot fills in on the right once a thread lands
  const linkDot = (ctx, x, y, k) => {
    if (k <= 0.01) return;
    ctx.beginPath();
    ctx.arc(x, y, 5 * Math.min(1.2, k), 0, Math.PI * 2);
    ctx.fillStyle = pal.accentOnDark;
    ctx.fill();
  };

  const SOURCE_LABELS = ["ABN Lookup", "News item", "Website"];
  const source = (s, k, ui) => {
    const ctx = begin(s);
    darkCard(ctx, s.wDp, s.hDp, 7);
    text(ctx, SOURCE_LABELS[k], 12, s.hDp / 2 + 0.5, { size: 16, weight: 700, color: pal.white90, maxW: s.wDp - 38 });
    linkDot(ctx, s.wDp - 14, s.hDp / 2, ui.link);
  };

  const POLICY_ROWS = ["4.1 Sector", "4.2 History", "4.3 Parties", "5.1 Exposure"];
  const policy = (s, ui) => {
    const ctx = begin(s);
    darkCard(ctx, s.wDp, s.hDp, 8);
    text(ctx, "Your policy v3.2", 12, 17, { size: 16, weight: 700, color: pal.white, maxW: s.wDp - 24 });
    POLICY_DP.rows.forEach((y, i) => {
      const k = Math.min(1, ui.rows[i]);
      if (k > 0.01) {
        roundRect(ctx, 6, y - 15, s.wDp - 12, 30, 5);
        ctx.fillStyle = withAlpha(pal.accent, 0.75 * k);
        ctx.fill();
      }
      text(ctx, POLICY_ROWS[i], 12, y + 0.5, { size: 16, color: k > 0.5 ? pal.white : pal.white75, maxW: s.wDp - 24 });
    });
  };

  const REF_LABELS = [
    ["P&L statement", "Page 3"],
    ["Bank statement", "Page 14"],
  ];
  const ref = (s, k, ui) => {
    const ctx = begin(s);
    darkCard(ctx, s.wDp, s.hDp, 7);
    text(ctx, REF_LABELS[k][0], 12, 18, { size: 16, color: pal.white90, maxW: s.wDp - 38 });
    text(ctx, REF_LABELS[k][1], 12, 39, { size: 16, color: pal.white55, maxW: s.wDp - 38 });
    linkDot(ctx, s.wDp - 14, 18, ui.link);
  };

  // ── Review summary (paper) and stamp ───────────────────────────────────────
  const SUMMARY_ROWS = [
    ["Research: nothing adverse", "1–3"],
    ["Policy: 4 of 4 met", "4–7"],
    ["Figures: reconciled", "8–9"],
  ];
  const summary = (s, ui) => {
    const ctx = begin(s);
    const w = s.wDp;
    paper(ctx, w, s.hDp, 10);
    text(ctx, "REVIEW SUMMARY", 16, 24, { size: 17, weight: 700, color: pal.accent, spacing: 1, maxW: w - 32 });
    text(ctx, "Coastline Solar Pty Ltd", 16, 50, { size: 20, weight: 700, color: pal.ink, maxW: w - 32 });
    divider(ctx, 16, w - 16, 66);
    // Rows write in one after another (the report agent at work)
    SUMMARY_ROWS.forEach(([label, refs], i) => {
      const a = Math.min(1, Math.max(0, ui.write * 3 - i));
      if (a <= 0) return;
      const y = 90 + i * 26;
      ctx.save();
      ctx.globalAlpha = a;
      text(ctx, label, 16, y, { size: 17, maxW: w - 16 - 58 - 10 });
      roundRect(ctx, w - 58, y - 11, 42, 22, 11);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      text(ctx, refs, w - 37, y + 0.5, { size: 15, weight: 700, color: pal.white, align: "center" });
      ctx.restore();
    });
    divider(ctx, 16, w - 16, 158);
    text(ctx, "Ready in ~90 min", 16, 180, { size: 17, color: pal.text2, maxW: w - 16 - 110 - 10 });
    // Approve button: darkens and settles a pixel when pressed
    const pressed = ui.press;
    roundRect(ctx, w - 110, 165 + pressed, 94, 30, 6);
    ctx.fillStyle = pressed > 0.5 ? pal.accentDark : pal.accent;
    ctx.fill();
    text(ctx, "Approve", w - 63, 180.5 + pressed, { size: 17, weight: 700, color: pal.white, align: "center" });
  };

  const stamp = (s) => {
    const ctx = begin(s);
    shadow(ctx, s.wDp, s.hDp, 8);
    roundRect(ctx, 0, 0, s.wDp, s.hDp, 8);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.strokeStyle = pal.white12;
    ctx.lineWidth = 1;
    ctx.stroke();
    drawGlyph(ctx, "tick", 11, s.hDp / 2 - 10, 20, pal.white, 2.6);
    text(ctx, "Approved", 37, s.hDp / 2 + 0.5, { size: 17, weight: 700, color: pal.white, maxW: s.wDp - 46 });
  };

  // ── Atlases ────────────────────────────────────────────────────────────────
  // Packs items in one column; returns the canvas and, per item, its size in
  // dp (without padding) and UV rect (with padding) for the mesh shader.
  const atlas = (items, measure, draw, scale, pad) => {
    const sizes = items.map(measure);
    const colW = Math.max(...sizes.map((z) => z.w)) + pad * 2;
    const totalH = sizes.reduce((sum, z) => sum + z.h + pad * 2, 0);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(colW * scale);
    canvas.height = Math.ceil(totalH * scale);
    const ctx = canvas.getContext("2d");
    let y = 0;
    const rects = items.map((item, i) => {
      const z = sizes[i];
      ctx.setTransform(scale, 0, 0, scale, pad * scale, (y + pad) * scale);
      draw(ctx, item, z);
      // three.js flips canvas textures vertically, so v counts from the bottom
      const rect = {
        wDp: z.w,
        hDp: z.h,
        pad,
        uv: [0, 1 - (y + z.h + pad * 2) / totalH, (z.w + pad * 2) / colW, (z.h + pad * 2) / totalH],
      };
      y += z.h + pad * 2;
      return rect;
    });
    return { canvas, rects };
  };

  // Red problem chips: 18 dp bold white on the error token
  const chipAtlas = (labels, scale) => {
    const m = probe;
    return atlas(
      labels,
      (label) => {
        m.font = font(700, 18);
        return { w: Math.ceil(m.measureText(label).width) + 28, h: 38 };
      },
      (ctx, label, z) => {
        shadow(ctx, z.w, z.h, z.h / 2);
        roundRect(ctx, 0, 0, z.w, z.h, z.h / 2);
        ctx.fillStyle = pal.error;
        ctx.fill();
        text(ctx, label, z.w / 2, z.h / 2 + 0.5, { size: 18, weight: 700, color: pal.white, align: "center" });
      },
      scale,
      10,
    );
  };

  // Deliverable tiles: accent gradient, white stroke glyph, bold white name
  // stepping down 20 → 16 dp and wrapping to two lines rather than clipping.
  // Every tile uses the size the longest name needs, so the set reads evenly.
  const tileAtlas = (tiles, wDp, hDp, scale) => {
    const textX = 44;
    const maxW = wDp - textX - 10;
    const size = Math.min(...tiles.map((tile) => fitLines(probe, tile.label, maxW, 20, 16, 700).size));
    return atlas(
      tiles,
      () => ({ w: wDp, h: hDp }),
      (ctx, tile, z) => {
        shadow(ctx, z.w, z.h, 10);
        const g = ctx.createLinearGradient(0, 0, z.w, z.h);
        g.addColorStop(0, pal.accent);
        g.addColorStop(1, pal.accentDark);
        roundRect(ctx, 0, 0, z.w, z.h, 10);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = pal.white12;
        ctx.lineWidth = 1;
        ctx.stroke();
        drawGlyph(ctx, tile.glyph, 12, z.h / 2 - 11, 22, pal.white, 2);
        const fit = fitLines(ctx, tile.label, maxW, size, 16, 700);
        const lh = fit.size * 1.12;
        fit.lines.forEach((line, i) => {
          const y = z.h / 2 + (i - (fit.lines.length - 1) / 2) * lh + 0.5;
          text(ctx, line, textX, y, { size: fit.size, weight: 700, color: pal.white, maxW });
        });
      },
      scale,
      10,
    );
  };

  return { page, source, policy, ref, summary, stamp, chipAtlas, tileAtlas };
};
