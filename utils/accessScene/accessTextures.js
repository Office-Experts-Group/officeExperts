// /utils/accessScene/accessTextures.js
// Canvas 2D drawing for every surface in the Access hero: the three station
// cards, the nine service tiles, the red chips and the small Entra ID gate.
// All original UI drawn in code: no screenshots and no Microsoft logos.
//
// Sizes are in design px (100 dp = 1 world unit). Each surface is drawn at
// `scale` canvas px per dp (2 on desktop, 1.5 on compact screens) so text
// stays sharp in close-ups. Body text is never smaller than 15 dp.

import { clamp01, easeInOut, hash, snap } from "./accessTimeline";

export const DP = 100;

// ── Surfaces ────────────────────────────────────────────────────────────────
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wDp * scale);
  canvas.height = Math.round(hDp * scale);
  return { canvas, ctx: canvas.getContext("2d"), wDp, hDp, scale };
};

// Clear and set the dp → px transform
const begin = (s) => {
  const { ctx } = s;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, s.canvas.width, s.canvas.height);
  ctx.setTransform(s.scale, 0, 0, s.scale, 0, 0);
  ctx.textBaseline = "alphabetic";
  return ctx;
};

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// ── Painter: drawing functions bound to the site font and palette ───────────
// fonts = { sans, mono } font-family strings; pal = colours from --ah-* props.
export const createPainter = ({ fonts, pal }) => {
  const font = (size, weight = 400, mono = false) =>
    `${weight} ${size}px ${mono ? fonts.mono : fonts.sans}`;

  const text = (ctx, str, x, y, { size = 15, weight = 400, color = pal.text, align = "left", mono = false } = {}) => {
    ctx.font = font(size, weight, mono);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
  };

  const measure = (ctx, str, size, weight = 400) => {
    ctx.font = font(size, weight);
    return ctx.measureText(str).width;
  };

  // ── Glyphs (stroke icons, drawn in a size × size box) ──
  const glyph = (ctx, name, x, y, size, color, lineWidth = 1.6) => {
    const s = size / 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth / s;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    switch (name) {
      case "table":
        ctx.roundRect(2, 4, 20, 16, 2.5);
        ctx.moveTo(2, 9.5);
        ctx.lineTo(22, 9.5);
        ctx.moveTo(2, 15);
        ctx.lineTo(22, 15);
        ctx.moveTo(9, 9.5);
        ctx.lineTo(9, 20);
        break;
      case "drive":
        ctx.roundRect(3, 7, 18, 10, 2.5);
        ctx.moveTo(7, 12);
        ctx.lineTo(11, 12);
        ctx.moveTo(17, 12);
        ctx.arc(16.5, 12, 0.6, 0, Math.PI * 2);
        break;
      case "cloud":
        ctx.moveTo(7, 19);
        ctx.bezierCurveTo(2, 19, 2, 12, 7, 12);
        ctx.bezierCurveTo(7.5, 6, 16, 5, 17.5, 10.5);
        ctx.bezierCurveTo(22.5, 10.5, 22.5, 19, 17.5, 19);
        ctx.closePath();
        break;
      case "cloudUp":
        ctx.moveTo(7, 19);
        ctx.bezierCurveTo(2, 19, 2, 12, 7, 12);
        ctx.bezierCurveTo(7.5, 6, 16, 5, 17.5, 10.5);
        ctx.bezierCurveTo(22.5, 10.5, 22.5, 19, 17.5, 19);
        ctx.moveTo(12, 20);
        ctx.lineTo(12, 12.5);
        ctx.moveTo(9, 15);
        ctx.lineTo(12, 12);
        ctx.lineTo(15, 15);
        break;
      case "key":
        ctx.arc(8, 12, 4.5, 0, Math.PI * 2);
        ctx.moveTo(12.5, 12);
        ctx.lineTo(21, 12);
        ctx.moveTo(18, 12);
        ctx.lineTo(18, 15.5);
        ctx.moveTo(21, 12);
        ctx.lineTo(21, 15);
        break;
      case "shield":
        ctx.moveTo(12, 3);
        ctx.lineTo(20, 6);
        ctx.lineTo(20, 12);
        ctx.bezierCurveTo(20, 17, 16, 20, 12, 21.5);
        ctx.bezierCurveTo(8, 20, 4, 17, 4, 12);
        ctx.lineTo(4, 6);
        ctx.closePath();
        ctx.moveTo(8.5, 12);
        ctx.lineTo(11, 14.5);
        ctx.lineTo(15.5, 9.5);
        break;
      case "lock":
        ctx.roundRect(5, 10.5, 14, 10.5, 2.5);
        ctx.moveTo(8, 10.5);
        ctx.lineTo(8, 7.5);
        ctx.arc(12, 7.5, 4, Math.PI, 0);
        ctx.lineTo(16, 10.5);
        ctx.moveTo(12, 14.5);
        ctx.lineTo(12, 17);
        break;
      case "link":
        ctx.moveTo(10, 14);
        ctx.lineTo(14, 10);
        ctx.moveTo(8.5, 11.5);
        ctx.lineTo(6.5, 13.5);
        ctx.arc(9, 16, 3.5, Math.PI * 1.25, Math.PI * 0.25, true);
        ctx.moveTo(15.5, 12.5);
        ctx.lineTo(17.5, 10.5);
        ctx.arc(15, 8, 3.5, Math.PI * 0.25, Math.PI * 1.25, true);
        break;
      case "upgrade":
        ctx.roundRect(3, 3, 18, 18, 4);
        ctx.moveTo(12, 17);
        ctx.lineTo(12, 7.5);
        ctx.moveTo(8, 11);
        ctx.lineTo(12, 7);
        ctx.lineTo(16, 11);
        break;
      case "chip":
        ctx.roundRect(6, 6, 12, 12, 2);
        for (let i = 0; i < 3; i += 1) {
          const p = 9 + i * 3;
          ctx.moveTo(p, 2.5);
          ctx.lineTo(p, 6);
          ctx.moveTo(p, 18);
          ctx.lineTo(p, 21.5);
          ctx.moveTo(2.5, p);
          ctx.lineTo(6, p);
          ctx.moveTo(18, p);
          ctx.lineTo(21.5, p);
        }
        break;
      case "code":
        ctx.moveTo(8, 7);
        ctx.lineTo(3, 12);
        ctx.lineTo(8, 17);
        ctx.moveTo(16, 7);
        ctx.lineTo(21, 12);
        ctx.lineTo(16, 17);
        ctx.moveTo(13.5, 5.5);
        ctx.lineTo(10.5, 18.5);
        break;
      case "split":
        ctx.roundRect(2.5, 5, 8, 14, 2);
        ctx.roundRect(13.5, 5, 8, 14, 2);
        ctx.moveTo(5, 9);
        ctx.lineTo(8, 9);
        ctx.moveTo(5, 12);
        ctx.lineTo(8, 12);
        ctx.moveTo(16, 9);
        ctx.lineTo(19, 9);
        ctx.moveTo(16, 12);
        ctx.lineTo(19, 12);
        ctx.moveTo(16, 15);
        ctx.lineTo(19, 15);
        break;
      case "cylinder":
        ctx.ellipse(12, 6, 8, 3, 0, 0, Math.PI * 2);
        ctx.moveTo(4, 6);
        ctx.lineTo(4, 18);
        ctx.ellipse(12, 18, 8, 3, 0, Math.PI, 0, true);
        ctx.lineTo(20, 6);
        ctx.moveTo(4, 12);
        ctx.ellipse(12, 12, 8, 3, 0, Math.PI, 0, true);
        break;
      case "person":
        ctx.arc(10, 8, 4, 0, Math.PI * 2);
        ctx.moveTo(3, 20);
        ctx.bezierCurveTo(3.5, 15, 6.5, 13.5, 10, 13.5);
        ctx.bezierCurveTo(11.5, 13.5, 12.8, 13.8, 14, 14.4);
        ctx.moveTo(18.5, 14.5);
        ctx.arc(17.5, 14.5, 2.2, 0, Math.PI * 2);
        ctx.moveTo(17.5, 16.7);
        ctx.lineTo(17.5, 21.5);
        ctx.moveTo(17.5, 19.5);
        ctx.lineTo(19.5, 19.5);
        break;
      case "tick":
        ctx.moveTo(5, 12.5);
        ctx.lineTo(10, 17.5);
        ctx.lineTo(19.5, 7);
        break;
      case "cross":
        ctx.moveTo(6.5, 6.5);
        ctx.lineTo(17.5, 17.5);
        ctx.moveTo(17.5, 6.5);
        ctx.lineTo(6.5, 17.5);
        break;
      case "warn":
        ctx.moveTo(12, 3.5);
        ctx.lineTo(21.5, 20);
        ctx.lineTo(2.5, 20);
        ctx.closePath();
        ctx.moveTo(12, 9.5);
        ctx.lineTo(12, 14);
        ctx.moveTo(12, 17);
        ctx.lineTo(12, 17.2);
        break;
      default:
        break;
    }
    ctx.stroke();
    ctx.restore();
  };

  // ── Shared pieces ──
  const cardBase = (ctx, w, h) => {
    rr(ctx, 0.5, 0.5, w - 1, h - 1, 14);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal.surface);
    g.addColorStop(1, pal.mid);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    // 1 dp top highlight
    ctx.beginPath();
    ctx.moveTo(16, 1.5);
    ctx.lineTo(w - 16, 1.5);
    ctx.strokeStyle = pal.lineStrong;
    ctx.stroke();
  };

  const rule = (ctx, x0, x1, y) => {
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.strokeStyle = pal.hairline;
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  // Pill drawn right-aligned to `right`; red only for broken states
  const pill = (ctx, label, right, y, tone) => {
    const w = measure(ctx, label, 15, 700) + 22;
    rr(ctx, right - w, y, w, 26, 13);
    ctx.fillStyle = tone === "error" ? pal.error : pal.accentDeep;
    ctx.fill();
    text(ctx, label, right - w / 2, y + 18, { size: 15, weight: 700, color: pal.white, align: "center" });
  };

  // Card header: glyph, title and pill
  const header = (ctx, w, dy, { icon, iconColor, title, pillLabel, tone }) => {
    glyph(ctx, icon, 14, 12 + dy, 22, iconColor);
    text(ctx, title, 44, 30 + dy, { size: 18, weight: 700, color: pal.text });
    pill(ctx, pillLabel, w - 14, 10 + dy, tone);
  };

  // Rolls an old version up and out while the new one rolls in from below
  const roll = (ctx, rect, k, drawOld, drawNew) => {
    if (k <= 0) return drawOld(0);
    if (k >= 1) return drawNew(0);
    const e = easeInOut(k);
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.globalAlpha = 1 - e;
    drawOld(-e * rect.h);
    ctx.globalAlpha = e;
    drawNew((1 - e) * rect.h);
    ctx.restore();
    return undefined;
  };

  // Sequential sub-progress for item i of a roll that runs across `count` items
  const stagger = (k, i, count) => clamp01((k - (i * 0.66) / (count - 1)) / 0.34);

  const gauge = (ctx, x, y, w, fill, color) => {
    rr(ctx, x, y, w, 7, 3.5);
    ctx.fillStyle = pal.hairline;
    ctx.fill();
    rr(ctx, x, y, Math.max(7, w * fill), 7, 3.5);
    ctx.fillStyle = color;
    ctx.fill();
  };

  // ── Station 1: the Access database ──
  const drawAccess = (s, ui) => {
    const ctx = begin(s);
    const { wDp: w, hDp: h } = s;
    cardBase(ctx, w, h);

    // Header: file name and version (rolls on upgrade)
    roll(
      ctx,
      { x: 0, y: 2, w, h: 44 },
      stagger(ui.up, 0, 4),
      (dy) => header(ctx, w, dy, { icon: "table", iconColor: pal.muted, title: "Jobs.mdb", pillLabel: "Access 2003", tone: "error" }),
      (dy) => header(ctx, w, dy, { icon: "table", iconColor: pal.accent, title: "Jobs.accdb", pillLabel: "Microsoft 365", tone: "ok" }),
    );
    rule(ctx, 12, w - 12, 46);

    // Datasheet
    const cols = [34, 102, 236];
    ["Job", "Customer", "Status"].forEach((label, c) =>
      text(ctx, label, cols[c], 66, { size: 15, weight: 700, color: pal.muted }),
    );
    const rows = [
      ["J-2041", "Harbour Cafe", "Open"],
      ["J-2042", "Ridge Builders", "Booked"],
      ["J-2043", "Bay Plumbing", "Quote"],
    ];
    rows.forEach((row, r) => {
      const top = 72 + r * 23;
      const base = top + 17;
      rule(ctx, 12, w - 12, top);
      text(ctx, row[0], cols[0], base, { color: pal.textSoft });
      text(ctx, row[1], cols[1], base, { color: pal.textSoft });

      // Row selector: linked-table glyph once the data has lifted to Azure SQL
      const selector = (dy) => {
        if (ui.links[r]) glyph(ctx, "link", 12, top + 3 + dy, 17, pal.accent);
        else {
          rr(ctx, 16, top + 8 + dy, 8, 8, 2);
          ctx.fillStyle = pal.faint;
          ctx.fill();
        }
      };

      if (r === 1) {
        // The locked record: red until the upgrade fixes it
        roll(
          ctx,
          { x: 0, y: top + 1, w, h: 22 },
          stagger(ui.up, 1, 4),
          (dy) => {
            glyph(ctx, "lock", 12, top + 3 + dy, 17, pal.errorSoft);
            text(ctx, "Locked", cols[2], base + dy, { color: pal.errorSoft, weight: 700 });
          },
          (dy) => {
            selector(dy);
            text(ctx, row[2], cols[2], base + dy, { color: pal.textSoft });
          },
        );
      } else {
        selector(0);
        text(ctx, row[2], cols[2], base, { color: pal.textSoft });
      }
    });

    // VBA strip: 32-bit API declaration → PtrSafe for 64-bit
    rr(ctx, 12, 146, w - 24, 30, 8);
    ctx.fillStyle = pal.bg;
    ctx.fill();
    roll(
      ctx,
      { x: 12, y: 146, w: w - 24, h: 30 },
      stagger(ui.up, 2, 4),
      (dy) => {
        text(ctx, "Declare Function GetUser", 22, 166 + dy, { size: 15, mono: true, color: pal.errorSoft });
        glyph(ctx, "cross", w - 40, 150 + dy, 22, pal.errorSoft, 2);
      },
      (dy) => {
        text(ctx, "Declare PtrSafe Function", 22, 166 + dy, { size: 15, mono: true, color: pal.textSoft });
        glyph(ctx, "tick", w - 40, 150 + dy, 22, pal.accent, 2);
      },
    );

    // Footer: file size (red near the 2 GB limit) → compacted → front end only
    const footer = (dy, label, color, fill, barColor) => {
      text(ctx, label, 16, 199 + dy, { color });
      gauge(ctx, 196, 190 + dy, w - 212, fill, barColor);
    };
    const footRect = { x: 0, y: 180, w, h: 28 };
    if (ui.frontEnd > 0) {
      roll(
        ctx,
        footRect,
        ui.frontEnd,
        (dy) => footer(dy, "Compacted to 1.2 GB", pal.textSoft, 0.6, pal.accent),
        (dy) => footer(dy, "Front end only, 38 MB", pal.textSoft, 0.03, pal.accent),
      );
    } else {
      roll(
        ctx,
        footRect,
        stagger(ui.up, 3, 4),
        (dy) => footer(dy, "1.96 GB of 2 GB", pal.errorSoft, 0.98, pal.error),
        (dy) => footer(dy, "Compacted to 1.2 GB", pal.textSoft, 0.6, pal.accent),
      );
    }
  };

  // ── Station 2: Azure SQL (backups on a USB drive until the lift) ──
  const drawCloud = (s, ui) => {
    const ctx = begin(s);
    const { wDp: w } = s;
    cardBase(ctx, w, s.hDp);

    roll(
      ctx,
      { x: 0, y: 2, w, h: 44 },
      ui.head,
      (dy) => header(ctx, w, dy, { icon: "drive", iconColor: pal.muted, title: "Backups", pillLabel: "USB drive", tone: "error" }),
      (dy) => header(ctx, w, dy, { icon: "cloud", iconColor: pal.accent, title: "Azure SQL", pillLabel: "Australia East", tone: "ok" }),
    );
    rule(ctx, 12, w - 12, 46);

    const tables = [
      ["Customers", 12480],
      ["Jobs", 86215],
      ["Invoices", 41902],
      ["Staff", 64],
    ];
    const legacy = ["Last copy: 47 days ago", "Restore never tested"];

    tables.forEach(([name, count], r) => {
      const top = 54 + r * 29;
      const k = ui.rows[r];

      // Before the swap: the broken backup story
      if (ui.head < 1 && r < 2) {
        ctx.save();
        ctx.globalAlpha = 1 - ui.head;
        glyph(ctx, "warn", 14, top + 3, 19, pal.errorSoft);
        text(ctx, legacy[r], 44, top + 18, { color: pal.errorSoft, weight: 700 });
        ctx.restore();
      }

      // Empty slot waiting for data
      if (k < 1 && (ui.head > 0 || r >= 2)) {
        ctx.save();
        ctx.globalAlpha = r < 2 ? ui.head : 1;
        ctx.setLineDash([4, 4]);
        rr(ctx, 12.5, top + 0.5, w - 25, 25, 7);
        ctx.strokeStyle = pal.line;
        ctx.stroke();
        ctx.restore();
      }

      // Rows arrive with the slabs: digits scramble, then settle
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha = clamp01(k * 3);
        rr(ctx, 12, top, w - 24, 26, 7);
        ctx.fillStyle = k < 1 ? pal.accentTint : pal.hairline;
        ctx.fill();
        glyph(ctx, "table", 20, top + 4, 18, pal.accent);
        text(ctx, name, 46, top + 18, { color: pal.text });
        const final = count.toLocaleString("en-AU");
        const shown =
          k >= 1
            ? final
            : final.replace(/\d/g, (d, i) => String(Math.abs(Math.floor(hash(i * 7 + Math.floor(k * 24) * 13) * 10)) % 10));
        text(ctx, shown, w - 22, top + 18, { color: pal.accent, weight: 700, align: "right" });
        ctx.restore();
      }
    });

    roll(
      ctx,
      { x: 0, y: 176, w, h: 32 },
      ui.foot,
      (dy) => {
        glyph(ctx, "cross", 14, 182 + dy, 19, pal.errorSoft, 2);
        text(ctx, "No automatic backups", 42, 197 + dy, { color: pal.errorSoft, weight: 700 });
      },
      (dy) => {
        glyph(ctx, "tick", 14, 182 + dy, 19, pal.accent, 2);
        text(ctx, "Backed up automatically", 42, 197 + dy, { color: pal.textSoft });
      },
    );
  };

  // ── Station 3: secure connections across Microsoft 365 ──
  const drawSecure = (s, ui) => {
    const ctx = begin(s);
    const { wDp: w } = s;
    cardBase(ctx, w, s.hDp);

    roll(
      ctx,
      { x: 0, y: 2, w, h: 44 },
      ui.head,
      (dy) => header(ctx, w, dy, { icon: "key", iconColor: pal.muted, title: "Who can get in?", pillLabel: "Shared login", tone: "error" }),
      (dy) => header(ctx, w, dy, { icon: "shield", iconColor: pal.accent, title: "Secure access", pillLabel: "Entra ID", tone: "ok" }),
    );
    rule(ctx, 12, w - 12, 46);

    const legacy = ["Password stored in VBA", "Anyone on the network", "No record of changes"];
    const fixed = [
      ["Access front end", "14 users"],
      ["Excel", "Job costing"],
      ["Power BI", "Jobs dashboard"],
      ["Teams", "Job alerts"],
    ];

    fixed.forEach(([name, detail], r) => {
      const top = 54 + r * 29;
      const k = ui.locks[r];
      if (k <= 0) {
        if (r < 3) {
          glyph(ctx, "warn", 14, top + 3, 19, pal.errorSoft);
          text(ctx, legacy[r], 44, top + 18, { color: pal.errorSoft, weight: 700 });
        }
        return;
      }
      // Lock stamp: lands big, settles with one overshoot
      const sc = 2.1 - 1.1 * snap(k);
      ctx.save();
      ctx.globalAlpha = clamp01(k * 2.5);
      ctx.translate(23, top + 12);
      ctx.scale(sc, sc);
      glyph(ctx, "lock", -9.5, -10, 19, pal.accent, 1.8);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = clamp01((k - 0.3) * 2);
      text(ctx, name, 44, top + 18, { color: pal.text });
      text(ctx, detail, w - 16, top + 18, { color: pal.muted, align: "right" });
      ctx.restore();
    });

    roll(
      ctx,
      { x: 0, y: 176, w, h: 32 },
      ui.foot,
      (dy) => {
        glyph(ctx, "cross", 14, 182 + dy, 19, pal.errorSoft, 2);
        text(ctx, "No audit trail", 42, 197 + dy, { color: pal.errorSoft, weight: 700 });
      },
      (dy) => {
        glyph(ctx, "tick", 14, 182 + dy, 19, pal.accent, 2);
        text(ctx, "Audit log on, MFA required", 42, 197 + dy, { color: pal.textSoft });
      },
    );
  };

  // ── Service tile: accent fill, white glyph, bold name wrapped on two lines ──
  const wrap = (ctx, str, maxW, size) => {
    const words = str.split(" ");
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(ctx, next, size, 700) > maxW) {
        lines.push(line);
        line = word;
      } else line = next;
    });
    lines.push(line);
    return lines;
  };

  const drawTile = (s, tile) => {
    const ctx = begin(s);
    const { wDp: w, hDp: h } = s;
    rr(ctx, 0.5, 0.5, w - 1, h - 1, 14);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal.accentDeep);
    g.addColorStop(1, pal.accentDark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 1.5);
    ctx.lineTo(w - 16, 1.5);
    ctx.strokeStyle = pal.lineStrong;
    ctx.stroke();

    glyph(ctx, tile.glyph, 14, 13, 26, pal.white, 1.8);

    // Largest size (20 → 16 dp) where every line fits; long names wrap
    const maxW = w - 26;
    let size = 20;
    let lines = wrap(ctx, tile.name, maxW, size);
    while (size > 16 && lines.some((l) => measure(ctx, l, size, 700) > maxW)) {
      size -= 1;
      lines = wrap(ctx, tile.name, maxW, size);
    }
    const lh = size + 3;
    lines.forEach((l, i) => {
      text(ctx, l, 13, h - 14 - (lines.length - 1 - i) * lh, { size, weight: 700, color: pal.white });
    });
  };

  // ── Gate: the small centre chip between Azure SQL and Microsoft 365 ──
  const drawGate = (s) => {
    const ctx = begin(s);
    const { wDp: w, hDp: h } = s;
    rr(ctx, 0.5, 0.5, w - 1, h - 1, h / 2);
    ctx.fillStyle = pal.surface;
    ctx.fill();
    ctx.strokeStyle = pal.lineStrong;
    ctx.stroke();
    glyph(ctx, "lock", 14, h / 2 - 11, 22, pal.accent, 1.8);
    text(ctx, "Microsoft Entra ID", 44, 23, { size: 15, weight: 700, color: pal.text });
    text(ctx, "Signed in, MFA on", 44, 42, { size: 15, color: pal.muted });
  };

  // ── Chips: one atlas, one row per chip, soft drop shadow drawn in ──
  const CHIP_H = 40;
  const CHIP_PAD = 14;
  const chipWidth = (ctx, label) => measure(ctx, label, 19, 700) + 58;

  const drawChips = (labels, scale) => {
    const probe = makeSurface(1, 1, 1).ctx;
    const widths = labels.map((l) => chipWidth(probe, l));
    const atlasW = Math.ceil(Math.max(...widths) + CHIP_PAD * 2);
    const rowH = CHIP_H + CHIP_PAD * 2;
    const s = makeSurface(atlasW, rowH * labels.length, scale);
    const ctx = begin(s);

    const entries = labels.map((label, i) => {
      const cw = widths[i];
      const x = CHIP_PAD;
      const y = i * rowH + CHIP_PAD;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 10 * scale;
      ctx.shadowOffsetY = 3 * scale;
      rr(ctx, x, y, cw, CHIP_H, CHIP_H / 2);
      ctx.fillStyle = pal.error;
      ctx.fill();
      ctx.restore();
      glyph(ctx, "warn", x + 13, y + 9, 22, pal.white, 2);
      text(ctx, label, x + 44, y + 27, { size: 19, weight: 700, color: pal.white });
      // UVs (v from the bottom, as three.js expects) and world size incl. padding
      const u0 = (x - CHIP_PAD) / atlasW;
      const u1 = (x + cw + CHIP_PAD) / atlasW;
      const v1 = 1 - (y - CHIP_PAD) / s.hDp;
      const v0 = 1 - (y + CHIP_H + CHIP_PAD) / s.hDp;
      return { u0, u1, v0, v1, w: (cw + CHIP_PAD * 2) / DP, h: rowH / DP };
    });
    return { surface: s, entries };
  };

  return { drawAccess, drawCloud, drawSecure, drawTile, drawGate, drawChips };
};
