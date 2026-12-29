// /utils/excelScene/excelTextures.js
// Canvas 2D drawing for every surface in the Excel hero: the four workbooks
// (broken and fixed), the eight service tiles, the red chip atlas and the
// Microsoft 365 chip. Original UI drawn in code, no screenshots or Microsoft
// logos. Sizes are in design px (100 design px = 1 world unit); each canvas is
// drawn at `scale` × for crisp text. Nothing here imports three.js.

import { CARD, CHIP, CHIP_LABELS, GROUPS, HUB, TILE } from "./excelTimeline";

const MONO = '"Cascadia Mono", Consolas, "SFMono-Regular", Menlo, monospace';

// ── Canvas helpers ─────────────────────────────────────────────────────────
export const makeCanvas = (w, h, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx };
};

// Font string with the site font first and a sans-serif fallback chain
const font = (F, size, weight = 400) =>
  `${weight} ${size}px ${F}, "Segoe UI", Helvetica, Arial, sans-serif`;

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

const text = (
  ctx,
  str,
  x,
  y,
  { size = 15, weight = 400, color, align = "left", family },
) => {
  ctx.font = family || font(ctx.F, size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
  return ctx.measureText(str).width;
};

// Pill with text. style: "fill" (solid) or "line" (outline)
const pill = (ctx, str, x, y, { bg, fg, line = false, icon }) => {
  ctx.font = font(ctx.F, 15, 700);
  const iconW = icon ? 20 : 0;
  const w = ctx.measureText(str).width + 22 + iconW;
  roundRect(ctx, x, y, w, 26, 13);
  if (line) {
    ctx.strokeStyle = bg;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    ctx.fillStyle = bg;
    ctx.fill();
  }
  if (icon) glyph(ctx, icon, x + 10, y + 6, 14, fg, 1.8);
  text(ctx, str, x + 11 + iconW, y + 18, { size: 15, weight: 700, color: fg });
  return w;
};

// ── Original line glyphs ───────────────────────────────────────────────────
export const glyph = (ctx, name, x, y, s, color, lw = 2) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = (lw * 24) / s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  switch (name) {
    case "upgrade": // sheet with an up arrow
      ctx.roundRect(3, 2, 14, 20, 2);
      ctx.moveTo(7, 8);
      ctx.lineTo(13, 8);
      ctx.moveTo(7, 12);
      ctx.lineTo(11, 12);
      ctx.moveTo(19, 21);
      ctx.lineTo(19, 9);
      ctx.moveTo(15.5, 12.5);
      ctx.lineTo(19, 9);
      ctx.lineTo(22.5, 12.5);
      break;
    case "code": // angle brackets and slash
      ctx.moveTo(8, 6);
      ctx.lineTo(2, 12);
      ctx.lineTo(8, 18);
      ctx.moveTo(16, 6);
      ctx.lineTo(22, 12);
      ctx.lineTo(16, 18);
      ctx.moveTo(13.5, 4);
      ctx.lineTo(10.5, 20);
      break;
    case "cloud":
      ctx.moveTo(7, 19);
      ctx.lineTo(18, 19);
      ctx.arc(18, 14.5, 4.5, Math.PI / 2, -Math.PI / 2, true);
      ctx.arc(12.5, 10, 5.5, -0.15, Math.PI + 0.6, true);
      ctx.arc(7, 15, 4, -Math.PI / 2 - 0.3, Math.PI / 2, true);
      break;
    case "sites": // three linked nodes
      ctx.arc(12, 5.5, 3, 0, Math.PI * 2);
      ctx.moveTo(8, 18.5);
      ctx.arc(5, 18.5, 3, 0, Math.PI * 2);
      ctx.moveTo(22, 18.5);
      ctx.arc(19, 18.5, 3, 0, Math.PI * 2);
      ctx.moveTo(10.5, 8.2);
      ctx.lineTo(6.5, 15.8);
      ctx.moveTo(13.5, 8.2);
      ctx.lineTo(17.5, 15.8);
      ctx.moveTo(8, 18.5);
      ctx.lineTo(16, 18.5);
      break;
    case "funnel":
      ctx.moveTo(3, 4);
      ctx.lineTo(21, 4);
      ctx.lineTo(14, 12.5);
      ctx.lineTo(14, 19);
      ctx.lineTo(10, 21);
      ctx.lineTo(10, 12.5);
      ctx.closePath();
      break;
    case "database":
      ctx.ellipse(12, 5, 8, 3, 0, 0, Math.PI * 2);
      ctx.moveTo(4, 5);
      ctx.lineTo(4, 19);
      ctx.ellipse(12, 19, 8, 3, 0, Math.PI, 0, true);
      ctx.lineTo(20, 5);
      ctx.moveTo(4, 12);
      ctx.ellipse(12, 12, 8, 3, 0, Math.PI, 0, true);
      break;
    case "key":
      ctx.arc(7.5, 12, 4.5, 0, Math.PI * 2);
      ctx.moveTo(12, 12);
      ctx.lineTo(22, 12);
      ctx.moveTo(18, 12);
      ctx.lineTo(18, 16);
      ctx.moveTo(21, 12);
      ctx.lineTo(21, 15);
      break;
    case "tag":
      ctx.moveTo(3, 3);
      ctx.lineTo(12, 3);
      ctx.lineTo(21, 12);
      ctx.lineTo(12, 21);
      ctx.lineTo(3, 12);
      ctx.closePath();
      ctx.moveTo(9.5, 8);
      ctx.arc(8, 8, 1.5, 0, Math.PI * 2);
      break;
    case "tick":
      ctx.moveTo(4, 12.5);
      ctx.lineTo(9.5, 18);
      ctx.lineTo(20, 6.5);
      break;
    default:
      break;
  }
  ctx.stroke();
  ctx.restore();
};

// ── Workbook cards ─────────────────────────────────────────────────────────
const CW = CARD.w * 100; // 360
const CH = CARD.h * 100; // 270
const PANEL = { x: 18, y: 90, w: CW - 36, h: 112 };

// Raised dark surface: 1 px light border and 1 px top highlight, no fake chrome
const surface = (ctx, P, w, h, r) => {
  roundRect(ctx, 0.5, 0.5, w - 1, h - 1, r);
  ctx.fillStyle = P.surface;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(r, 1, w - r * 2, 1);
};

// Shared top of every card: sheet icon, file name and a row of pills
const header = (ctx, P, name, fixed, pills) => {
  roundRect(ctx, 18, 16, 22, 28, 3);
  ctx.fillStyle = fixed ? P.accent : "rgba(255,255,255,0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(18, 26);
  ctx.lineTo(40, 26);
  ctx.moveTo(18, 35);
  ctx.lineTo(40, 35);
  ctx.moveTo(29, 16);
  ctx.lineTo(29, 44);
  ctx.stroke();
  text(ctx, name, 52, 37, { size: 18, weight: 700, color: P.white });
  let x = 18;
  pills.forEach((p) => {
    x += pill(ctx, p.text, x, 52, p) + 8;
  });
};

const panel = (ctx, P) => {
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10);
  ctx.fillStyle = P.mid;
  ctx.fill();
};

const footer = (ctx, str, color) =>
  text(ctx, str, 18, 238, { size: 16, weight: 600, color });

// Label and value rows inside the panel
const rows = (ctx, P, list, valueColor, top = 116, gap = 26) => {
  list.forEach(([label, value], i) => {
    const y = top + i * gap;
    text(ctx, label, 32, y, { size: 15, color: "rgba(255,255,255,0.6)" });
    text(ctx, value, 122, y, { size: 15, weight: 700, color: valueColor });
  });
};

const red = (P) => ({ bg: P.error, fg: P.white });
const good = (P) => ({ bg: P.accent, fg: P.white });
const goodLine = (P) => ({
  bg: P.accentOnDark,
  fg: P.accentOnDark,
  line: true,
});

// One drawing function per workbook, each with a broken and fixed state
const CARD_ART = [
  // 0 · Upgrade: legacy .xls and 32-bit macros
  (ctx, P, fixed) => {
    const mono = (str, y, color = "rgba(255,255,255,0.88)") =>
      text(ctx, str, 32, y, { family: `400 15px ${MONO}`, color });
    if (!fixed) {
      header(ctx, P, "Pricing_Model.xls", false, [
        { text: "Compatibility Mode", ...red(P) },
      ]);
      panel(ctx, P);
      const w = mono("Declare Function GetTickCount _", 118);
      // Wavy red underline under the failing line
      ctx.strokeStyle = P.errorBorder;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = 124 + Math.sin(x / 2.2) * 1.4;
        if (x === 0) ctx.moveTo(32 + x, y);
        else ctx.lineTo(32 + x, y);
      }
      ctx.stroke();
      mono('    Lib "kernel32" () As Long', 142);
      pill(ctx, "Compile error: update for 64-bit", 30, 160, red(P));
      footer(ctx, "Rows: 65,536 of 65,536. Sheet full", P.errorBorder);
    } else {
      header(ctx, P, "Pricing_Model.xlsm", true, [
        { text: "Microsoft 365 · 64-bit", ...good(P) },
        { text: "Compiled", ...goodLine(P), icon: "tick" },
      ]);
      panel(ctx, P);
      const w = text(ctx, "Declare ", 32, 116, {
        family: `400 15px ${MONO}`,
        color: "rgba(255,255,255,0.88)",
      });
      const w2 = text(ctx, "PtrSafe", 32 + w, 116, {
        family: `700 15px ${MONO}`,
        color: P.accentOnDark,
      });
      text(ctx, " Function _", 32 + w + w2, 116, {
        family: `400 15px ${MONO}`,
        color: "rgba(255,255,255,0.88)",
      });
      mono("  GetTickCount64 _", 138);
      mono('  Lib "kernel32" () As LongLong', 160);
      mono("' Runs on 32 and 64-bit Office", 184, "rgba(255,255,255,0.5)");
      footer(ctx, "1,048,576 rows · Data Model ready", P.accentOnDark);
    }
  },

  // 1 · Migrate: shared-drive copies to one cloud workbook
  (ctx, P, fixed) => {
    if (!fixed) {
      header(ctx, P, "Budget_FINAL_v6.xlsx", false, [
        {
          text: "S:\\Finance",
          bg: "rgba(255,255,255,0.35)",
          fg: "rgba(255,255,255,0.8)",
          line: true,
        },
        { text: "Read-only", ...red(P) },
      ]);
      panel(ctx, P);
      const files = [
        ["Budget_FINAL_v6.xlsx", "9:14 am"],
        ["Budget_FINAL_v6 (Jo).xlsx", "Emailed"],
        ["Budget_v7_USE THIS.xlsx", "11:02 am"],
      ];
      files.forEach(([name, when], i) => {
        const y = 102 + i * 32;
        roundRect(ctx, 30, y + 2, 14, 18, 2);
        ctx.fillStyle = "rgba(255,255,255,0.3)";
        ctx.fill();
        text(ctx, name, 54, y + 16, {
          size: 15,
          color: "rgba(255,255,255,0.88)",
        });
        text(ctx, when, 330, y + 16, {
          size: 15,
          color: "rgba(255,255,255,0.55)",
          align: "right",
        });
      });
      footer(ctx, "Locked for editing by another user", P.errorBorder);
    } else {
      header(ctx, P, "Budget.xlsx", true, [
        { text: "Saved to SharePoint", ...good(P), icon: "cloud" },
        { text: "AutoSave on", ...goodLine(P) },
      ]);
      panel(ctx, P);
      // Mini grid with three people editing at once
      const gx = 30;
      const gy = 112;
      const cw = 60;
      const rh = 30;
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= 5; c += 1) {
        ctx.moveTo(gx + c * cw, gy);
        ctx.lineTo(gx + c * cw, gy + rh * 3);
      }
      for (let r = 0; r <= 3; r += 1) {
        ctx.moveTo(gx, gy + r * rh);
        ctx.lineTo(gx + cw * 5, gy + r * rh);
      }
      ctx.stroke();
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          roundRect(
            ctx,
            gx + c * cw + 10,
            gy + r * rh + 12,
            24 + ((r + c) % 3) * 8,
            6,
            3,
          );
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.fill();
        }
      }
      const people = [
        { name: "Jo", c: 1, r: 0, col: P.accentOnDark, ink: P.bg },
        { name: "Sam", c: 3, r: 1, col: P.white, ink: P.bg },
        { name: "Dan", c: 0, r: 2, col: P.accent, ink: P.white },
      ];
      people.forEach((p) => {
        const x = gx + p.c * cw;
        const y = gy + p.r * rh;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, cw - 2, rh - 2);
        ctx.font = font(ctx.F, 15, 700);
        const fw = ctx.measureText(p.name).width + 12;
        ctx.fillStyle = p.col;
        ctx.fillRect(x, y - 20, fw, 20);
        text(ctx, p.name, x + 6, y - 5, {
          size: 15,
          weight: 700,
          color: p.ink,
        });
      });
      footer(ctx, "3 editing now · version history on", P.accentOnDark);
    }
  },

  // 2 · Connect: fragile links to a secure Power Query source
  (ctx, P, fixed) => {
    if (!fixed) {
      header(ctx, P, "Sales_Report.xlsx", false, [
        { text: "2 links broken", ...red(P) },
      ]);
      panel(ctx, P);
      text(ctx, "fx", 32, 117, {
        size: 15,
        weight: 400,
        color: "rgba(255,255,255,0.5)",
        family: `italic 400 15px Georgia, serif`,
      });
      text(ctx, "=[Q3_Sales.xlsx]Data!C4", 56, 117, {
        family: `400 15px ${MONO}`,
        color: "rgba(255,255,255,0.88)",
      });
      const cells = [
        [30, 90, "#REF!", true],
        [126, 90, "#REF!", true],
        [222, 108, "1,240", false],
      ];
      cells.forEach(([x, w, v, bad]) => {
        ctx.fillStyle = bad ? "rgba(197,48,48,0.28)" : "rgba(255,255,255,0.06)";
        ctx.fillRect(x, 130, w, 28);
        if (bad) {
          ctx.fillStyle = P.error;
          ctx.beginPath();
          ctx.moveTo(x, 130);
          ctx.lineTo(x + 9, 130);
          ctx.lineTo(x, 139);
          ctx.fill();
        }
        text(ctx, v, x + w / 2, 149, {
          size: 15,
          weight: 700,
          color: bad ? P.errorBorder : "rgba(255,255,255,0.75)",
          align: "center",
        });
      });
      const lw = text(ctx, "Connection:", 32, 186, {
        size: 15,
        color: "rgba(255,255,255,0.6)",
      });
      text(ctx, "Pwd=Summer2019", 40 + lw, 186, {
        family: `700 15px ${MONO}`,
        color: P.errorBorder,
      });
      footer(ctx, "Update links? Source not found", P.errorBorder);
    } else {
      header(ctx, P, "Sales_Report.xlsx", true, [
        { text: "Power Query", ...good(P), icon: "funnel" },
        { text: "Refreshed 9:02 am", ...goodLine(P) },
      ]);
      panel(ctx, P);
      rows(
        ctx,
        P,
        [
          ["Source", "Azure SQL · Sales.Orders"],
          ["Sign-in", "Organisational account"],
          ["Transport", "Encrypted connection"],
        ],
        P.white,
        122,
        30,
      );
      footer(ctx, "2.4M rows · refreshes every hour", P.accentOnDark);
    }
  },

  // 3 · Secure: open file on a laptop to labelled, signed-in access
  (ctx, P, fixed) => {
    if (!fixed) {
      header(ctx, P, "Payroll_2026.xlsx", false, [
        { text: "Anyone with the link can edit", ...red(P) },
      ]);
      panel(ctx, P);
      rows(
        ctx,
        P,
        [
          ["Location", "Local laptop"],
          ["Access", "Everyone"],
          ["Sign-in", "None"],
          ["Activity", "Not recorded"],
        ],
        P.errorBorder,
      );
      footer(ctx, "No sensitivity label applied", P.errorBorder);
    } else {
      header(ctx, P, "Payroll_2026.xlsx", true, [
        { text: "Confidential", ...good(P), icon: "tag" },
        { text: "MFA verified", ...goodLine(P), icon: "tick" },
      ]);
      panel(ctx, P);
      rows(
        ctx,
        P,
        [
          ["Location", "SharePoint · Finance"],
          ["Can edit", "Finance team"],
          ["Can view", "Managers only"],
          ["Activity", "Audit log on"],
        ],
        P.white,
      );
      footer(ctx, "Protected by Microsoft Entra ID", P.accentOnDark);
    }
  },
];

export const drawCard = (index, fixed, P, F, scale) => {
  const { canvas, ctx } = makeCanvas(CW, CH, scale);
  ctx.F = F;
  surface(ctx, P, CW, CH, 18);
  CARD_ART[index](ctx, P, fixed);
  return canvas;
};

// ── Service tiles ──────────────────────────────────────────────────────────
const TW = TILE.w * 100; // 150
const TH = TILE.h * 100; // 120

// Wrap into at most two lines, shrinking the font until every line fits
const fitName = (ctx, F, name, maxW) => {
  for (let size = 22; size >= 17; size -= 1) {
    ctx.font = font(F, size, 700);
    const words = name.split(" ");
    const lines = [];
    let line = "";
    words.forEach((w) => {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width <= maxW || !line) line = test;
      else {
        lines.push(line);
        line = w;
      }
    });
    lines.push(line);
    const fits =
      lines.length <= 2 && lines.every((l) => ctx.measureText(l).width <= maxW);
    if (fits) return { size, lines };
  }
  return { size: 17, lines: [name] };
};

export const drawTile = (tile, P, F, scale) => {
  const { canvas, ctx } = makeCanvas(TW, TH, scale);
  ctx.F = F;
  roundRect(ctx, 0.5, 0.5, TW - 1, TH - 1, 14);
  ctx.fillStyle = P.accent;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(14, 1, TW - 28, 1);
  glyph(ctx, tile.glyph, 14, 14, 30, P.white, 2.2);
  text(ctx, GROUPS[tile.card], TW - 14, 30, {
    size: 15,
    weight: 700,
    color: "rgba(255,255,255,0.75)",
    align: "right",
  });
  const { size, lines } = fitName(ctx, F, tile.name, TW - 28);
  const lh = size + 3;
  lines.forEach((line, i) => {
    text(ctx, line, 14, TH - 16 - (lines.length - 1 - i) * lh, {
      size,
      weight: 700,
      color: P.white,
    });
  });
  return canvas;
};

// ── Red chip atlas: 3 columns × 4 rows, one row per workbook ───────────────
export const ATLAS = { cols: 3, rows: 4 };
const AW = CHIP.w * 100; // 180
const AH = CHIP.h * 100; // 34

export const drawChipAtlas = (P, F, scale) => {
  const { canvas, ctx } = makeCanvas(AW * ATLAS.cols, AH * ATLAS.rows, scale);
  ctx.F = F;
  CHIP_LABELS.forEach((labels, r) => {
    labels.forEach((label, c) => {
      ctx.font = font(F, 15, 700);
      const w = Math.min(AW - 4, ctx.measureText(label).width + 24);
      const x = c * AW + (AW - w) / 2;
      const y = r * AH + 3;
      roundRect(ctx, x, y, w, AH - 6, (AH - 6) / 2);
      ctx.fillStyle = P.error;
      ctx.fill();
      text(ctx, label, c * AW + AW / 2, y + 19.5, {
        size: 15,
        weight: 700,
        color: P.white,
        align: "center",
      });
    });
  });
  return canvas;
};

// ── Microsoft 365 chip (the small centre) ──────────────────────────────────
const HW = HUB.w * 100; // 210
const HH = HUB.h * 100; // 70

export const drawHub = (P, F, scale) => {
  const { canvas, ctx } = makeCanvas(HW, HH, scale);
  ctx.F = F;
  roundRect(ctx, 0.5, 0.5, HW - 1, HH - 1, HH / 2);
  ctx.fillStyle = P.surface;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(35, HH / 2, 22, 0, Math.PI * 2);
  ctx.fillStyle = P.accent;
  ctx.fill();
  glyph(ctx, "cloud", 23, HH / 2 - 12, 24, P.white, 2.2);
  text(ctx, "Microsoft 365", 68, 31, { size: 18, weight: 700, color: P.white });
  text(ctx, "One secure source", 68, 52, {
    size: 15,
    color: "rgba(255,255,255,0.7)",
  });
  return canvas;
};
