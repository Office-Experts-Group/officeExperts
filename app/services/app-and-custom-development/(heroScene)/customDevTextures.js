// app/services/app-and-custom-development/(heroScene)/customDevTextures.js
// Canvas 2D drawing for every surface in the custom development hero.
// 100 design px (dp) = 1 world unit. Each portal region (and the phone
// screen) is drawn four times into one atlas: legacy, blueprint, fixed and a
// fill-order map. The blueprint → build shader blends the four, so these
// textures never need redrawing while the animation plays.

// Sizes shared with the timeline, so canvas and world units always agree
import { TILE, CHIP_H, REGIONS, PHONE, FRAME } from "./customDevTimeline";

export const DP = 100;
const GUT = 4; // dp gutter around each atlas cell, stops neighbouring cells bleeding

// A canvas sized in design px, drawn at `scale` × resolution
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(wDp * scale);
  canvas.height = Math.ceil(hDp * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx };
};

// Rounded rectangle path
const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// Greedy word wrap
const wrap = (ctx, text, maxW) => {
  const lines = [];
  let line = "";
  text.split(" ").forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
};

// ── Glyphs: stroke paths on a 24-unit box ───────────────────────────────────
const GLYPHS = {
  webApp: (c) => {
    rr(c, 2, 4, 20, 16, 2.5);
    c.stroke();
    c.beginPath();
    c.moveTo(2, 8.5);
    c.lineTo(22, 8.5);
    c.moveTo(9.5, 11.5);
    c.lineTo(7, 14.25);
    c.lineTo(9.5, 17);
    c.moveTo(14.5, 11.5);
    c.lineTo(17, 14.25);
    c.lineTo(14.5, 17);
    c.stroke();
  },
  quoting: (c) => {
    rr(c, 5, 2, 14, 20, 2.5);
    c.stroke();
    rr(c, 8, 5, 8, 4, 1);
    c.stroke();
    [9, 12, 15].forEach((x) =>
      [13, 17].forEach((y) => {
        c.beginPath();
        c.arc(x, y, 0.9, 0, Math.PI * 2);
        c.fill();
      })
    );
  },
  api: (c) => {
    c.beginPath();
    c.arc(6, 12, 3, 0, Math.PI * 2);
    c.moveTo(21, 12);
    c.arc(18, 12, 3, 0, Math.PI * 2);
    c.moveTo(9, 12);
    c.lineTo(15, 12);
    c.moveTo(6, 9);
    c.lineTo(6, 4);
    c.moveTo(18, 15);
    c.lineTo(18, 20);
    c.stroke();
  },
  agent: (c) => {
    c.beginPath();
    c.moveTo(11, 4);
    c.lineTo(12.8, 10.2);
    c.lineTo(19, 12);
    c.lineTo(12.8, 13.8);
    c.lineTo(11, 20);
    c.lineTo(9.2, 13.8);
    c.lineTo(3, 12);
    c.lineTo(9.2, 10.2);
    c.closePath();
    c.moveTo(19, 3);
    c.lineTo(19, 7);
    c.moveTo(17, 5);
    c.lineTo(21, 5);
    c.stroke();
  },
  signIn: (c) => {
    rr(c, 5, 11, 14, 10, 2);
    c.stroke();
    c.beginPath();
    c.moveTo(8, 11);
    c.lineTo(8, 8);
    c.arc(12, 8, 4, Math.PI, 0);
    c.lineTo(16, 11);
    c.moveTo(12, 15);
    c.lineTo(12, 17);
    c.stroke();
  },
  check: (c) => {
    c.beginPath();
    c.moveTo(5, 12.5);
    c.lineTo(10, 17);
    c.lineTo(19, 7);
    c.stroke();
  },
};

// Draw a glyph at (x, y), `size` dp square
const glyph = (ctx, id, x, y, size, color) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  GLYPHS[id](ctx);
  ctx.restore();
};

// ── Region specs ────────────────────────────────────────────────────────────
// blocks: every UI element, in build order. The blueprint outlines them and
// the order map numbers them, so each fills in one after another.
// legacy / fixed: how the region looks before and after the fix.
// Sample data is fictional (Ridge Builders, Harbour Cafe), with en-AU values.
const SPECS = {
  form: {
    w: REGIONS.form.w * DP,
    h: REGIONS.form.h * DP,
    blocks: [
      { k: "text", x: 14, y: 14, w: 96, h: 18 },
      { k: "text", x: 14, y: 42, w: 50, h: 16 },
      { k: "box", x: 14, y: 60, w: 162, h: 30 },
      { k: "text", x: 14, y: 100, w: 62, h: 16 },
      { k: "box", x: 14, y: 118, w: 162, h: 30 },
      { k: "text", x: 14, y: 158, w: 70, h: 16 },
      { k: "text", x: 100, y: 158, w: 36, h: 16 },
      { k: "box", x: 14, y: 176, w: 76, h: 30 },
      { k: "box", x: 100, y: 176, w: 76, h: 30 },
      { k: "box", x: 14, y: 216, w: 162, h: 26 },
      { k: "box", x: 14, y: 250, w: 162, h: 32 },
    ],
    legacy: (c, p) => {
      p.legacyBg(c, 190, 294);
      p.text(c, "Quote form", 14, 28, { size: 16, weight: 700, color: p.css("white", 0.65) });
      p.text(c, "Client", 14, 55, p.label);
      p.oldBox(c, 17, 60, 162, 30);
      p.text(c, "harbour cafe", 24, 80, p.oldValue);
      p.text(c, "Job type", 14, 113, p.label);
      p.oldBox(c, 11, 119, 162, 30);
      p.text(c, "kitchen fitout", 18, 139, p.oldValue);
      p.text(c, "Area (m²)", 14, 171, p.label);
      p.text(c, "Rate", 100, 171, p.label);
      p.oldBox(c, 14, 178, 76, 30);
      p.text(c, "41", 21, 198, p.oldValue);
      p.oldBox(c, 102, 175, 76, 30);
      p.text(c, "Total", 14, 234, p.label);
      p.text(c, "#VALUE!", 176, 234, { weight: 700, color: p.css("error"), align: "right" });
      p.oldBox(c, 14, 250, 162, 32);
      p.text(c, "Submit", 95, 271, { ...p.oldValue, align: "center" });
    },
    fixed: (c, p) => {
      p.fixedBg(c, 190, 294);
      p.text(c, "New quote", 14, 28, { size: 17, weight: 700, color: p.css("white") });
      p.text(c, "Client", 14, 55, p.label);
      p.field(c, 14, 60, 162, 30, "Harbour Cafe");
      p.text(c, "Job type", 14, 113, p.label);
      p.field(c, 14, 118, 162, 30, "Kitchen fit-out");
      p.text(c, "Area (m²)", 14, 171, p.label);
      p.text(c, "Rate", 100, 171, p.label);
      p.field(c, 14, 176, 76, 30, "41");
      p.field(c, 100, 176, 76, 30, "$450");
      rr(c, 14, 216, 162, 26, 6);
      c.fillStyle = p.css("white", 0.05);
      c.fill();
      p.text(c, "Total", 22, 234, { color: p.css("white", 0.65) });
      p.text(c, "$18,450.00", 168, 234, { size: 16, weight: 700, color: p.css("accentOnDark"), align: "right" });
      p.button(c, 14, 250, 162, 32, "Send quote");
    },
  },

  data: {
    w: REGIONS.data.w * DP,
    h: REGIONS.data.h * DP,
    blocks: [
      { k: "text", x: 12, y: 12, w: 50, h: 18 },
      { k: "text", x: 12, y: 38, w: 247, h: 16 },
      { k: "box", x: 12, y: 58, w: 247, h: 24 },
      { k: "box", x: 12, y: 84, w: 247, h: 24 },
      { k: "box", x: 12, y: 110, w: 247, h: 24 },
    ],
    legacy: (c, p) => {
      p.legacyBg(c, 271, 138);
      p.text(c, "Jobs", 12, 26, { size: 16, weight: 700, color: p.css("white", 0.65) });
      p.text(c, "jobs_v3.xlsx", 259, 26, { color: p.css("white", 0.35), align: "right" });
      p.text(c, "Job", 20, 50, p.label);
      p.text(c, "Client", 68, 50, p.label);
      p.text(c, "Status", 190, 50, p.label);
      const bad = { weight: 700, color: p.css("error") };
      [
        ["J-214", "Harbour Cafe", "#REF!"],
        ["J-214", "Harbour Cafe", "?"],
        ["J-216", "Wattle Care", "Stale"],
      ].forEach(([job, client, status], i) => {
        const y = 58 + i * 26;
        c.strokeStyle = p.css("white", 0.12);
        c.lineWidth = 1;
        c.strokeRect(12.5, y + 0.5, 246, 23);
        p.text(c, job, 20, y + 17, p.oldValue);
        p.text(c, client, 68, y + 17, p.oldValue);
        p.text(c, status, 190, y + 17, bad);
      });
    },
    fixed: (c, p) => {
      p.fixedBg(c, 271, 138);
      p.text(c, "Jobs", 12, 26, { size: 17, weight: 700, color: p.css("white") });
      p.text(c, "All synced", 259, 26, { color: p.css("accentOnDark"), align: "right" });
      p.text(c, "Job", 20, 50, p.label);
      p.text(c, "Client", 68, 50, p.label);
      p.text(c, "Status", 190, 50, p.label);
      [
        ["J-214", "Harbour Cafe", "Synced"],
        ["J-215", "Coastal Dental", "Synced"],
        ["J-216", "Wattle Care", "AI added"],
      ].forEach(([job, client, status], i) => {
        const y = 58 + i * 26;
        rr(c, 12.5, y + 0.5, 246, 23, 5);
        c.fillStyle = p.css("white", 0.05);
        c.fill();
        c.strokeStyle = p.css("white", 0.12);
        c.lineWidth = 1;
        c.stroke();
        p.text(c, job, 20, y + 17, { color: p.css("white", 0.65) });
        p.text(c, client, 68, y + 17, { color: p.css("white", 0.88) });
        c.beginPath();
        c.arc(192, y + 12, 3.5, 0, Math.PI * 2);
        c.fillStyle = p.css("accentOnDark");
        c.fill();
        p.text(c, status, 200, y + 17, { color: p.css("white", 0.88) });
      });
    },
  },

  access: {
    w: REGIONS.access.w * DP,
    h: REGIONS.access.h * DP,
    blocks: [
      { k: "box", x: 12, y: 12, w: 122, h: 117 },
      { k: "circle", x: 24, y: 20, w: 30, h: 30 },
      { k: "text", x: 62, y: 28, w: 64, h: 18 },
      { k: "text", x: 24, y: 60, w: 90, h: 18 },
      { k: "text", x: 24, y: 82, w: 80, h: 18 },
      { k: "text", x: 24, y: 104, w: 100, h: 18 },
      { k: "box", x: 142, y: 12, w: 117, h: 117 },
      { k: "text", x: 154, y: 22, w: 72, h: 18 },
      { k: "text", x: 154, y: 46, w: 80, h: 34 },
      { k: "box", x: 154, y: 86, w: 93, h: 10 },
      { k: "text", x: 154, y: 104, w: 80, h: 18 },
    ],
    legacy: (c, p) => {
      p.legacyBg(c, 271, 141);
      p.oldPanel(c, 12, 12, 122, 117);
      p.text(c, "Log in", 24, 36, { size: 16, weight: 700, color: p.css("white", 0.65) });
      p.oldBox(c, 24, 46, 98, 20);
      p.oldBox(c, 24, 74, 98, 20);
      p.text(c, "IE 11 only", 24, 118, p.label);
      p.oldPanel(c, 142, 12, 117, 117);
      p.text(c, "Page load", 154, 36, p.label);
      p.text(c, "9.8 s", 154, 76, { size: 30, weight: 700, color: p.css("white", 0.65) });
      c.fillStyle = p.css("white", 0.35);
      c.fillRect(154, 88, 93, 8);
      p.text(c, "Desktop only", 154, 118, p.label);
    },
    fixed: (c, p) => {
      p.fixedBg(c, 271, 141);
      p.panel(c, 12, 12, 122, 117);
      const g = c.createLinearGradient(24, 20, 54, 50);
      g.addColorStop(0, p.css("accent"));
      g.addColorStop(1, p.css("accentDark"));
      c.beginPath();
      c.arc(39, 35, 15, 0, Math.PI * 2);
      c.fillStyle = g;
      c.fill();
      p.text(c, "KM", 39, 40.5, { weight: 700, color: p.css("white"), align: "center" });
      p.text(c, "Signed in", 62, 41, { color: p.css("white", 0.88) });
      p.text(c, "Ken Morris", 24, 74, { weight: 700, color: p.css("white") });
      p.text(c, "Estimator", 24, 96, p.label);
      p.text(c, "Single sign-on", 24, 118, { color: p.css("accentOnDark") });
      p.panel(c, 142, 12, 117, 117);
      p.text(c, "Page load", 154, 36, p.label);
      p.text(c, "0.9 s", 154, 76, { size: 30, weight: 700, color: p.css("accentOnDark") });
      rr(c, 154, 88, 93, 8, 4);
      c.fillStyle = p.css("white", 0.12);
      c.fill();
      rr(c, 154, 88, 12, 8, 4);
      c.fillStyle = p.css("accentOnDark");
      c.fill();
      p.text(c, "Any device", 154, 118, { color: p.css("white", 0.65) });
    },
  },

  // The phone in the payoff: same live result, mobile layout
  phone: {
    w: PHONE.screenW * DP,
    h: PHONE.screenH * DP,
    blocks: [
      { k: "text", x: 12, y: 14, w: 80, h: 18 },
      { k: "box", x: 8, y: 42, w: 107, h: 72 },
      { k: "box", x: 8, y: 124, w: 107, h: 26 },
      { k: "box", x: 8, y: 156, w: 107, h: 26 },
      { k: "box", x: 8, y: 188, w: 107, h: 26 },
    ],
    legacy: (c, p) => {
      // Screen off before the payoff
      rr(c, 0, 0, 123, 228, 12);
      c.fillStyle = p.css("bg");
      c.fill();
    },
    fixed: (c, p) => {
      rr(c, 0, 0, 123, 228, 12);
      c.fillStyle = p.css("bg");
      c.fill();
      p.text(c, "Job portal", 12, 28, { weight: 700, color: p.css("white") });
      p.panel(c, 8, 42, 107, 72);
      p.text(c, "Q-1042", 16, 62, p.label);
      p.text(c, "$18,450.00", 16, 84, { size: 16, weight: 700, color: p.css("accentOnDark") });
      p.text(c, "Quote sent", 16, 104, { color: p.css("white", 0.65) });
      ["J-214", "J-215", "J-216"].forEach((job, i) => {
        const y = 124 + i * 32;
        p.panel(c, 8, y, 107, 26);
        p.text(c, job, 16, y + 18, { color: p.css("white", 0.88) });
        c.beginPath();
        c.arc(103, y + 13, 3.5, 0, Math.PI * 2);
        c.fillStyle = p.css("accentOnDark");
        c.fill();
      });
    },
  },
};

// ── Painter ─────────────────────────────────────────────────────────────────
// fonts: the hero's font-family with fallbacks. pal: [r, g, b] (0–1) per
// palette key, read from the --cd-* custom properties.
export const createPainter = ({ fonts, pal }) => {
  const font = (weight, size) => `${weight} ${size}px ${fonts}`;

  // Palette colour as a CSS string, with optional alpha
  const css = (key, a = 1) => {
    const [r, g, b] = pal[key];
    return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
  };

  const text = (c, s, x, y, { size = 15, weight = 400, color = css("white"), align = "left" } = {}) => {
    c.font = font(weight, size);
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = "alphabetic";
    c.fillText(s, x, y);
  };

  // Helpers handed to the region specs
  const p = {
    css,
    text,
    label: { color: css("white", 0.55) },
    oldValue: { color: css("white", 0.65) },
    // Legacy look: square corners, flat greys
    legacyBg: (c, w, h) => {
      c.fillStyle = css("white", 0.035);
      c.fillRect(0, 0, w, h);
      c.strokeStyle = css("white", 0.12);
      c.lineWidth = 1;
      c.strokeRect(0.5, 0.5, w - 1, h - 1);
    },
    oldBox: (c, x, y, w, h) => {
      c.fillStyle = css("white", 0.06);
      c.fillRect(x, y, w, h);
      c.strokeStyle = css("white", 0.18);
      c.lineWidth = 1;
      c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    },
    oldPanel: (c, x, y, w, h) => {
      c.fillStyle = css("white", 0.03);
      c.fillRect(x, y, w, h);
      c.strokeStyle = css("white", 0.12);
      c.lineWidth = 1;
      c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    },
    // Fixed look: rounded raised surfaces, accent only where it means something
    fixedBg: (c, w, h) => {
      rr(c, 0.5, 0.5, w - 1, h - 1, 8);
      c.fillStyle = css("bg", 0.55);
      c.fill();
      c.strokeStyle = css("white", 0.12);
      c.lineWidth = 1;
      c.stroke();
    },
    panel: (c, x, y, w, h) => {
      rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 7);
      c.fillStyle = css("white", 0.05);
      c.fill();
      c.strokeStyle = css("white", 0.12);
      c.lineWidth = 1;
      c.stroke();
    },
    field: (c, x, y, w, h, value) => {
      p.panel(c, x, y, w, h);
      text(c, value, x + 10, y + 20, { color: css("white", 0.88) });
      glyph(c, "check", x + w - 22, y + 8, 14, css("accentOnDark"));
    },
    button: (c, x, y, w, h, label) => {
      const g = c.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, css("accent"));
      g.addColorStop(1, css("accentDark"));
      rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 6);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = css("white", 0.12);
      c.lineWidth = 1;
      c.stroke();
      text(c, label, x + w / 2, y + h / 2 + 5, { weight: 700, color: css("white"), align: "center" });
    },
  };

  // Blueprint cell: deep accent panel, faint 10 dp grid and hairline outlines
  // of every block (dashed for text, solid for boxes)
  const blueprint = (c, spec) => {
    const { w, h } = spec;
    rr(c, 0.5, 0.5, w - 1, h - 1, 8);
    c.fillStyle = css("accentDark", 0.42);
    c.fill();
    c.strokeStyle = css("accentOnDark", 0.5);
    c.lineWidth = 1;
    c.stroke();

    c.save();
    rr(c, 0.5, 0.5, w - 1, h - 1, 8);
    c.clip();
    c.strokeStyle = css("accentOnDark", 0.08);
    c.lineWidth = 0.5;
    c.beginPath();
    for (let x = 10; x < w; x += 10) {
      c.moveTo(x, 0);
      c.lineTo(x, h);
    }
    for (let y = 10; y < h; y += 10) {
      c.moveTo(0, y);
      c.lineTo(w, y);
    }
    c.stroke();
    c.restore();

    c.strokeStyle = css("accentOnDark", 0.9);
    c.lineWidth = 1;
    spec.blocks.forEach((b) => {
      c.setLineDash(b.k === "text" ? [3, 3] : []);
      if (b.k === "circle") {
        c.beginPath();
        c.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, Math.PI * 2);
        c.stroke();
      } else if (b.k === "text") {
        c.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
      } else {
        rr(c, b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, 4);
        c.stroke();
      }
    });
    c.setLineDash([]);

    // Corner crosshairs, like a drawing sheet
    c.strokeStyle = css("accentOnDark", 0.6);
    c.beginPath();
    [
      [5, 5],
      [w - 5, 5],
      [5, h - 5],
      [w - 5, h - 5],
    ].forEach(([x, y]) => {
      c.moveTo(x - 3, y);
      c.lineTo(x + 3, y);
      c.moveTo(x, y - 3);
      c.lineTo(x, y + 3);
    });
    c.stroke();
  };

  // Fill-order map: background first, then each block in build order.
  // Opaque greys, so premultiplying leaves the values untouched.
  const orderMap = (c, spec) => {
    const grey = (v) => {
      const g = Math.round(v * 255);
      return `rgb(${g}, ${g}, ${g})`;
    };
    c.fillStyle = grey(0.03);
    c.fillRect(-GUT, -GUT, spec.w + GUT * 2, spec.h + GUT * 2);
    const n = spec.blocks.length;
    spec.blocks.forEach((b, i) => {
      c.fillStyle = grey(0.1 + (0.85 * (i + 1)) / n);
      if (b.k === "circle") {
        c.beginPath();
        c.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 1, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
      }
    });
  };

  // One atlas per region: legacy (top left), blueprint (top right),
  // fixed (bottom left), order map (bottom right). Returns the canvas and the
  // UV maths the region shader needs to find each cell.
  const region = (id, scale) => {
    const spec = SPECS[id];
    const cw = spec.w + GUT * 2;
    const ch = spec.h + GUT * 2;
    const { canvas, ctx } = makeSurface(cw * 2, ch * 2, scale);

    const cell = (col, row, draw) => {
      ctx.save();
      ctx.translate(col * cw + GUT, row * ch + GUT);
      ctx.beginPath();
      ctx.rect(-GUT, -GUT, cw, ch);
      ctx.clip();
      draw();
      ctx.restore();
    };
    cell(0, 0, () => spec.legacy(ctx, p));
    cell(1, 0, () => blueprint(ctx, spec));
    cell(0, 1, () => spec.fixed(ctx, p));
    cell(1, 1, () => orderMap(ctx, spec));

    return {
      canvas,
      cell: [0.5, 0.5],
      inner: [spec.w / (cw * 2), spec.h / (ch * 2)],
      gut: [GUT / (cw * 2), GUT / (ch * 2)],
    };
  };

  // Deliverable tile: accent gradient, white glyph and a bold white name.
  // The name steps down in size until it fits on at most two lines.
  const tile = (t, scale) => {
    const w = TILE.w * DP;
    const h = TILE.h * DP;
    const { canvas, ctx } = makeSurface(w, h, scale);

    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, css("accent"));
    g.addColorStop(1, css("accentDark"));
    rr(ctx, 0.5, 0.5, w - 1, h - 1, 10);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = css("white", 0.12);
    ctx.lineWidth = 1;
    ctx.stroke();
    // 1 px top highlight
    ctx.beginPath();
    ctx.moveTo(10, 1.5);
    ctx.lineTo(w - 10, 1.5);
    ctx.strokeStyle = css("white", 0.18);
    ctx.stroke();

    glyph(ctx, t.id, 12, 7, 16, css("white"));

    // The name must fit the width, at most two lines, and stay clear of the glyph
    const maxW = w - 24;
    const maxH = h - 9 - 27; // from the last baseline up to just under the glyph
    let size = 20;
    let lines = [t.name];
    for (; size >= 14; size -= 1) {
      ctx.font = font(700, size);
      lines = wrap(ctx, t.name, maxW);
      const fitsW = lines.every((l) => ctx.measureText(l).width <= maxW);
      const fitsH = (lines.length - 1) * size * 1.08 + size * 0.75 <= maxH;
      if (lines.length <= 2 && fitsW && fitsH) break;
    }
    const lh = size * 1.08;
    lines.forEach((l, i) => {
      text(ctx, l, 12, h - 9 - (lines.length - 1 - i) * lh, { size, weight: 700, color: css("white") });
    });
    return { canvas };
  };

  // All problem chips in one atlas, stacked vertically
  const chipAtlas = (labels, scale) => {
    const h = CHIP_H * DP;
    const pad = 14;
    const gap = 4;
    const probe = document.createElement("canvas").getContext("2d");
    probe.font = font(700, 15);
    const widths = labels.map((l) => Math.ceil(probe.measureText(l).width) + pad * 2);
    const W = Math.max(...widths) + gap * 2;
    const H = labels.length * (h + gap) + gap;
    const { canvas, ctx } = makeSurface(W, H, scale);

    const items = labels.map((label, i) => {
      const x = gap;
      const y = gap + i * (h + gap);
      const w = widths[i];
      rr(ctx, x, y, w, h, h / 2);
      ctx.fillStyle = css("error");
      ctx.fill();
      text(ctx, label, x + pad, y + h / 2 + 5, { weight: 700, color: css("white") });
      // uv rect (flipY: v counts up from the bottom of the canvas)
      return { rect: [x / W, 1 - (y + h) / H, w / W, h / H], w: w / DP };
    });
    return { canvas, items };
  };

  // Portal header: neutral throughout, so it reads as the same product
  const header = (scale) => {
    const w = FRAME.w * DP;
    const h = FRAME.header * DP;
    const { canvas, ctx } = makeSurface(w, h, scale);
    text(ctx, "Ridge Builders", 18, h / 2 + 5, { weight: 700, color: css("white", 0.88) });
    ctx.font = font(700, 15);
    const x = 18 + ctx.measureText("Ridge Builders").width + 10;
    text(ctx, "Job portal", x, h / 2 + 5, { color: css("white", 0.55) });
    text(ctx, "Jobs     Quotes     Reports", w - 18, h / 2 + 5, { color: css("white", 0.55), align: "right" });
    ctx.fillStyle = css("white", 0.12);
    ctx.fillRect(0, h - 1, w, 1);
    return { canvas };
  };

  return { region, tile, chipAtlas, header };
};
