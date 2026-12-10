// app/services/microsoft-word/corporate-global-template-solution/(heroScene)/globalTemplateTextures.js
// Canvas 2D drawing for every surface in the hero: the report page (broken
// and fixed), the tracing slips, the sibling entity reports, the deliverable
// tiles and the chip atlas. All UI is original and drawn in code.
// Paper-led palette: light paper surfaces on the dark stage, $accent as ink.
// Every colour comes from the palette read off the hero's --gt-* custom
// properties, so nothing here hard-codes a hex value.

// Shared sizes and content from the timeline (plain module, no three.js)
import { PAGE, TILE, CHIP_H, SLIP_PAD, SLIP_TAB, REGIONS, TILES, CHIPS, SIBLINGS } from "./globalTemplateTimeline";

export const DP = 100; // design px per world unit

// A canvas sized in dp, drawn at `scale` device px per dp
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wDp * scale);
  canvas.height = Math.round(hDp * scale);
  const ctx = canvas.getContext("2d");
  return { canvas, ctx, wDp, hDp, scale };
};

// Clear and reset the transform so 1 unit = 1 dp
const begin = (s) => {
  s.ctx.setTransform(1, 0, 0, 1, 0, 0);
  s.ctx.clearRect(0, 0, s.canvas.width, s.canvas.height);
  s.ctx.setTransform(s.scale, 0, 0, s.scale, 0, 0);
  return s.ctx;
};

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// Stroke glyphs on a 24-unit box (SVG path data, so no icon fonts or images)
const GLYPHS = {
  layers: ["M12 3 21 8 12 13 3 8Z", "M3 12.5 12 17.5 21 12.5", "M3 16.5 12 21.5 21 16.5"],
  palette: [
    "M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.6-1.3.3-2.8 1.8-2.8H18a3 3 0 0 0 3-3C21 7 17 3 12 3Z",
    "M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01",
  ],
  paste: ["M8 4H6.5A1.5 1.5 0 0 0 5 5.5v14A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-14A1.5 1.5 0 0 0 17.5 4H16", "M9 2.5h6v3H9z", "M8.5 11h7M8.5 14.5h7M8.5 18h4"],
  lock: ["M6 11h12v10H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3", "M12 15v2.5"],
  table: ["M3.5 5h17v14h-17z", "M3.5 10h17M3.5 14.5h17M9.5 5v14"],
  pages: ["M8 3h10v14H8z", "M5 6v15h10", "M11 7.5h4M11 10.5h4"],
};

const drawGlyph = (ctx, name, x, y, size, color, width = 2) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = (width * 24) / size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  GLYPHS[name].forEach((d) => ctx.stroke(new Path2D(d)));
  ctx.restore();
};

// Fit text to a width by stepping the font size down, never below `min`
const fitFont = (ctx, text, weight, family, max, min, width) => {
  for (let s = max; s >= min; s -= 0.5) {
    ctx.font = `${weight} ${s}px ${family}`;
    if (ctx.measureText(text).width <= width) return s;
  }
  ctx.font = `${weight} ${min}px ${family}`;
  return min;
};

// ── Painter ─────────────────────────────────────────────────────────────────
// fonts: { sans, serif, mono } font-family strings. pal: CSS colour strings.
export const createPainter = ({ fonts, pal }) => {
  const sans = fonts.sans;
  const M = 22; // page side margin, dp
  const regionTop = (r) => REGIONS[r].top;

  // Page body text shared by both versions so the words never change
  const BODY = [
    "Revenue grew across all four entities,",
    "led by strong demand for Ridge Build",
    "projects in regional New South Wales.",
    "Every report now shares the same",
    "styles, colours and table layouts.",
  ];
  const ROWS = [
    ["Entity", "Staff", "Revenue"],
    ["Ridge Build", "142", "$18.4m"],
    ["Ridge Health", "96", "$11.2m"],
    ["Ridge Care", "58", "$6.9m"],
  ];

  // Plain paper background, identical in both page versions
  const paper = (ctx) => {
    ctx.fillStyle = pal.white;
    ctx.fillRect(0, 0, PAGE.w * DP, PAGE.h * DP);
  };

  // ── Fixed page: everything on-brand ───────────────────────────────────────
  const pageFixed = (s) => {
    const ctx = begin(s);
    const W = PAGE.w * DP;
    paper(ctx);

    // Head: brand band, title, Heading 1
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0, 0, W, 36);
    ctx.fillStyle = pal.white;
    ctx.font = `700 15px ${sans}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText("RIDGE GROUP", M, 24);
    // Simple ridge mark at the right of the band
    ctx.strokeStyle = pal.white;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(W - M - 30, 26);
    ctx.lineTo(W - M - 19, 12);
    ctx.lineTo(W - M - 11, 21);
    ctx.lineTo(W - M - 6, 15);
    ctx.lineTo(W - M, 26);
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.font = `700 26px ${sans}`;
    ctx.fillText("Annual Report 2026", M, 76);
    ctx.fillStyle = pal.accent;
    ctx.font = `700 18px ${sans}`;
    ctx.fillText("1. Our year in review", M, 112);

    // Body: Normal style, one font, one size, one colour
    ctx.fillStyle = pal.text;
    fitFont(ctx, BODY[0], 400, sans, 14.5, 13, W - M * 2);
    BODY.forEach((line, i) => ctx.fillText(line, M, regionTop(1) + 24 + i * 21));

    // Table: heading, branded header row, banded rows, right-aligned figures
    ctx.fillStyle = pal.ink;
    ctx.font = `700 16px ${sans}`;
    ctx.fillText("Entity results", M, regionTop(2) + 26);
    const tx = M;
    const tw = W - M * 2;
    const ty = regionTop(2) + 40;
    const rh = 24;
    ROWS.forEach((row, i) => {
      const y = ty + i * rh;
      if (i === 0) {
        ctx.fillStyle = pal.accent;
        ctx.fillRect(tx, y, tw, rh);
      } else if (i % 2 === 0) {
        ctx.fillStyle = pal.lightBg;
        ctx.fillRect(tx, y, tw, rh);
      }
      ctx.fillStyle = i === 0 ? pal.white : pal.textPrimary;
      ctx.font = `${i === 0 ? 700 : 400} 14px ${sans}`;
      ctx.textAlign = "left";
      ctx.fillText(row[0], tx + 10, y + 16.5);
      ctx.textAlign = "right";
      ctx.fillText(row[1], tx + tw * 0.66, y + 16.5);
      ctx.fillText(row[2], tx + tw - 10, y + 16.5);
      ctx.textAlign = "left";
    });
    ctx.fillStyle = pal.line;
    ctx.fillRect(tx, ty + rh * ROWS.length, tw, 1.5);
  };

  // ── Broken page: pasted mess in every region ──────────────────────────────
  const pageBroken = (s) => {
    const ctx = begin(s);
    const W = PAGE.w * DP;
    paper(ctx);
    ctx.textBaseline = "alphabetic";

    // Head: no brand band, an old stretched logo box, off-brand title and
    // a pasted heading in a typewriter font
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.grey;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(M, 10, 92, 30);
    ctx.setLineDash([]);
    ctx.fillStyle = pal.grey;
    ctx.font = `700 13px ${fonts.serif}`;
    ctx.fillText("OLD LOGO", M + 12, 30);

    ctx.fillStyle = pal.success;
    ctx.font = `italic 400 25px ${fonts.serif}`;
    ctx.fillText("Annual report 2026", M + 8, 78);
    ctx.fillStyle = pal.error;
    ctx.font = `700 16px ${fonts.mono}`;
    ctx.fillText("1. OUR YEAR IN REVIEW", M - 4, 114);
    ctx.fillRect(M - 4, 118, 214, 1.5);

    // Body: every line pasted from somewhere else
    const top = regionTop(1);
    const styles = [
      { font: `400 15px ${fonts.serif}`, color: pal.body, x: M },
      { font: `400 13px ${fonts.mono}`, color: pal.textPrimary, x: M + 10 },
      { font: `700 16.5px ${fonts.serif}`, color: pal.body, x: M - 6, mark: true },
      { font: `400 14px ${sans}`, color: pal.success, x: M + 26 },
      { font: `400 11.5px ${fonts.serif}`, color: pal.grey, x: M },
    ];
    BODY.forEach((line, i) => {
      const st = styles[i];
      ctx.font = st.font;
      const y = top + 24 + i * 21;
      if (st.mark) {
        ctx.fillStyle = pal.errorBg;
        ctx.fillRect(st.x - 2, y - 15, Math.min(ctx.measureText(line).width + 4, W - st.x), 20);
      }
      ctx.fillStyle = st.color;
      ctx.fillText(line, st.x, y);
    });

    // Table: plain header, heavy uneven borders, alignment all over the place
    const t2 = regionTop(2);
    ctx.fillStyle = pal.body;
    ctx.font = `700 15px ${fonts.serif}`;
    ctx.fillText("entity results:", M, t2 + 26);
    const tx = M;
    const tw = W - M * 2;
    const ty = t2 + 40;
    const rh = 24;
    ctx.strokeStyle = pal.black;
    ROWS.forEach((row, i) => {
      const y = ty + i * rh;
      ctx.lineWidth = i % 2 ? 2.5 : 1;
      ctx.strokeRect(tx + (i === 2 ? 6 : 0), y, tw - (i === 2 ? 6 : 0), rh);
      ctx.fillStyle = pal.textPrimary;
      ctx.font = `${i === 0 ? "700" : "400"} 14px ${i % 2 ? fonts.serif : fonts.mono}`;
      ctx.textAlign = "center";
      ctx.fillText(row[0], tx + 62, y + 16.5);
      ctx.textAlign = "left";
      ctx.fillText(row[1], tx + tw * 0.5 + (i % 2) * 14, y + 16.5);
      ctx.textAlign = i === 3 ? "left" : "right";
      ctx.fillText(row[2], i === 3 ? tx + tw - 64 : tx + tw - 10, y + 16.5);
      ctx.textAlign = "left";
    });
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx + tw * 0.44, ty);
    ctx.lineTo(tx + tw * 0.44, ty + rh * ROWS.length);
    ctx.stroke();
  };

  // ── Tracing slip for one region ───────────────────────────────────────────
  // Translucent paper with dashed guide boxes where the styles belong, a
  // label tab sticking up from its top edge (so it never sits over the
  // region's text), and registration crosshairs at the paper's left and
  // right middles.
  const SLIP_LABELS = ["Heading styles", "Normal style", "Table style"];
  const slip = (s, r) => {
    const ctx = begin(s);
    const W = s.wDp;
    const tab = SLIP_TAB * DP;
    const H = s.hDp - tab; // paper height below the tab strip
    const pad = SLIP_PAD * DP;
    ctx.translate(0, tab);
    // Tracing paper: a faint cool tint over whatever is underneath
    ctx.fillStyle = pal.accentOnDarkA12;
    roundRect(ctx, pad * 0.4, 4, W - pad * 0.8, H - 8, 6);
    ctx.fill();
    ctx.strokeStyle = pal.white35;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Guide boxes (page coordinates offset by the overhang)
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.4;
    const top = REGIONS[r].top;
    const gy = (y) => y - top + pad * 0.6;
    const gx = (x) => x + pad;
    const guides =
      r === 0
        ? [[0, 0, 300, 36], [M - 4, 52, 250, 32], [M - 4, 94, 210, 24]]
        : r === 1
          ? [[M - 4, top + 8, 262, 104]]
          : [[M - 4, top + 8, 160, 24], [M - 4, top + 38, 262, 100]];
    guides.forEach(([x, y, w, h]) => ctx.strokeRect(gx(x), gy(y), w, h));
    ctx.setLineDash([]);

    // Label tab: accent fill, white text (fill, never an accent border)
    ctx.font = `700 13px ${sans}`;
    const label = SLIP_LABELS[r];
    const lw = ctx.measureText(label).width + 18;
    ctx.fillStyle = pal.accent;
    roundRect(ctx, W - pad - lw - 6, -tab + 2, lw, 22, 11);
    ctx.fill();
    ctx.fillStyle = pal.white;
    ctx.fillText(label, W - pad - lw + 3, -tab + 17);

    // Registration crosshairs
    const cross = (x, y) => {
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.moveTo(x - 11, y);
      ctx.lineTo(x + 11, y);
      ctx.moveTo(x, y - 11);
      ctx.lineTo(x, y + 11);
      ctx.stroke();
    };
    cross(W * 0.05, H / 2);
    cross(W * 0.95, H / 2);
  };

  // ── Sibling entity report in its own colour theme ─────────────────────────
  const sibling = (s, k) => {
    const ctx = begin(s);
    const W = PAGE.w * DP;
    const theme = pal[SIBLINGS[k].theme];
    paper(ctx);
    ctx.fillStyle = theme;
    ctx.fillRect(0, 0, W, 36);
    ctx.fillStyle = SIBLINGS[k].theme === "accentOnDark" ? pal.ink : pal.white;
    ctx.font = `700 15px ${sans}`;
    ctx.fillText(SIBLINGS[k].name.toUpperCase(), M, 24);
    // Title and text blocks as quiet bars
    ctx.fillStyle = pal.ink;
    ctx.font = `700 24px ${sans}`;
    ctx.fillText("Annual Report 2026", M, 76);
    ctx.fillStyle = theme;
    ctx.fillRect(M, 98, 170, 12);
    ctx.fillStyle = pal.line;
    for (let i = 0; i < 5; i++) ctx.fillRect(M, 150 + i * 21, i === 4 ? 150 : 256, 8);
    ctx.fillStyle = theme;
    ctx.fillRect(M, 296, 256, 24);
    ctx.fillStyle = pal.lightBg;
    ctx.fillRect(M, 344, 256, 24);
  };

  // ── Deliverable tile ──────────────────────────────────────────────────────
  // Accent gradient, white stroke glyph, bold white name inside the tile.
  // The name steps from 20 dp down to 16 dp on one line, then wraps onto
  // two lines rather than being cut off. A soft contact shadow is baked into
  // the padding around the tile.
  const TILE_PAD = 12;
  const tile = (s, j) => {
    const ctx = begin(s);
    const w = TILE.w * DP;
    const h = TILE.h * DP;
    const x = TILE_PAD;
    const y = TILE_PAD;
    ctx.save();
    ctx.shadowColor = pal.shadow;
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, pal.accent);
    g.addColorStop(1, pal.accentDark);
    ctx.fillStyle = g;
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.restore();
    // 1 px top highlight
    ctx.fillStyle = pal.white18;
    ctx.fillRect(x + 12, y + 1, w - 24, 1);

    drawGlyph(ctx, TILES[j].glyph, x + 12, y + h / 2 - 13, 26, pal.white, 2);

    const tx = x + 48;
    const room = w - 48 - 10;
    const name = TILES[j].name;
    ctx.fillStyle = pal.white;
    ctx.textBaseline = "middle";
    const one = fitFont(ctx, name, 700, sans, 20, 16, room);
    if (ctx.measureText(name).width <= room) {
      ctx.fillText(name, tx, y + h / 2 + 1);
    } else {
      const words = name.split(" ");
      const lines = [words.slice(0, -1).join(" "), words[words.length - 1]];
      const size = Math.max(
        16,
        Math.min(...lines.map((l) => fitFont(ctx, l, 700, sans, 20, 15, room))),
      );
      ctx.font = `700 ${size}px ${sans}`;
      ctx.fillText(lines[0], tx, y + h / 2 - size * 0.55);
      ctx.fillText(lines[1], tx, y + h / 2 + size * 0.6);
    }
    ctx.textBaseline = "alphabetic";
    return one;
  };
  const tileSize = () => ({ wDp: TILE.w * DP + TILE_PAD * 2, hDp: TILE.h * DP + TILE_PAD * 2 });

  // ── Chip atlas ────────────────────────────────────────────────────────────
  // One texture for every problem chip; returns each chip's cell (uv) and
  // world width so the scene can size its quad and pick its sub-rectangle.
  const CELL_W = 220;
  const CELL_H = CHIP_H * DP + 6;
  const atlasSize = () => ({ wDp: CELL_W, hDp: CELL_H * CHIPS.length });
  const chipAtlas = (s) => {
    const ctx = begin(s);
    const h = CHIP_H * DP;
    return CHIPS.map((chip, i) => {
      const y = i * CELL_H + 3;
      ctx.font = `700 15px ${sans}`;
      const w = Math.min(CELL_W - 4, ctx.measureText(chip.label).width + 40);
      ctx.fillStyle = pal.error;
      roundRect(ctx, 2, y, w, h, h / 2);
      ctx.fill();
      // Warning mark: a small white "!" in a ring
      ctx.strokeStyle = pal.white;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(17, y + h / 2, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = pal.white;
      ctx.fillRect(16.2, y + h / 2 - 4, 1.6, 4.5);
      ctx.fillRect(16.2, y + h / 2 + 2, 1.6, 1.6);
      ctx.textBaseline = "middle";
      ctx.fillText(chip.label, 30, y + h / 2 + 1);
      ctx.textBaseline = "alphabetic";
      // uv rect (flipY: v runs bottom-up)
      const u0 = 2 / CELL_W;
      const du = w / CELL_W;
      const total = CELL_H * CHIPS.length;
      const dv = h / total;
      const v0 = 1 - (y + h) / total;
      return { uv: [u0, v0, du, dv], w: w / DP };
    });
  };

  const slipSize = (r) => ({
    wDp: (PAGE.w + SLIP_PAD * 2) * DP,
    hDp: REGIONS[r].bottom - REGIONS[r].top + SLIP_PAD * DP * 1.2 + SLIP_TAB * DP,
  });

  return { pageFixed, pageBroken, slip, slipSize, sibling, tile, tileSize, chipAtlas, atlasSize };
};
