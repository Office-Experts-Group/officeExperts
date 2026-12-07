// /utils/pphScene/pphTextures.js
// Canvas 2D drawing for every surface in the Power Platform hero: the chaos cards,
// the phone app, Dataverse table, flow, popouts, report, customer portal, platform
// tiles, the travelling job record and the red chip atlas. Original UI drawn in code,
// no screenshots or Microsoft logos.
//
// All coordinates are design px (100 design px = 1 world unit). Each surface is drawn
// at `scale` device px per design px so text stays sharp in close-ups. Text sizes are
// 15 design px or more, which lands at about 15–18 screen px when the camera frames a
// card, and the tile names are 18 design px for the finale grid.
//
// Colours come in as `P` (read from CSS custom properties in PphHeroScene) so they
// always match globals.scss. Red appears only on things that are broken.

import {
  BARS,
  BUSIEST,
  CHAOS_MARGIN,
  CHIP_TEXT,
  FLOW_STEP_H,
  FLOW_STEP_Y,
  LAST_WEEK,
  PORTAL_STEPS,
  STEPS,
  TABLE_ROWS,
} from "./pphTimeline";

// ── Canvas helpers ──────────────────────────────────────────────────────────

// A canvas sized for w × h design px; the context draws in design px
export const makeCanvas = (w, h, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  return { canvas, ctx, w, h, scale };
};

// Clear and reset the transform before each redraw
export const begin = ({ ctx, canvas, scale }) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalAlpha = 1;
};

const rgba = (hex, a = 1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

// Text in the site font with a sans-serif fallback chain (set in createPphScene)
// `max` (design px) shrinks the size until the text fits, so a wider fallback font
// can never spill out of a pill or button.
const text = (c, F, str, x, y, o = {}) => {
  const {
    weight = 400,
    color = "#ffffff",
    alpha = 1,
    align = "left",
    max = 0,
  } = o;
  let { size = 16 } = o;
  c.font = `${weight} ${size}px ${F}`;
  while (max && size > 11 && c.measureText(str).width > max) {
    size -= 0.5;
    c.font = `${weight} ${size}px ${F}`;
  }
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.fillStyle = rgba(color, alpha);
  c.fillText(str, x, y);
};

// Raised dark card: soft top lift, 1 px light border and a 1 px top highlight
const card = (c, P, x, y, w, h, r, fill = P.surface) => {
  rr(c, x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  const lift = c.createLinearGradient(0, y, 0, y + h);
  lift.addColorStop(0, rgba(P.white, 0.045));
  lift.addColorStop(1, rgba(P.white, 0));
  c.fillStyle = lift;
  c.fill();
  rr(c, x + 0.5, y + 0.5, w - 1, h - 1, r);
  c.strokeStyle = rgba(P.white, 0.14);
  c.lineWidth = 1;
  c.stroke();
  c.beginPath();
  c.moveTo(x + r, y + 1.5);
  c.lineTo(x + w - r, y + 1.5);
  c.strokeStyle = rgba(P.white, 0.24);
  c.stroke();
};

const tick = (c, x, y, size, color) => {
  c.beginPath();
  c.moveTo(x - 4.5 * size, y);
  c.lineTo(x - 1.5 * size, y + 3 * size);
  c.lineTo(x + 4.5 * size, y - 3.5 * size);
  c.strokeStyle = color;
  c.lineWidth = 2.4;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
};

const line = (c, color, width = 2) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
};

// Red "!" badge for broken things
const warn = (c, P, F, x, y) => {
  c.beginPath();
  c.arc(x, y, 13, 0, Math.PI * 2);
  c.fillStyle = P.error;
  c.fill();
  text(c, F, "!", x, y + 6, { size: 18, weight: 700, align: "center" });
};

const scribble = (c, P, x, y, w) => {
  c.beginPath();
  c.moveTo(x, y);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(
      x + (i + 0.5) * (w / 4),
      y + (i % 2 ? 4 : -4),
      x + (i + 1) * (w / 4),
      y,
    );
  }
  line(c, P.gray, 2);
  c.stroke();
};

// ── Glyphs ──────────────────────────────────────────────────────────────────

// Flow step icons, drawn around (0, 0)
const stepIcon = (c, kind, color) => {
  line(c, color, 2);
  c.fillStyle = color;
  if (kind === "ai") {
    sparkle(c, 0, 0, 1, color);
  } else if (kind === "approve") {
    c.beginPath();
    c.arc(-3, -5, 4.5, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(-11, 10);
    c.bezierCurveTo(-11, 5, -7, 1.5, -3, 1.5);
    c.bezierCurveTo(1, 1.5, 3, 3, 4, 4);
    c.stroke();
    c.beginPath();
    c.moveTo(3, 6);
    c.lineTo(6.5, 9.5);
    c.lineTo(12, 2.5);
    c.stroke();
  } else if (kind === "doc") {
    c.beginPath();
    c.moveTo(-8, -11);
    c.lineTo(2, -11);
    c.lineTo(8, -5);
    c.lineTo(8, 11);
    c.lineTo(-8, 11);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(2, -11);
    c.lineTo(2, -5);
    c.lineTo(8, -5);
    c.moveTo(-4, 0);
    c.lineTo(4, 0);
    c.moveTo(-4, 5);
    c.lineTo(4, 5);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(-11, -8);
    c.lineTo(11, -8);
    c.lineTo(11, 5);
    c.lineTo(-1, 5);
    c.lineTo(-6, 10);
    c.lineTo(-6, 5);
    c.lineTo(-11, 5);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(-6, -2.5);
    c.lineTo(6, -2.5);
    c.moveTo(-6, 1.5);
    c.lineTo(2, 1.5);
    c.stroke();
  }
};

const sparkle = (c, x, y, k, color) => {
  const star = (cx, cy, r) => {
    c.beginPath();
    c.moveTo(cx, cy - r);
    c.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
    c.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
    c.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
    c.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
    c.fillStyle = color;
    c.fill();
  };
  star(x - 2 * k, y + 1 * k, 10 * k);
  star(x + 8 * k, y - 8 * k, 4.5 * k);
};

const database = (c, x, y, k, color) => {
  line(c, color, 2);
  c.beginPath();
  c.ellipse(x, y - 8 * k, 10 * k, 4 * k, 0, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(x - 10 * k, y - 8 * k);
  c.lineTo(x - 10 * k, y + 8 * k);
  c.ellipse(x, y + 8 * k, 10 * k, 4 * k, 0, Math.PI, 0, true);
  c.lineTo(x + 10 * k, y - 8 * k);
  c.moveTo(x - 10 * k, y);
  c.ellipse(x, y, 10 * k, 4 * k, 0, Math.PI, 0, true);
  c.stroke();
};

// Platform tile glyphs, drawn around (0, 0) in white
const TILE_GLYPHS = {
  apps: (c) => {
    rr(c, -10, -16, 20, 32, 5);
    c.stroke();
    [-4.5, 4.5].forEach((dx) =>
      [-6, 3].forEach((dy) => {
        rr(c, dx - 3, dy - 3, 6, 6, 1.5);
        c.fill();
      }),
    );
    c.beginPath();
    c.moveTo(-3, 11.5);
    c.lineTo(3, 11.5);
    c.stroke();
  },
  dataverse: (c) => database(c, 0, 0, 1.4, c.strokeStyle),
  automate: (c) => {
    rr(c, -16, -14, 12, 12, 3);
    c.stroke();
    rr(c, 4, 2, 12, 12, 3);
    c.stroke();
    c.beginPath();
    c.moveTo(-4, -8);
    c.bezierCurveTo(6, -8, 0, 8, 2.5, 8);
    c.stroke();
    c.beginPath();
    c.moveTo(-1, 4.5);
    c.lineTo(3, 8);
    c.lineTo(-1, 11.5);
    c.stroke();
  },
  ai: (c) => sparkle(c, 0, 2, 1.45, c.fillStyle),
  bi: (c) => {
    [
      [-12, 4],
      [-3, -4],
      [6, -12],
    ].forEach(([x, top]) => {
      rr(c, x, top, 7, 14 - top, 2);
      c.fill();
    });
    c.beginPath();
    c.moveTo(-16, 15);
    c.lineTo(17, 15);
    c.stroke();
  },
  pages: (c) => {
    c.beginPath();
    c.arc(0, 0, 15, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, 6.5, 15, 0, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(-15, 0);
    c.lineTo(15, 0);
    c.moveTo(-12.5, -7.5);
    c.lineTo(12.5, -7.5);
    c.moveTo(-12.5, 7.5);
    c.lineTo(12.5, 7.5);
    c.stroke();
  },
};

// The job photo: a leaking valve, drawn in a 136 × 52 box
const pipePhoto = (c, P) => {
  rr(c, 0, 0, 136, 52, 6);
  c.fillStyle = P.mid;
  c.fill();
  c.fillStyle = P.gray;
  c.fillRect(0, 15, 136, 12);
  c.fillStyle = P.lineStrong;
  c.fillRect(0, 16.5, 136, 2.5);
  rr(c, 58, 11, 18, 20, 3);
  c.fillStyle = P.grayDark;
  c.fill();
  // Valve handle
  c.beginPath();
  c.arc(67, 8, 6, 0, Math.PI * 2);
  line(c, P.bright, 2.4);
  c.stroke();
  c.beginPath();
  c.moveTo(67, 2);
  c.lineTo(67, 14);
  c.moveTo(61, 8);
  c.lineTo(73, 8);
  c.stroke();
  // Drips and puddle
  c.fillStyle = P.bright;
  [
    [78, 33, 3.2],
    [84, 41, 2.6],
  ].forEach(([x, y, r]) => {
    c.beginPath();
    c.moveTo(x, y - r * 1.4);
    c.quadraticCurveTo(x + r, y, x, y + r);
    c.quadraticCurveTo(x - r, y, x, y - r * 1.4);
    c.fill();
  });
  c.globalAlpha *= 0.5;
  c.beginPath();
  c.ellipse(86, 48.5, 20, 2.8, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha /= 0.5;
};

// ── Chaos cards (static, with a margin for the badge) ───────────────────────

const M = CHAOS_MARGIN;

export const drawChaos = {
  paper: (c, P, F) => {
    c.translate(M, M);
    rr(c, 0, 8, 150, 182, 8);
    c.fillStyle = P.paper;
    c.fill();
    rr(c, 51, 0, 48, 18, 5);
    c.fillStyle = P.gray;
    c.fill();
    text(c, F, "Job sheet", 16, 46, { size: 17, weight: 700, color: P.ink });
    [72, 98, 124, 150].forEach((y, i) => {
      rr(c, 16, y - 9, 12, 12, 2);
      line(c, P.gray, 1.5);
      c.stroke();
      if (i === 0) tick(c, 22, y - 3, 0.7, P.ink);
      scribble(c, P, 36, y - 3, i === 2 ? 56 : 92);
    });
    c.beginPath();
    c.arc(116, 162, 16, 0, Math.PI * 2);
    line(c, rgba(P.gray, 0.5), 3);
    c.stroke();
    warn(c, P, F, 146, 6);
  },
  sheet: (c, P, F) => {
    c.translate(M, M);
    rr(c, 0, 0, 200, 140, 8);
    c.fillStyle = P.paper;
    c.fill();
    c.save();
    rr(c, 0, 0, 200, 30, [8, 8, 0, 0]);
    c.fillStyle = P.line;
    c.fill();
    c.restore();
    text(c, F, "Jobs_v3_FINAL", 14, 21, {
      size: 16,
      weight: 700,
      color: P.ink,
    });
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const bad = (r === 1 && col === 2) || (r === 3 && col === 1);
        const x = 10 + col * 60;
        const y = 38 + r * 24;
        c.fillStyle = bad ? P.beforeBg : P.paper;
        c.fillRect(x, y, 60, 24);
        c.strokeStyle = bad ? P.error : P.lineStrong;
        c.lineWidth = bad ? 1.5 : 1;
        c.strokeRect(x, y, 60, 24);
        if (bad) {
          text(c, F, "#REF!", x + 30, y + 18, {
            size: 15,
            weight: 700,
            color: P.error,
            align: "center",
          });
        } else {
          rr(c, x + 7, y + 9, 16 + ((r * 3 + col * 5) % 4) * 7, 6, 2);
          c.fillStyle = P.lineStrong;
          c.fill();
        }
      }
    }
    warn(c, P, F, 196, 4);
  },
  mail: (c, P, F) => {
    c.translate(M, M);
    c.globalAlpha = 0.5;
    rr(c, 0, 0, 180, 104, 8);
    c.fillStyle = P.paper;
    c.fill();
    c.globalAlpha = 1;
    rr(c, 10, 14, 180, 106, 8);
    c.fillStyle = P.paper;
    c.fill();
    c.beginPath();
    c.moveTo(10, 24);
    c.lineTo(100, 74);
    c.lineTo(190, 24);
    line(c, P.lineStrong, 1.5);
    c.stroke();
    rr(c, 24, 78, 152, 30, 7);
    c.fillStyle = P.line;
    c.fill();
    text(c, F, "RE: RE: FW: leak", 34, 99, {
      size: 16,
      weight: 700,
      color: P.ink,
    });
    warn(c, P, F, 188, 12);
  },
  note: (c, P, F) => {
    c.translate(M, M);
    rr(c, 0, 0, 130, 130, 4);
    c.fillStyle = P.paper;
    c.fill();
    c.beginPath();
    c.moveTo(130, 102);
    c.lineTo(130, 130);
    c.lineTo(102, 130);
    c.closePath();
    c.fillStyle = P.lineStrong;
    c.fill();
    text(c, F, "Call Sam", 16, 38, { size: 17, weight: 700, color: P.ink });
    text(c, F, "re approval??", 16, 62, { size: 16, color: P.ink });
    scribble(c, P, 16, 90, 76);
    warn(c, P, F, 126, 4);
  },
};

// Red chips, one per atlas cell (2 columns × 4 rows of 180 × 44)
export const CHIP_CELL = { w: 180, h: 44, cols: 2, rows: 4 };
export const drawChipAtlas = (c, P, F) => {
  CHIP_TEXT.forEach((label, i) => {
    const x = (i % CHIP_CELL.cols) * CHIP_CELL.w;
    const y = Math.floor(i / CHIP_CELL.cols) * CHIP_CELL.h;
    rr(c, x + 3, y + 3, CHIP_CELL.w - 6, CHIP_CELL.h - 6, 19);
    c.fillStyle = P.error;
    c.fill();
    rr(c, x + 3.5, y + 3.5, CHIP_CELL.w - 7, CHIP_CELL.h - 7, 19);
    c.strokeStyle = rgba(P.white, 0.2);
    c.stroke();
    text(c, F, label, x + CHIP_CELL.w / 2, y + 28, {
      size: 17,
      weight: 700,
      align: "center",
      max: CHIP_CELL.w - 26,
    });
  });
};

// ── Act 1: the phone app (230 × 460) ────────────────────────────────────────

export const drawPhone = (c, P, F, ui) => {
  card(c, P, 0, 0, 230, 460, 34);
  rr(c, 10, 12, 210, 436, 26);
  c.fillStyle = P.bg;
  c.fill();
  c.save();
  rr(c, 10, 12, 210, 436, 26);
  c.clip();

  // Each row fades and rises in as the app builds
  const row = (i, fn) => {
    const p = ui.rows[i];
    if (p <= 0) return;
    c.save();
    c.globalAlpha = p;
    c.translate(0, (1 - p) * 8);
    fn();
    c.restore();
  };
  const field = (y) => {
    rr(c, 26, y, 178, 38, 10);
    c.fillStyle = P.surface;
    c.fill();
    c.strokeStyle = rgba(P.white, 0.16);
    c.lineWidth = 1;
    c.stroke();
  };
  const label = (str, y) => text(c, F, str, 26, y, { size: 15, alpha: 0.62 });

  row(0, () => {
    c.fillStyle = P.accent;
    c.fillRect(10, 12, 210, 72);
    text(c, F, "Site check", 30, 64, { size: 20, weight: 700 });
    line(c, rgba(P.white, 0.85), 2);
    [48, 55, 62].forEach((y) => {
      c.beginPath();
      c.moveTo(184, y);
      c.lineTo(200, y);
      c.stroke();
    });
  });
  row(1, () => {
    label("Site", 114);
    field(122);
    if (ui.ph0) text(c, F, "Choose a site", 38, 147, { size: 17, alpha: 0.38 });
    text(c, F, ui.site, 38, 147, { size: 17 });
  });
  row(2, () => {
    label("Issue", 186);
    field(194);
    if (ui.ph1) text(c, F, "What’s wrong?", 38, 219, { size: 17, alpha: 0.38 });
    text(c, F, ui.issue, 38, 219, { size: 17 });
  });
  row(3, () => {
    label("Photo", 258);
    if (ui.cam > 0) {
      c.save();
      c.globalAlpha *= ui.cam;
      rr(c, 26.5, 266.5, 177, 69, 8);
      c.setLineDash([5, 5]);
      c.strokeStyle = rgba(P.white, 0.32);
      c.stroke();
      c.setLineDash([]);
      line(c, P.bright, 2);
      rr(c, 100, 290, 30, 22, 5);
      c.stroke();
      c.beginPath();
      c.arc(115, 301, 5.5, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
    if (ui.photo > 0) {
      c.save();
      c.globalAlpha *= ui.photo;
      c.translate(26, 266);
      c.scale(178 / 136, 70 / 52);
      pipePhoto(c, P);
      c.restore();
    }
    if (ui.flash > 0) {
      rr(c, 26, 266, 178, 70, 8);
      c.fillStyle = rgba(P.white, ui.flash);
      c.fill();
    }
  });
  row(4, () => {
    const pill = (x, w, str) => {
      rr(c, x + 0.5, 350.5, w - 1, 35, 17.5);
      c.strokeStyle = rgba(P.white, 0.24);
      c.stroke();
      text(c, F, str, x + w / 2, 374, {
        size: 16,
        alpha: 0.78,
        align: "center",
        max: w - 16,
      });
    };
    pill(26, 82, "Low");
    pill(118, 86, "High");
    if (ui.high > 0) {
      c.save();
      c.globalAlpha *= ui.high;
      rr(c, 118, 350, 86, 36, 18);
      c.fillStyle = P.accent;
      c.fill();
      text(c, F, "High", 161, 374, {
        size: 16,
        weight: 700,
        align: "center",
        max: 70,
      });
      c.restore();
    }
  });
  row(5, () => {
    rr(c, 26, 400, 178, 42, 12);
    c.fillStyle = P.accent;
    c.fill();
    text(c, F, "Submit", 115, 427, {
      size: 17,
      weight: 700,
      align: "center",
      alpha: 1 - ui.saved,
    });
    if (ui.saved > 0) {
      c.save();
      c.globalAlpha *= ui.saved;
      rr(c, 26, 400, 178, 42, 12);
      c.fillStyle = P.success;
      c.fill();
      tick(c, 92, 420, 1, P.white);
      text(c, F, "Saved", 104, 427, { size: 17, weight: 700, max: 90 });
      c.restore();
    }
  });

  // Touch indicator and ripples
  const ripple = (x, y, r0, r1, p) => {
    if (p <= 0) return;
    c.beginPath();
    c.arc(x, y, r0 + r1 * p, 0, Math.PI * 2);
    line(c, rgba(P.white, 0.6 * (1 - p)), 2);
    c.stroke();
  };
  ripple(161, 368, 6, 16, ui.ripple0);
  ripple(115, 421, 8, 24, ui.ripple1);
  if (ui.touch.o > 0) {
    c.beginPath();
    c.arc(ui.touch.x, ui.touch.y, 12, 0, Math.PI * 2);
    c.fillStyle = rgba(P.white, 0.3 * ui.touch.o);
    c.fill();
    line(c, rgba(P.white, 0.7 * ui.touch.o), 1.5);
    c.stroke();
  }
  c.restore();

  // Notch and home bar
  rr(c, 93, 20, 44, 10, 5);
  c.fillStyle = P.bg;
  c.fill();
  rr(c, 95, 451, 40, 3, 1.5);
  c.fillStyle = rgba(P.white, 0.35);
  c.fill();
};

// ── The Dataverse table (300 × 300) ─────────────────────────────────────────

const STATUS = (P) => ({
  done: { label: "Done", color: P.success },
  booked: { label: "Booked", color: P.bright },
  new: { label: "New", color: P.white },
  approved: { label: "Approved", color: P.success },
});

const statusPill = (c, P, F, x, y, status) => {
  const s = STATUS(P)[status];
  rr(c, x, y, 94, 28, 14);
  c.fillStyle = rgba(s.color, status === "new" ? 0.12 : 0.17);
  c.fill();
  text(c, F, s.label, x + 47, y + 19.5, {
    size: 15,
    weight: 700,
    color: s.color,
    align: "center",
    max: 78,
  });
};

export const drawTable = (c, P, F, ui) => {
  card(c, P, 0, 0, 300, 300, 20);
  database(c, 46, 46, 1, P.bright);
  text(c, F, "Jobs", 68, 46, { size: 20, weight: 700 });
  text(c, F, "Dataverse table", 68, 69, { size: 15, alpha: 0.6 });
  text(c, F, ui.count, 278, 46, {
    size: 16,
    weight: 700,
    color: P.bright,
    align: "right",
    max: 90,
  });
  c.fillStyle = rgba(P.white, 0.1);
  c.fillRect(0, 88, 300, 1);
  text(c, F, "Site", 22, 112, { size: 15, alpha: 0.5 });
  text(c, F, "Status", 278, 112, { size: 15, alpha: 0.5, align: "right" });

  const ROW_Y = 122;
  const ROW_H = 40;
  const rowAt = (y, site, status, dot, alpha = 1) => {
    c.save();
    c.globalAlpha *= alpha;
    c.beginPath();
    c.arc(28, y + 20, 4.5, 0, Math.PI * 2);
    c.fillStyle = dot;
    c.fill();
    text(c, F, site, 42, y + 26, { size: 17, alpha: 0.9 });
    if (status) statusPill(c, P, F, 184, y + 6, status);
    c.restore();
  };

  c.save();
  c.beginPath();
  c.rect(0, ROW_Y - 2, 300, ROW_H * 4 + 4);
  c.clip();
  if (ui.flash > 0) {
    rr(c, 10, ROW_Y + 2, 280, 36, 9);
    c.fillStyle = rgba(P.accent, ui.flash);
    c.fill();
  }
  TABLE_ROWS.forEach((r, i) => {
    const y = ROW_Y + (i + ui.shift) * ROW_H;
    const dot = i % 2 ? P.accent : P.bright;
    rowAt(
      y,
      r.site,
      r.status,
      dot,
      i === TABLE_ROWS.length - 1 ? ui.lastRow : 1,
    );
  });
  if (ui.newRow > 0) {
    c.save();
    c.translate((ui.newRow - 1) * 14, 0);
    c.globalAlpha *= ui.newRow;
    rowAt(ROW_Y, "Penrith", null, P.success);
    // "New" crossfades to "Approved" when the manager signs off in act 2
    c.globalAlpha = ui.newRow * (1 - ui.approved);
    statusPill(c, P, F, 184, ROW_Y + 6, "new");
    c.globalAlpha = ui.newRow * ui.approved;
    statusPill(c, P, F, 184, ROW_Y + 6, "approved");
    c.restore();
  }
  c.restore();
};

// ── The flow (320 × 460) ────────────────────────────────────────────────────

const ICON_X = 50;
const RING_X = 278;

export const drawFlow = (c, P, F, ui) => {
  card(c, P, 0, 0, 320, 460, 22);
  // The header swaps to the run time once every step has finished
  text(c, F, "Automated flow", 44, 42, {
    size: 16,
    weight: 700,
    alpha: 0.62 * (1 - ui.status),
  });
  if (ui.status > 0)
    text(c, F, "Ran in 8 seconds", 44, 42, {
      size: 16,
      weight: 700,
      color: P.success,
      alpha: ui.status,
      max: 200,
    });

  // Connectors between steps
  line(c, rgba(P.white, 0.3), 1.8);
  FLOW_STEP_Y.slice(0, -1).forEach((y, k) => {
    const y1 = y + FLOW_STEP_H;
    const y2 = FLOW_STEP_Y[k + 1];
    c.beginPath();
    c.moveTo(ICON_X, y1);
    c.lineTo(ICON_X, y2 - 2);
    c.moveTo(ICON_X - 4, y2 - 6);
    c.lineTo(ICON_X, y2 - 2);
    c.lineTo(ICON_X + 4, y2 - 6);
    c.stroke();
  });

  STEPS.forEach((step, k) => {
    const s = ui.steps[k];
    const y = FLOW_STEP_Y[k];
    const cy = y + FLOW_STEP_H / 2;
    c.save();
    c.globalAlpha = 0.55 + 0.45 * s.started;
    rr(c, 16, y, 288, FLOW_STEP_H, 16);
    c.fillStyle = P.mid;
    c.fill();
    c.strokeStyle = rgba(P.white, 0.14);
    c.lineWidth = 1;
    c.stroke();
    if (s.glow > 0) {
      rr(c, 16.5, y + 0.5, 287, FLOW_STEP_H - 1, 16);
      c.strokeStyle = rgba(P.bright, s.glow);
      c.lineWidth = 2;
      c.stroke();
    }
    // Icon tile: outlined until done, then filled with the accent
    rr(c, ICON_X - 20, cy - 20, 40, 40, 11);
    c.fillStyle = s.done > 0.5 ? P.accent : P.surface;
    c.fill();
    c.save();
    c.translate(ICON_X, cy);
    stepIcon(c, step.id, s.done > 0.5 ? P.white : P.bright);
    c.restore();

    text(c, F, step.title, 84, y + 38, { size: 17, weight: 700 });
    if (step.done) {
      if (ui.subA > 0)
        text(c, F, step.sub, 84, y + 63, { size: 15, alpha: 0.6 * ui.subA });
      if (ui.subB > 0)
        text(c, F, step.done, 84, y + 63, {
          size: 15,
          weight: 700,
          color: P.bright,
          alpha: ui.subB,
        });
    } else {
      text(c, F, step.sub, 84, y + 63, { size: 15, alpha: 0.6 });
    }

    // Status ring: pending, spinning, ticked
    if (s.started < 1) {
      c.save();
      c.globalAlpha *= 1 - s.started;
      c.beginPath();
      c.arc(RING_X, cy, 11, 0, Math.PI * 2);
      c.setLineDash([3, 3]);
      line(c, rgba(P.white, 0.38), 1.8);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }
    if (s.spin > 0) {
      const a = (s.angle * Math.PI) / 180;
      c.beginPath();
      c.arc(RING_X, cy, 11, a - Math.PI / 2, a + Math.PI);
      line(c, rgba(P.bright, s.spin), 2.6);
      c.stroke();
    }
    if (s.done > 0) {
      c.save();
      c.globalAlpha *= s.done;
      c.translate(RING_X, cy);
      c.scale(s.tick, s.tick);
      c.beginPath();
      c.arc(0, 0, 12, 0, Math.PI * 2);
      c.fillStyle = P.success;
      c.fill();
      tick(c, 0, 0, 0.9, P.white);
      c.restore();
    }
    c.restore();
  });

  // Token hopping between steps
  if (ui.token) {
    const [k, p] = ui.token;
    const y =
      FLOW_STEP_Y[k] +
      (FLOW_STEP_Y[k + 1] - FLOW_STEP_Y[k]) * p +
      FLOW_STEP_H / 2;
    const o = Math.min(1, p * 5, (1 - p) * 5);
    c.beginPath();
    c.arc(ICON_X, y, 12, 0, Math.PI * 2);
    c.fillStyle = rgba(P.bright, 0.25 * o);
    c.fill();
    c.beginPath();
    c.arc(ICON_X, y, 6, 0, Math.PI * 2);
    c.fillStyle = rgba(P.bright, o);
    c.fill();
  }
};

// ── Popouts beside the running step ─────────────────────────────────────────

const avatar = (c, P, F, x, y, letter, fill, ink) => {
  c.beginPath();
  c.arc(x, y, 18, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  text(c, F, letter, x, y + 6, {
    size: 17,
    weight: 700,
    color: ink,
    align: "center",
  });
};

const cursor = (c, P, x, y, s) => {
  c.save();
  c.translate(x, y);
  c.scale(s * 1.2, s * 1.2);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 17);
  c.lineTo(4.5, 13);
  c.lineTo(7.7, 20);
  c.lineTo(10.7, 18.6);
  c.lineTo(7.5, 11.8);
  c.lineTo(13.5, 11.3);
  c.closePath();
  c.fillStyle = P.white;
  c.fill();
  c.strokeStyle = P.bg;
  c.lineWidth = 1.2;
  c.stroke();
  c.restore();
};

export const drawPop = {
  ai: (c, P, F, ui) => {
    card(c, P, 0, 0, 250, 214, 18);
    c.save();
    rr(c, 14, 14, 222, 92, 10);
    c.clip();
    c.save();
    c.translate(14, 14);
    c.scale(222 / 136, 92 / 52);
    pipePhoto(c, P);
    c.restore();
    if (ui.scanO > 0) {
      const y = 14 + ui.scan * 92;
      const g = c.createLinearGradient(0, y - 26, 0, y);
      g.addColorStop(0, rgba(P.bright, 0));
      g.addColorStop(1, rgba(P.bright, 0.35 * ui.scanO));
      c.fillStyle = g;
      c.fillRect(14, y - 26, 222, 26);
      c.fillStyle = rgba(P.bright, ui.scanO);
      c.fillRect(14, y - 1, 222, 2);
    }
    c.restore();
    if (ui.box > 0) {
      c.save();
      c.globalAlpha = ui.box;
      c.setLineDash([5, 4]);
      rr(c, 118, 14, 60, 60, 5);
      line(c, P.bright, 2);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(24, 128, 4.5, 0, Math.PI * 2);
      c.fillStyle = P.bright;
      c.fill();
      text(c, F, "Leak at the valve", 36, 134, { size: 16, weight: 700 });
      c.restore();
    }
    [
      { x: 14, w: 64, label: "Leak" },
      { x: 86, w: 70, label: "Valve" },
      { x: 164, w: 72, label: "Urgent", hot: true },
    ].forEach((tag, i) => {
      const p = ui.tags[i];
      if (p <= 0) return;
      c.save();
      c.globalAlpha = p;
      c.translate(0, (1 - p) * 6);
      rr(c, tag.x, 160, tag.w, 34, 17);
      c.fillStyle = tag.hot ? P.bright : P.accent;
      c.fill();
      text(c, F, tag.label, tag.x + tag.w / 2, 183, {
        size: 16,
        weight: 700,
        color: tag.hot ? P.bg : P.white,
        align: "center",
        max: tag.w - 14,
      });
      c.restore();
    });
  },
  ok: (c, P, F, ui) => {
    card(c, P, 0, 0, 250, 190, 18);
    avatar(c, P, F, 36, 38, "S", P.accent, P.white);
    text(c, F, "Sam", 64, 34, { size: 17, weight: 700 });
    text(c, F, "Approver", 64, 55, { size: 15, alpha: 0.6 });
    text(c, F, "Approve Penrith job?", 18, 100, {
      size: 17,
      weight: 700,
      alpha: 0.92,
    });
    if (ui.buttons > 0) {
      c.save();
      c.globalAlpha = ui.buttons;
      rr(c, 18, 118, 116, 40, 10);
      c.fillStyle = P.accent;
      c.fill();
      if (ui.press > 0) {
        c.fillStyle = rgba(P.white, 0.35 * ui.press);
        c.fill();
      }
      text(c, F, "Approve", 76, 144, {
        size: 16,
        weight: 700,
        align: "center",
        max: 100,
      });
      rr(c, 142.5, 118.5, 89, 39, 10);
      c.strokeStyle = rgba(P.white, 0.3);
      c.stroke();
      text(c, F, "Reject", 187, 144, {
        size: 16,
        alpha: 0.78,
        align: "center",
        max: 76,
      });
      c.restore();
    }
    if (ui.stamp > 0) {
      c.save();
      c.globalAlpha = ui.stamp;
      rr(c, 18, 118, 214, 40, 10);
      c.fillStyle = rgba(P.success, 0.17);
      c.fill();
      c.beginPath();
      c.arc(40, 138, 10, 0, Math.PI * 2);
      c.fillStyle = P.success;
      c.fill();
      tick(c, 40, 138, 0.75, P.white);
      text(c, F, "Approved by Sam", 60, 144, {
        size: 16,
        weight: 700,
        color: P.success,
        max: 162,
      });
      c.restore();
    }
    if (ui.cursorO > 0) {
      c.save();
      c.globalAlpha = ui.cursorO;
      cursor(c, P, ui.cx, ui.cy, ui.press > 0.5 ? 0.85 : 1);
      c.restore();
    }
  },
  doc: (c, P, F, ui) => {
    card(c, P, 0, 0, 210, 250, 18);
    c.beginPath();
    c.moveTo(40, 16);
    c.lineTo(146, 16);
    c.lineTo(170, 40);
    c.lineTo(170, 196);
    c.lineTo(40, 196);
    c.closePath();
    c.fillStyle = P.paper;
    c.fill();
    c.beginPath();
    c.moveTo(146, 16);
    c.lineTo(146, 40);
    c.lineTo(170, 40);
    c.closePath();
    c.fillStyle = P.lineStrong;
    c.fill();
    rr(c, 54, 30, 28, 9, 2);
    c.fillStyle = P.accent;
    c.fill();
    text(c, F, "WO-1048", 54, 66, { size: 18, weight: 700, color: P.ink });
    [80, 92, 60, 86, 50].forEach((w, i) => {
      rr(c, 54, 84 + i * 18, w * ui.lines[i], 7, 3);
      c.fillStyle = i === 0 ? P.accent : P.lineStrong;
      c.fill();
    });
    text(c, F, "Work order.pdf", 105, 228, {
      size: 16,
      alpha: 0.78,
      align: "center",
    });
  },
  chat: (c, P, F, ui) => {
    card(c, P, 0, 0, 250, 150, 18);
    avatar(c, P, F, 36, 38, "P", P.bright, P.bg);
    text(c, F, "Priya", 64, 34, { size: 17, weight: 700 });
    text(c, F, "now", 232, 34, { size: 15, alpha: 0.5, align: "right" });
    text(c, F, "On-call tech", 64, 55, { size: 15, alpha: 0.6 });
    if (ui.typing > 0) {
      c.save();
      c.globalAlpha = ui.typing;
      rr(c, 18, 82, 64, 34, 17);
      c.fillStyle = P.mid;
      c.fill();
      ui.dots.forEach((lift, i) => {
        c.beginPath();
        c.arc(36 + i * 14, 99 - lift, 3.5, 0, Math.PI * 2);
        c.fillStyle = rgba(P.white, 0.72);
        c.fill();
      });
      c.restore();
    }
    if (ui.msg > 0) {
      c.save();
      c.globalAlpha = ui.msg;
      rr(c, 18, 80, 214, 42, 14);
      c.fillStyle = P.accent;
      c.fill();
      text(c, F, "On my way, Thu 10am", 32, 107, {
        size: 17,
        weight: 700,
        max: 188,
      });
      c.restore();
    }
  },
};

// ── The report (320 × 360) ──────────────────────────────────────────────────

const BAR = { x0: 40, step: 52, w: 32, base: 318, unit: 8.6 };

export const drawReport = (c, P, F, ui) => {
  card(c, P, 0, 0, 320, 360, 22);
  text(c, F, "Jobs report", 44, 44, { size: 18, weight: 700 });
  if (ui.live >= 0) {
    c.beginPath();
    c.arc(226, 38, 4 + 8 * ui.live, 0, Math.PI * 2);
    line(c, rgba(P.success, 0.6 * (1 - ui.live)), 1.5);
    c.stroke();
  }
  c.beginPath();
  c.arc(226, 38, 4.5, 0, Math.PI * 2);
  c.fillStyle = P.success;
  c.fill();
  text(c, F, "Updated", 300, 44, { size: 15, alpha: 0.6, align: "right" });

  // KPI tiles
  if (ui.flash > 0) {
    rr(c, 16, 64, 140, 74, 12);
    c.fillStyle = rgba(P.accent, ui.flash);
    c.fill();
  }
  [
    { x: 16, label: "Jobs this week", value: ui.jobs },
    { x: 166, label: "Avg time to fix", value: ui.time },
  ].forEach((k) => {
    rr(c, k.x + 0.5, 64.5, 137, 73, 12);
    c.strokeStyle = rgba(P.white, 0.1);
    c.stroke();
    text(c, F, k.label, k.x + 12, 88, { size: 15, alpha: 0.6, max: 116 });
    text(c, F, k.value, k.x + 12, 124, { size: 28, weight: 700, max: 116 });
  });

  // Ask a question in plain English
  rr(c, 16, 150, 288, 40, 20);
  c.fillStyle = P.bg;
  c.fill();
  c.strokeStyle = rgba(P.white, 0.14);
  c.stroke();
  sparkle(c, 37, 170, 0.62, P.bright);
  if (ui.hint)
    text(c, F, "Ask about your jobs", 56, 176, {
      size: 16,
      alpha: 0.45,
      max: 236,
    });
  else
    text(c, F, ui.ask, 56, 176, {
      size: 16,
      weight: ui.answered ? 700 : 400,
      color: ui.answered ? P.bright : P.white,
      alpha: ui.answered ? 1 : 0.92,
      max: 236,
    });

  // Bars, last week's line and day labels
  const centre = (i) => BAR.x0 + i * BAR.step + BAR.w / 2;
  c.fillStyle = rgba(P.white, 0.18);
  c.fillRect(BAR.x0 - 10, BAR.base, 4 * BAR.step + BAR.w + 20, 1);
  BARS.forEach((bar, i) => {
    const x = BAR.x0 + i * BAR.step;
    const ph = LAST_WEEK[i] * BAR.unit;
    rr(c, x, BAR.base - ph, BAR.w, ph, 5);
    c.fillStyle = rgba(P.white, 0.05);
    c.fill();
    const h = ui.bars[i] * BAR.unit;
    if (h > 0.5) {
      rr(c, x, BAR.base - h, BAR.w, h, 5);
      c.fillStyle = i === BUSIEST && ui.hi > 0 ? P.bright : P.accent;
      c.globalAlpha = i === BUSIEST && ui.hi > 0 ? 0.6 + 0.4 * ui.hi : 1;
      c.fill();
      c.globalAlpha = 1;
    }
    text(c, F, bar.day, centre(i), 344, {
      size: 15,
      alpha: i === BUSIEST && ui.hi > 0 ? 0.95 : 0.55,
      weight: i === BUSIEST && ui.hi > 0 ? 700 : 400,
      align: "center",
    });
  });
  if (ui.trend > 0) {
    const pts = LAST_WEEK.map((v, i) => [centre(i), BAR.base - v * BAR.unit]);
    const total = pts.length - 1;
    const upto = ui.trend * total;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= Math.ceil(upto); i++) {
      const f = Math.min(1, upto - (i - 1));
      c.lineTo(
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f,
      );
    }
    line(c, rgba(P.white, 0.6), 2);
    c.stroke();
  }
};

// ── The customer portal (260 × 380) ─────────────────────────────────────────

export const drawPortal = (c, P, F, ui) => {
  card(c, P, 0, 0, 260, 380, 22);
  // Address pill: the customer is on your own website
  rr(c, 56, 18, 150, 30, 15);
  c.fillStyle = P.bg;
  c.fill();
  line(c, P.bright, 1.4);
  c.beginPath();
  c.moveTo(70, 31);
  c.lineTo(70, 29);
  c.arc(73, 29, 3, Math.PI, 0);
  c.lineTo(76, 31);
  c.stroke();
  c.strokeRect(68.5, 31, 9, 6.5);
  text(c, F, "yourco.com.au", 86, 38, { size: 14, alpha: 0.72, max: 112 });
  c.fillStyle = rgba(P.white, 0.1);
  c.fillRect(0, 64, 260, 1);

  text(c, F, "Hi Alex,", 24, 102, { size: 20, weight: 700 });
  text(c, F, "Job 1048 · Penrith", 24, 126, { size: 15, alpha: 0.6 });

  const Y0 = 166;
  const GAP = 48;
  const stepY = (i) => Y0 + i * GAP;
  c.fillStyle = rgba(P.white, 0.12);
  rr(c, 32, stepY(0), 4, stepY(3) - stepY(0), 2);
  c.fill();
  if (ui.fill > 0) {
    rr(c, 32, stepY(0), 4, GAP * ui.fill, 2);
    c.fillStyle = P.success;
    c.fill();
  }
  PORTAL_STEPS.forEach((step, i) => {
    const y = stepY(i);
    c.beginPath();
    c.arc(34, y, 11, 0, Math.PI * 2);
    c.fillStyle = P.bg;
    c.fill();
    line(c, rgba(P.white, 0.32), 1.5);
    c.stroke();
    const on = i < 3 ? ui.steps[i] : 0;
    if (on > 0) {
      c.save();
      c.globalAlpha = on;
      c.beginPath();
      c.arc(34, y, 11, 0, Math.PI * 2);
      c.fillStyle = i === 2 ? P.bright : P.success;
      c.fill();
      if (i < 2) tick(c, 34, y, 0.7, P.white);
      else {
        c.beginPath();
        c.arc(34, y, 4, 0, Math.PI * 2);
        c.fillStyle = P.bg;
        c.fill();
      }
      c.restore();
    }
    text(c, F, step.label, 56, y + 6, {
      size: 17,
      weight: i === 2 ? 700 : 400,
      alpha: i === 3 ? 0.45 : 0.92,
    });
    if (step.sub && ui.sub > 0)
      text(c, F, step.sub, 56, y + 27, {
        size: 15,
        weight: 700,
        color: P.bright,
        alpha: ui.sub,
      });
  });
  if (ui.ring >= 0) {
    c.beginPath();
    c.arc(34, stepY(2), 11 + 10 * ui.ring, 0, Math.PI * 2);
    line(c, rgba(P.bright, 0.7 * (1 - ui.ring)), 1.6);
    c.stroke();
  }

  rr(c, 24.5, 324.5, 211, 37, 10);
  c.strokeStyle = rgba(P.white, 0.32);
  c.lineWidth = 1;
  c.stroke();
  text(c, F, "Message us", 130, 349, {
    size: 16,
    weight: 700,
    alpha: 0.88,
    align: "center",
    max: 190,
  });
};

// ── Platform tile (125 × 125) ───────────────────────────────────────────────

export const drawTile = (c, P, F, tile) => {
  rr(c, 0, 0, 125, 125, 22);
  const g = c.createLinearGradient(0, 0, 0, 125);
  g.addColorStop(0, P.accent);
  g.addColorStop(1, P.accentDark);
  c.fillStyle = g;
  c.fill();
  rr(c, 0.5, 0.5, 124, 124, 22);
  c.strokeStyle = rgba(P.white, 0.18);
  c.lineWidth = 1;
  c.stroke();
  c.beginPath();
  c.moveTo(22, 1.5);
  c.lineTo(103, 1.5);
  c.strokeStyle = rgba(P.white, 0.35);
  c.stroke();

  c.save();
  c.translate(40, 40);
  line(c, P.white, 2.2);
  c.fillStyle = P.white;
  TILE_GLYPHS[tile.id](c);
  c.restore();

  // Bold name, wrapped onto two lines rather than cut off
  c.font = `700 18px ${F}`;
  const words = tile.name.split(" ");
  const lines =
    c.measureText(tile.name).width > 101 && words.length > 1
      ? [words[0], words.slice(1).join(" ")]
      : [tile.name];
  lines.forEach((str, i) =>
    text(c, F, str, 16, 108 - (lines.length - 1 - i) * 21, {
      size: 18,
      weight: 700,
    }),
  );
};

// ── The saved job record (80 × 46) ──────────────────────────────────────────

export const drawPacket = (c, P) => {
  rr(c, 0, 0, 80, 46, 8);
  c.fillStyle = P.paper;
  c.fill();
  c.save();
  rr(c, 0, 0, 80, 46, 8);
  c.clip();
  c.fillStyle = P.success;
  c.fillRect(0, 0, 10, 46);
  c.restore();
  [
    [44, P.ink, 0.7],
    [32, P.lineStrong, 1],
    [38, P.lineStrong, 1],
  ].forEach(([w, col, a], i) => {
    rr(c, 20, 10 + i * 11, w, 5, 2.5);
    c.fillStyle = rgba(col, a);
    c.fill();
  });
};

// ── Soft contact shadow (128 × 128) ─────────────────────────────────────────

export const drawShadow = (c) => {
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(0.55, "rgba(0,0,0,0.22)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
};
